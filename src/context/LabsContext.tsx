import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_LABS } from '../data/portfolioData';
import { LabCategory, LabDifficulty, LabItem, LabStatus } from '../types';
import { useAuth } from './AuthContext';

export interface LabInput {
  title: string;
  slug: string;
  category: LabCategory;
  difficulty: LabDifficulty;
  environment: string;
  objective: string;
  findings: string;
  tools: string[];
  commands: string[];
  status: LabStatus;
}

interface LabsContextType {
  labs: LabItem[];
  loading: boolean;
  error: string | null;
  createLab: (input: LabInput) => Promise<void>;
  updateLab: (id: string, input: LabInput) => Promise<void>;
  deleteLab: (id: string) => Promise<void>;
}

const LabsContext = createContext<LabsContextType | undefined>(undefined);

const VALID_CATEGORIES: LabCategory[] = [
  'Network Forensics',
  'Web Security',
  'Linux & PrivEsc',
  'Penetration Testing',
  'Packet Analysis',
  'Scripting & Automation',
  'Hardware & ICS',
];

const VALID_DIFFICULTIES: LabDifficulty[] = [
  'Apprentice',
  'Intermediate',
  'Advanced',
  'Insane',
];

const VALID_STATUSES: LabStatus[] = ['Active', 'Completed', 'Archived'];

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned.length >= 2 ? cleaned : `lab-${Date.now().toString(36)}`;
}

function sanitizeLabInput(input: LabInput) {
  const title = input.title.trim().slice(0, 120);
  const slug = sanitizeSlug(input.slug || title);
  const category = VALID_CATEGORIES.includes(input.category)
    ? input.category
    : 'Penetration Testing';
  const difficulty = VALID_DIFFICULTIES.includes(input.difficulty)
    ? input.difficulty
    : 'Intermediate';
  const status = VALID_STATUSES.includes(input.status) ? input.status : 'Active';
  const environment = input.environment.trim().slice(0, 120);
  const objective = input.objective.trim().slice(0, 600);
  const findings = input.findings.trim().slice(0, 1000);

  const tools = input.tools
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 8);

  const commands = input.commands
    .map((c) => c.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 10);

  if (title.length < 3) throw new Error('Lab title must be at least 3 characters.');
  if (environment.length < 2) throw new Error('Environment must be at least 2 characters.');
  if (objective.length < 10) throw new Error('Objective must be at least 10 characters.');
  if (findings.length < 5) throw new Error('Findings must be at least 5 characters.');
  if (tools.length === 0) throw new Error('Include at least 1 tool.');
  if (commands.length === 0) throw new Error('Include at least 1 Kali command.');

  return {
    title,
    slug,
    category,
    difficulty,
    environment,
    objective,
    findings,
    tools,
    commands,
    status,
  };
}

export const LabsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin, authReady } = useAuth();
  const [remoteLabs, setRemoteLabs] = useState<(LabItem & { sortOrder: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;

    const labsRef = collection(db, 'labs');
    const labsQuery = isAdmin
      ? labsRef
      : query(labsRef, where('status', 'in', ['Active', 'Completed']));

    const unsubscribe = onSnapshot(
      labsQuery,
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
            slug: String(data.slug || docSnap.id),
            category: (data.category as LabCategory) || 'Penetration Testing',
            difficulty: (data.difficulty as LabDifficulty) || 'Intermediate',
            environment: String(data.environment || ''),
            objective: String(data.objective || ''),
            findings: String(data.findings || ''),
            tools: Array.isArray(data.tools) ? data.tools.map(String) : [],
            commands: Array.isArray(data.commands) ? data.commands.map(String) : [],
            status: (data.status as LabStatus) || 'Active',
            authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
            isBuiltIn: false,
            sortOrder: createdMillis,
          };
        });

        docs.sort((a, b) => b.sortOrder - a.sortOrder);
        setRemoteLabs(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setLoading(false);
        setError('Unable to sync live labs.');
        handleFirestoreError(err, OperationType.LIST, 'labs');
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdmin]);

  const labs = useMemo(() => {
    const remoteById = new Map<string, LabItem>();
    const remoteSlugs = new Set<string>();
    for (const item of remoteLabs) {
      const { sortOrder: _ignore, ...clean } = item;
      if (!remoteById.has(clean.id)) {
        remoteById.set(clean.id, clean);
      }
      remoteSlugs.add(clean.slug);
    }

    const defaultsFiltered = DEFAULT_LABS.filter(
      (builtIn) =>
        !remoteById.has(builtIn.id) &&
        !remoteSlugs.has(builtIn.slug) &&
        (isAdmin || builtIn.status !== 'Archived')
    );

    return [...Array.from(remoteById.values()), ...defaultsFiltered];
  }, [isAdmin, remoteLabs]);

  const createLab = useCallback(
    async (input: LabInput) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can add new labs.');
      }

      const sanitized = sanitizeLabInput(input);
      const docId = `${sanitized.slug}-${Date.now().toString(36)}`.slice(0, 128);
      const path = `labs/${docId}`;

      try {
        await setDoc(doc(db, 'labs', docId), {
          ...sanitized,
          authorUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [isAdmin, user]
  );

  const updateLab = useCallback(
    async (id: string, input: LabInput) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can update labs.');
      }
      const sanitized = sanitizeLabInput(input);
      const path = `labs/${id}`;

      try {
        await updateDoc(doc(db, 'labs', id), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [isAdmin, user]
  );

  const deleteLab = useCallback(
    async (id: string) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can delete labs.');
      }
      const path = `labs/${id}`;
      try {
        await deleteDoc(doc(db, 'labs', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isAdmin, user]
  );

  return (
    <LabsContext.Provider
      value={{
        labs,
        loading,
        error,
        createLab,
        updateLab,
        deleteLab,
      }}
    >
      {children}
    </LabsContext.Provider>
  );
};

export const useLabs = () => {
  const ctx = useContext(LabsContext);
  if (!ctx) {
    throw new Error('useLabs must be used within a LabsProvider');
  }
  return ctx;
};
