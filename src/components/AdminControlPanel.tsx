import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  X,
  FlaskConical,
  FolderGit2,
  Settings,
  LayoutDashboard,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Check,
  AlertCircle,
  Camera,
  LogOut,
  Terminal as TerminalIcon,
  Eye,
  EyeOff,
  Star,
  Award,
  Palette,
  Sparkles,
} from 'lucide-react';
import { useAuth, AdminPanelTab } from '../context/AuthContext';
import { useLabs, LabInput } from '../context/LabsContext';
import { useCertificates } from '../context/CertificatesContext';
import { useProjects, ProjectMetadataInput } from '../context/ProjectsContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { LabItem, ProjectItem, SiteConfigSettings } from '../types';
import { AdminLabModal } from './AdminLabModal';
import { CertificateAdminStudio } from './CertificateAdminStudio';
import { AppearanceStudioTab } from './AppearanceStudioTab';
import { PortraitStudioTab } from './PortraitStudioTab';
import { GitHubProfileKitTab } from './GitHubProfileKitTab';
import { ElectricBorder } from './ElectricBorder';

const PROJECT_CATEGORIES: ProjectItem['category'][] = [
  'Java',
  'Python',
  'PHP/Web',
  'Cyber/Networking',
];

const DEMO_TYPES: ProjectItem['demoType'][] = [
  'packet-analyzer',
  'port-scanner',
  'auth-system',
  'intrusion-detection',
];

