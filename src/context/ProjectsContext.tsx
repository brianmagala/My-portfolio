import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PROJECTS } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ProjectItem } from '../types';
import { useAuth } from './AuthContext';

export interface ProjectMetadataInput {
  id?: string;
  title: string;
  category: ProjectItem['category'];
  techStack: string[];
  description: string;
  architectureDetails: string;
  keyFeatures: string[];
  metrics: string;
  githubUrl: string;
  liveDemoUrl: string;
  statusBadge: string;
  demoType: ProjectItem['demoType'];
  codeSnippet: string;
  featured: boolean;
  archived: boolean;
}

interface ProjectsContextType {
  projects: ProjectItem[];
  allProjects: ProjectItem[];
  loading: boolean;
  error: string | null;
  saveProject: (input: ProjectMetadataInput, existingId?: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  isOverriddenBuiltIn: (id: string) => boolean;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

const VALID_CATEGORIES: ProjectItem['category'][] = [
  'Java',
  'Python',
  'PHP/Web',
  'Cyber/Networking',
];

const VALID_DEMO_TYPES: ProjectItem['demoType'][] = [
  'packet-analyzer',
  'port-scanner',
  'auth-system',
  'intrusion-detection',
];

function sanitizeDocId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  return cleaned.length >= 2 ? cleaned : `proj-${Date.now().toString(36)}`;
}

function sanitizeProjectInput(input: ProjectMetadataInput) {
  const title = input.title.trim().slice(0, 120);
  const category = VALID_CATEGORIES.includes(input.category)
    ? input.category
    : 'Cyber/Networking';
  const techStack = input.techStack
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);
  const description = input.description.trim().slice(0, 600);
  const architectureDetails = input.architectureDetails.trim().slice(0, 1000);
  const keyFeatures = input.keyFeatures
    .map((f) => f.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 8);
  const metrics = input.metrics.trim().slice(0, 120);
  const githubUrl = input.githubUrl.trim().slice(0, 300) || '#';
  const liveDemoUrl = input.liveDemoUrl.trim().slice(0, 300) || '#';
  const statusBadge = input.statusBadge.trim().slice(0, 40);
  const demoType = VALID_DEMO_TYPES.includes(input.demoType)
    ? input.demoType
    : 'packet-analyzer';
  const codeSnippet = (input.codeSnippet || '').slice(0, 4000);

  if (title.length < 3) throw new Error('Project title must be at least 3 characters.');
  if (description.length < 10)
    throw new Error('Description must be at least 10 characters.');
  if (architectureDetails.length < 10)
    throw new Error('Architecture details must be at least 10 characters.');
  if (metrics.length < 2)
    throw new Error('Metrics summary must be at least 2 characters.');
  if (statusBadge.length < 2)
    throw new Error('Status badge must be at least 2 characters.');
  if (techStack.length === 0)
    throw new Error('Include at least 1 technology in the stack.');
  if (keyFeatures.length === 0)
    throw new Error('Include at least 1 key feature.');

  return {
    title,
    category,
    techStack,
    description,
    architectureDetails,
    keyFeatures,
    metrics,
    githubUrl,
    liveDemoUrl,
    statusBadge,
    demoType,
    codeSnippet,
    featured: Boolean(input.featured),
    archived: Boolean(input.archived),
  };
}

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin, authReady } = useAuth();
  const [remoteProjects, setRemoteProjects] = useState<
    (ProjectItem & { sortOrder: number })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;

    const projectsRef = collection(db, 'projects');
    const projectsQuery = isAdmin
      ? projectsRef
      : query(projectsRef, where('archived', '==', false));

    const unsubscribe = onSnapshot(
      projectsQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const createdMillis =
            data.createdAt && typeof data.createdAt.toMillis === 'function'
              ? data.createdAt.toMillis()
              : 0;
          return {
            id: docSnap.id,
            title: String(data.title || ''),
            category: VALID_CATEGORIES.includes(data.category)
              ? (data.category as ProjectItem['category'])
              : 'Cyber/Networking',
            techStack: Array.isArray(data.techStack)
              ? data.techStack.map(String)
              : [],
            description: String(data.description || ''),
            architectureDetails: String(data.architectureDetails || ''),
            keyFeatures: Array.isArray(data.keyFeatures)
              ? data.keyFeatures.map(String)
              : [],
            metrics: String(data.metrics || ''),
            githubUrl: String(data.githubUrl || '#'),
            liveDemoUrl: String(data.liveDemoUrl || '#'),
            statusBadge: String(data.statusBadge || 'Active'),
            demoType: VALID_DEMO_TYPES.includes(data.demoType)
              ? (data.demoType as ProjectItem['demoType'])
              : 'packet-analyzer',
            codeSnippet:
              typeof data.codeSnippet === 'string' ? data.codeSnippet : '',
            featured: Boolean(data.featured),
            archived: Boolean(data.archived),
            authorUid:
              typeof data.authorUid === 'string' ? data.authorUid : undefined,
            isBuiltIn: false,
            sortOrder: createdMillis,
          };
        });

        docs.sort((a, b) => b.sortOrder - a.sortOrder);
        setRemoteProjects(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setLoading(false);
        setError('Unable to sync live project metadata.');
        handleFirestoreError(err, OperationType.LIST, 'projects');
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdmin]);

  const remoteIdSet = useMemo(
    () => new Set(remoteProjects.map((p) => p.id)),
    [remoteProjects]
  );

  const allProjects = useMemo<ProjectItem[]>(() => {
    const remoteMap = new Map<string, ProjectItem>(
      remoteProjects.map(({ sortOrder: _ignore, ...rest }) => [
        rest.id,
        rest as ProjectItem,
      ])
    );

    // Keep built-in ordering first (with remote overrides if saved), then additional custom projects
    const mergedBuiltIns: ProjectItem[] = PROJECTS.map((builtIn, idx) => {
      const override = remoteMap.get(builtIn.id);
      if (override) {
        remoteMap.delete(builtIn.id);
        return override;
      }
      return {
        ...builtIn,
        featured: idx === 0,
        archived: false,
        isBuiltIn: true,
      };
    });

    const extraCustom = Array.from(remoteMap.values());
    return [...extraCustom, ...mergedBuiltIns];
  }, [remoteProjects]);

  const projects = useMemo(
    () => allProjects.filter((p) => !p.archived),
    [allProjects]
  );

  const isOverriddenBuiltIn = useCallback(
    (id: string) =>
      PROJECTS.some((p) => p.id === id) && remoteIdSet.has(id),
    [remoteIdSet]
  );

  const saveProject = useCallback(
    async (input: ProjectMetadataInput, existingId?: string) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can modify project metadata.');
      }

      const sanitized = sanitizeProjectInput(input);
      const targetId = existingId
        ? sanitizeDocId(existingId)
        : sanitizeDocId(input.id || `${sanitized.title}-${Date.now().toString(36)}`);
      const path = `projects/${targetId}`;
      const alreadyRemote = remoteIdSet.has(targetId);

      try {
        if (alreadyRemote) {
          await updateDoc(doc(db, 'projects', targetId), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'projects', targetId), {
            ...sanitized,
            authorUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          alreadyRemote ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    },
    [isAdmin, remoteIdSet, user]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can delete project metadata.');
      }
      const path = `projects/${id}`;
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isAdmin, user]
  );

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        allProjects,
        loading,
        error,
        saveProject,
        deleteProject,
        isOverriddenBuiltIn,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjects must be used within a ProjectsProvider');
  }
  return ctx;
};