export const AdminControlPanel: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    isAdminPanelOpen,
    adminPanelTab,
    setAdminPanelTab,
    closeAdminPanel,
    signOutAdmin,
  } = useAuth();
  const { labs, createLab, updateLab, deleteLab } = useLabs();
  const { certificates } = useCertificates();
  const {
    projects,
    allProjects,
    saveProject,
    deleteProject,
    isOverriddenBuiltIn,
  } = useProjects();
  const {
    siteConfig,
    hasRemoteConfig,
    lastSyncedAt,
    updateSiteConfig,
    resetSiteConfig,
  } = useSiteConfig();
  const { avatarUrl, openUploadModal } = useProfilePicture();

  // Feedback state
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Labs sub-modal state
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<LabItem | null>(null);
  const [labSearch, setLabSearch] = useState('');

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [projForm, setProjForm] = useState({
    id: '',
    title: '',
    category: 'Cyber/Networking' as ProjectItem['category'],
    techStackText: '',
    description: '',
    architectureDetails: '',
    keyFeaturesText: '',
    metrics: '',
    githubUrl: '',
    liveDemoUrl: '#',
    statusBadge: 'Active',
    demoType: 'packet-analyzer' as ProjectItem['demoType'],
    codeSnippet: '',
    featured: false,
    archived: false,
  });
  const [isSavingProject, setIsSavingProject] = useState(false);

  // Site config editor state
  const [configDraft, setConfigDraft] = useState<SiteConfigSettings>(siteConfig);
  const [specializationsText, setSpecializationsText] = useState('');
  const [rolesText, setRolesText] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  useEffect(() => {
    setConfigDraft(siteConfig);
    setSpecializationsText(siteConfig.specializations.join(', '));
    setRolesText(siteConfig.roles.join('\n'));
  }, [siteConfig, isAdminPanelOpen]);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(t);
  }, [feedback]);

  // Strict RBAC guard: never render admin workspace unless verified admin is signed in
  if (!authReady || !isAdmin || !isAdminPanelOpen) {
    return null;
  }

  const startEditProject = (proj: ProjectItem) => {
    setIsNewProject(false);
    setEditingProject(proj);
    setProjForm({
      id: proj.id,
      title: proj.title,
      category: proj.category,
      techStackText: proj.techStack.join(', '),
      description: proj.description,
      architectureDetails: proj.architectureDetails,
      keyFeaturesText: proj.keyFeatures.join('\n'),
      metrics: proj.metrics,
      githubUrl: proj.githubUrl,
      liveDemoUrl: proj.liveDemoUrl,
      statusBadge: proj.statusBadge,
      demoType: proj.demoType,
      codeSnippet: proj.codeSnippet || '',
      featured: Boolean(proj.featured),
      archived: Boolean(proj.archived),
    });
  };

  const startCreateProject = () => {
    setIsNewProject(true);
    setEditingProject({
      id: '',
      title: '',
      category: 'Cyber/Networking',
      techStack: [],
      description: '',
      architectureDetails: '',
      keyFeatures: [],
      metrics: '',
      githubUrl: 'https://github.com/brianmagala',
      liveDemoUrl: '#',
      statusBadge: 'v1.0 Active',
      demoType: 'intrusion-detection',
      codeSnippet: '',
      featured: false,
      archived: false,
    });
    setProjForm({
      id: '',
      title: '',
      category: 'Cyber/Networking',
      techStackText: 'Python 3.11, Scapy, Linux',
      description: '',
      architectureDetails: '',
      keyFeaturesText: 'Real-time security telemetry\nHardened input validation',
      metrics: 'Production Ready • Low Latency',
      githubUrl: 'https://github.com/brianmagala',
      liveDemoUrl: '#',
      statusBadge: 'v1.0 Active',
      demoType: 'intrusion-detection',
      codeSnippet: '',
      featured: false,
      archived: false,
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProject(true);
    setFeedback(null);
    try {
      const payload: ProjectMetadataInput = {
        id: isNewProject ? projForm.id || undefined : editingProject?.id,
        title: projForm.title,
        category: projForm.category,
        techStack: projForm.techStackText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 10),
        description: projForm.description,
        architectureDetails: projForm.architectureDetails,
        keyFeatures: projForm.keyFeaturesText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 8),
        metrics: projForm.metrics,
        githubUrl: projForm.githubUrl,
        liveDemoUrl: projForm.liveDemoUrl,
        statusBadge: projForm.statusBadge,
        demoType: projForm.demoType,
        codeSnippet: projForm.codeSnippet,
        featured: projForm.featured,
        archived: projForm.archived,
      };
      await saveProject(payload, isNewProject ? undefined : editingProject?.id);
      setEditingProject(null);
      setIsNewProject(false);
      setFeedback({
        type: 'success',
        message: 'Project metadata saved and synced in real time.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save project.',
      });
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setFeedback(null);
    try {
      const next: SiteConfigSettings = {
        ...configDraft,
        specializations: specializationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12),
        roles: rolesText
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean)
          .slice(0, 8),
      };
      await updateSiteConfig(next);
      setFeedback({
        type: 'success',
        message: 'Site configuration updated and published live.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update site config.',
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleResetSiteConfig = async () => {
    setIsSavingConfig(true);
    setFeedback(null);
    try {
      await resetSiteConfig();
      setFeedback({
        type: 'success',
        message: 'Site configuration reset to built-in defaults.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to reset config.',
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleSaveLab = async (input: LabInput, existingId?: string) => {
    if (existingId) {
      await updateLab(existingId, input);
      setFeedback({ type: 'success', message: 'Lab updated in Firestore.' });
    } else {
      await createLab(input);
      setFeedback({ type: 'success', message: 'New lab published in Firestore.' });
    }
  };

  const handleRunLabInKali = (lab: LabItem) => {
    closeAdminPanel();
    window.dispatchEvent(
      new CustomEvent('kali-run-command', {
        detail: { command: `sudo lab ${lab.slug}` },
      })
    );
    window.dispatchEvent(
      new CustomEvent('cyber-navigate', {
        detail: {
          targetId: 'terminal',
          shortcutLabel: `LAB:${lab.slug.toUpperCase()}`,
          highlight: true,
          focusSelector: '#terminal-cli-input',
        },
      })
    );
  };

  const filteredLabs = labs.filter((l) => {
    const q = labSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.title.toLowerCase().includes(q) ||
      l.slug.toLowerCase().includes(q) ||
      l.category.toLowerCase().includes(q)
    );
  });

  const tabs: { id: AdminPanelTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'portrait', label: 'Portrait Studio', icon: Camera },
    { id: 'labs', label: `Labs (${labs.length})`, icon: FlaskConical },
    { id: 'certificates', label: `Certificates (${certificates.length})`, icon: Award },
    { id: 'projects', label: `Projects (${allProjects.length})`, icon: FolderGit2 },
    { id: 'appearance', label: 'Appearance & FX', icon: Palette },
    { id: 'github-kit', label: 'GitHub Kit', icon: Sparkles },
    { id: 'site', label: 'Site Config', icon: Settings },
  ];

  return (
    <>
      <AnimatePresence>
        <div
          key="admin-command-center-overlay"
          id="admin-command-center"
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
          onClick={closeAdminPanel}
        >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-6xl w-full max-h-[92vh] flex flex-col"
        >
          <ElectricBorder color="#10B981" speed={1} chaos={0.08} borderRadius={18}>
            <div className="bg-[#090F1D] border border-emerald-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] font-mono text-slate-200">
              {/* Top Admin Header */}
              <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center text-emerald-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                        ADMIN_COMMAND_CENTER // REALTIME_CONSOLE
                      </h2>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                        VERIFIED
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Operator: <span className="text-cyan-300">{user?.email}</span> • Firestore Live Sync
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void signOutAdmin()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-500/50 text-xs text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeAdminPanel}
                    aria-label="Close Admin Console"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="px-5 py-2.5 bg-slate-950/70 border-b border-slate-800/80 flex flex-wrap items-center gap-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = adminPanelTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdminPanelTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Live Feedback Banner */}
              {feedback && (
                <div
                  className={`mx-5 mt-4 px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {feedback.type === 'success' ? (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="p-1 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Scrollable Tab Workspace */}
              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
                {/* OVERVIEW TAB */}
                {adminPanelTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[11px] text-slate-400 block">
                          SECURITY LABS
                        </span>
                        <div className="text-2xl font-bold text-cyan-300 mt-1">
                          {labs.length}
                        </div>
                        <span className="text-[11px] text-emerald-400">
                          {labs.filter((l) => l.status === 'Active').length} Active •{' '}
                          {labs.filter((l) => l.status === 'Archived').length} Archived
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[11px] text-slate-400 block">
                          PORTFOLIO PROJECTS
                        </span>
                        <div className="text-2xl font-bold text-emerald-300 mt-1">
                          {projects.length}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {allProjects.filter((p) => p.archived).length} Hidden / Archived
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[11px] text-slate-400 block">
                          SITE CONFIG
                        </span>
                        <div className="text-base font-bold text-white mt-1.5">
                          {hasRemoteConfig ? 'Firestore Live' : 'Local Defaults'}
                        </div>
                        <span className="text-[11px] text-cyan-400 truncate block">
                          {lastSyncedAt ? `Synced: ${lastSyncedAt}` : 'Not overridden yet'}
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[11px] text-slate-400 block">
                            PROFILE PHOTO
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdminPanelTab('portrait')}
                            className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[11px] hover:bg-cyan-500/30 cursor-pointer"
                          >
                            <Camera className="w-3 h-3" />
                            <span>Portrait Studio</span>
                          </button>
                        </div>
                        <img
                          src={avatarUrl}
                          alt="Admin Avatar"
                          className="w-12 h-12 rounded-full object-cover border border-cyan-500/40"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <button
                        type="button"
                        onClick={() => setAdminPanelTab('portrait')}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-[#00FF41]/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Camera className="w-5 h-5 text-[#00FF41]" />
                          <Sparkles className="w-4 h-4 text-slate-500 group-hover:text-[#00FF41]" />
                        </div>
                        <div className="text-sm font-bold text-white">Portrait Studio</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Upload photo, isolate background, crop/zoom, and animate cyber rings & icons.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminPanelTab('labs');
                          setEditingLab(null);
                          setIsLabModalOpen(true);
                        }}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-400/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <FlaskConical className="w-5 h-5 text-cyan-400" />
                          <Plus className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                        </div>
                        <div className="text-sm font-bold text-white">Publish New Lab</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Add a Kali security lab synced live to visitors and the CLI terminal.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminPanelTab('certificates')}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Award className="w-5 h-5 text-amber-300" />
                          <Plus className="w-4 h-4 text-slate-500 group-hover:text-amber-300" />
                        </div>
                        <div className="text-sm font-bold text-white">Certificates & FX Studio</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Upload certificates, edit notes, and customize gold/lightning/green overlays.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminPanelTab('projects');
                          startCreateProject();
                        }}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-emerald-400/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <FolderGit2 className="w-5 h-5 text-emerald-400" />
                          <Plus className="w-4 h-4 text-slate-500 group-hover:text-emerald-400" />
                        </div>
                        <div className="text-sm font-bold text-white">Manage Project Metadata</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Edit project descriptions, metrics, badges, snippets, or archive items.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminPanelTab('appearance')}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-[#A3E635]/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Palette className="w-5 h-5 text-[#A3E635]" />
                          <Sparkles className="w-4 h-4 text-slate-500 group-hover:text-[#A3E635]" />
                        </div>
                        <div className="text-sm font-bold text-white">Appearance & FX Studio</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Customize profile holo shimmer, hover border colors, glow, and transitions.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminPanelTab('site')}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-400/60 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Settings className="w-5 h-5 text-cyan-400" />
                          <Pencil className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                        </div>
                        <div className="text-sm font-bold text-white">Edit Site Configuration</div>
                        <p className="text-xs font-sans text-slate-400 mt-1">
                          Update bio, availability, typewriter skills, section toggles, and banners.
                        </p>
                      </button>
                    </div>
                  </div>
                )}

                {/* PORTRAIT STUDIO TAB */}
                {adminPanelTab === 'portrait' && (
                  <PortraitStudioTab onFeedback={setFeedback} />
                )}

                {/* APPEARANCE & FX STUDIO TAB */}
                {adminPanelTab === 'appearance' && (
                  <AppearanceStudioTab onFeedback={setFeedback} />
                )}

                {/* CERTIFICATES FX STUDIO TAB */}
                {adminPanelTab === 'certificates' && (
                  <CertificateAdminStudio />
                )}

                {/* LABS TAB */}
                {adminPanelTab === 'labs' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <input
                        type="text"
                        value={labSearch}
                        onChange={(e) => setLabSearch(e.target.value)}
                        placeholder="Filter labs by title, slug, or category..."
                        className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLab(null);
                          setIsLabModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Lab</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {filteredLabs.map((lab) => (
                        <div
                          key={lab.id}
                          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-xs font-bold text-white">
                                {lab.title}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/30 text-[10px] text-cyan-300">
                                /{lab.slug}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                  lab.status === 'Active'
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                                    : lab.status === 'Completed'
                                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                                    : 'bg-slate-800 text-slate-400 border-slate-700'
                                }`}
                              >
                                {lab.status}
                              </span>
                              {lab.isBuiltIn && (
                                <span className="text-[10px] text-slate-500">
                                  (Built-in)
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">
                              {lab.category} • {lab.difficulty} • {lab.environment}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleRunLabInKali(lab)}
                              title="Interpret in Kali Terminal"
                              className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <TerminalIcon className="w-3.5 h-3.5" />
                              <span>Kali</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingLab(lab);
                                setIsLabModalOpen(true);
                              }}
                              title={
                                lab.isBuiltIn
                                  ? 'Save editable Firestore copy'
                                  : 'Edit lab'
                              }
                              className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {!lab.isBuiltIn && (
                              <button
                                type="button"
                                onClick={() => void deleteLab(lab.id)}
                                title="Delete lab from Firestore"
                                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-rose-400 hover:bg-rose-950/60 hover:border-rose-500/50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PROJECTS METADATA TAB */}
                {adminPanelTab === 'projects' && (
                  <div className="space-y-5">
                    {editingProject ? (
                      <form
                        onSubmit={handleSaveProject}
                        className="p-5 rounded-xl bg-slate-950/90 border border-cyan-500/40 space-y-4 text-xs"
                      >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <h3 className="text-sm font-bold text-white">
                            {isNewProject
                              ? 'CREATE NEW PROJECT METADATA'
                              : `EDIT PROJECT // ${editingProject.id}`}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProject(null);
                              setIsNewProject(false);
                            }}
                            className="text-slate-400 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-slate-400 mb-1">Title *</label>
                            <input
                              type="text"
                              required
                              minLength={3}
                              maxLength={120}
                              value={projForm.title}
                              onChange={(e) =>
                                setProjForm((p) => ({ ...p, title: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-400 mb-1">Category</label>
                              <select
                                value={projForm.category}
                                onChange={(e) =>
                                  setProjForm((p) => ({
                                    ...p,
                                    category: e.target.value as ProjectItem['category'],
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                              >
                                {PROJECT_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-slate-400 mb-1">Demo Type</label>
                              <select
                                value={projForm.demoType}
                                onChange={(e) =>
                                  setProjForm((p) => ({
                                    ...p,
                                    demoType: e.target.value as ProjectItem['demoType'],
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                              >
                                {DEMO_TYPES.map((d) => (
                                  <option key={d} value={d}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-slate-400 mb-1">Status Badge *</label>
                            <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={40}
                              value={projForm.statusBadge}
                              onChange={(e) =>
                                setProjForm((p) => ({ ...p, statusBadge: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-400 mb-1">Metrics Summary *</label>
                            <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={120}
                              value={projForm.metrics}
                              onChange={(e) =>
                                setProjForm((p) => ({ ...p, metrics: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-400 mb-1">GitHub URL *</label>
                            <input
                              type="text"
                              required
                              maxLength={300}
                              value={projForm.githubUrl}
                              onChange={(e) =>
                                setProjForm((p) => ({ ...p, githubUrl: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1">
                            Tech Stack (comma-separated, max 10) *
                          </label>
                          <input
                            type="text"
                            required
                            value={projForm.techStackText}
                            onChange={(e) =>
                              setProjForm((p) => ({ ...p, techStackText: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1">Description *</label>
                          <textarea
                            required
                            minLength={10}
                            maxLength={600}
                            rows={2}
                            value={projForm.description}
                            onChange={(e) =>
                              setProjForm((p) => ({ ...p, description: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-sans"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1">
                            Architecture Details *
                          </label>
                          <textarea
                            required
                            minLength={10}
                            maxLength={1000}
                            rows={2}
                            value={projForm.architectureDetails}
                            onChange={(e) =>
                              setProjForm((p) => ({
                                ...p,
                                architectureDetails: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-sans"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-slate-400 mb-1">
                              Key Features (one per line, max 8) *
                            </label>
                            <textarea
                              required
                              rows={3}
                              value={projForm.keyFeaturesText}
                              onChange={(e) =>
                                setProjForm((p) => ({
                                  ...p,
                                  keyFeaturesText: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-sans"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-400 mb-1">
                              Code Snippet (optional)
                            </label>
                            <textarea
                              rows={3}
                              maxLength={4000}
                              value={projForm.codeSnippet}
                              onChange={(e) =>
                                setProjForm((p) => ({ ...p, codeSnippet: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
                          <div className="flex items-center gap-5">
                            <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                              <input
                                type="checkbox"
                                checked={projForm.featured}
                                onChange={(e) =>
                                  setProjForm((p) => ({ ...p, featured: e.target.checked }))
                                }
                              />
                              <span>Featured Border</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                              <input
                                type="checkbox"
                                checked={projForm.archived}
                                onChange={(e) =>
                                  setProjForm((p) => ({ ...p, archived: e.target.checked }))
                                }
                              />
                              <span>Archive (Hide from Visitors)</span>
                            </label>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject(null);
                                setIsNewProject(false);
                              }}
                              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={isSavingProject}
                              className="px-5 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
                            >
                              {isSavingProject ? 'Saving...' : 'Save Project Metadata'}
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-slate-400 font-sans">
                            Edit built-in or custom project metadata. Changes sync to visitors in real time.
                          </p>
                          <button
                            type="button"
                            onClick={startCreateProject}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Project</span>
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {allProjects.map((proj) => {
                            const hasOverride = isOverriddenBuiltIn(proj.id);
                            return (
                              <div
                                key={proj.id}
                                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className="text-xs font-bold text-white">
                                      {proj.title}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/30 text-[10px] text-cyan-300">
                                      {proj.category}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] text-emerald-300">
                                      {proj.statusBadge}
                                    </span>
                                    {proj.featured && (
                                      <Star className="w-3.5 h-3.5 text-amber-400" />
                                    )}
                                    {proj.archived && (
                                      <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-[10px] text-rose-300 flex items-center gap-1">
                                        <EyeOff className="w-3 h-3" /> Hidden
                                      </span>
                                    )}
                                    {hasOverride && (
                                      <span className="text-[10px] text-cyan-400">
                                        (Firestore Override)
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-400 truncate">
                                    {proj.metrics} • {proj.techStack.join(', ')}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => startEditProject(proj)}
                                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 hover:text-cyan-300 hover:border-cyan-500/40 text-[11px] flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  {(!proj.isBuiltIn || hasOverride) && (
                                    <button
                                      type="button"
                                      onClick={() => void deleteProject(proj.id)}
                                      title={
                                        hasOverride
                                          ? 'Revert to built-in default'
                                          : 'Delete custom project'
                                      }
                                      className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-rose-400 hover:bg-rose-950/60 hover:border-rose-500/50 cursor-pointer"
                                    >
                                      {hasOverride ? (
                                        <RotateCcw className="w-3.5 h-3.5" />
                                      ) : (
                                        <Trash2 className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* GITHUB PROFILE README KIT TAB */}
                {adminPanelTab === 'github-kit' && (
                  <GitHubProfileKitTab />
                )}

                {/* SITE CONFIG TAB */}
                {adminPanelTab === 'site' && (
                  <form onSubmit={handleSaveSiteConfig} className="space-y-5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                      <div className="flex items-center gap-3">
                        <img
                          src={avatarUrl}
                          alt="Profile Avatar"
                          className="w-11 h-11 rounded-lg object-cover border border-cyan-500/40"
                        />
                        <div>
                          <div className="text-white font-bold">
                            Profile Photo & Framing
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Stored securely in Firestore `/siteConfig/profile`.
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openUploadModal()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 font-bold cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Manage Profile Photo</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Operator Title *</label>
                        <input
                          type="text"
                          required
                          minLength={3}
                          maxLength={100}
                          value={configDraft.operatorTitle}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              operatorTitle: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">System Status Badge *</label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          value={configDraft.systemStatus}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              systemStatus: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Location *</label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={100}
                          value={configDraft.location}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, location: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Availability *</label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={100}
                          value={configDraft.availability}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              availability: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Contact Email *</label>
                        <input
                          type="email"
                          required
                          maxLength={160}
                          value={configDraft.contactEmail}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              contactEmail: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Executive Bio *</label>
                        <textarea
                          required
                          minLength={10}
                          maxLength={500}
                          rows={2}
                          value={configDraft.bio}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, bio: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">
                          Engineering Philosophy *
                        </label>
                        <textarea
                          required
                          minLength={5}
                          maxLength={300}
                          rows={2}
                          value={configDraft.philosophy}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, philosophy: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-sans"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">
                          Hero Typewriter Specializations (comma-separated, max 12) *
                        </label>
                        <input
                          type="text"
                          required
                          value={specializationsText}
                          onChange={(e) => setSpecializationsText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">
                          Hero Role Prompts (one per line, max 8) *
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={rolesText}
                          onChange={(e) => setRolesText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">GitHub URL *</label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={configDraft.githubUrl}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, githubUrl: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">LinkedIn URL *</label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={configDraft.linkedinUrl}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, linkedinUrl: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Twitter / X URL *</label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={configDraft.twitterUrl}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, twitterUrl: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">TryHackMe URL *</label>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={configDraft.tryhackmeUrl}
                          onChange={(e) =>
                            setConfigDraft((c) => ({ ...c, tryhackmeUrl: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">
                        Global Broadcast / Notice Banner (leave blank to hide)
                      </label>
                      <input
                        type="text"
                        maxLength={240}
                        value={configDraft.maintenanceBanner}
                        onChange={(e) =>
                          setConfigDraft((c) => ({
                            ...c,
                            maintenanceBanner: e.target.value,
                          }))
                        }
                        placeholder="e.g. New Kali Linux Network Forensics Lab published!"
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-amber-300"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-6 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="checkbox"
                          checked={configDraft.showLabsSection}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              showLabsSection: e.target.checked,
                            }))
                          }
                        />
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Show Interactive Labs Section</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="checkbox"
                          checked={configDraft.showDefenseGrid}
                          onChange={(e) =>
                            setConfigDraft((c) => ({
                              ...c,
                              showDefenseGrid: e.target.checked,
                            }))
                          }
                        />
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Show Active Defense Grid Section</span>
                      </label>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isSavingConfig || !hasRemoteConfig}
                        onClick={() => void handleResetSiteConfig()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-rose-300 hover:border-rose-500/40 cursor-pointer disabled:opacity-40"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset to Defaults</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSavingConfig}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isSavingConfig ? 'Publishing...' : 'Save Site Configuration'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </ElectricBorder>
        </motion.div>
      </div>
      </AnimatePresence>

      {/* Nested Lab Editor Modal (manages its own AnimatePresence) */}
      <AdminLabModal
        isOpen={isLabModalOpen}
        editingLab={editingLab}
        onClose={() => {
          setIsLabModalOpen(false);
          setEditingLab(null);
        }}
        onSave={handleSaveLab}
      />
    </>
  );
};
