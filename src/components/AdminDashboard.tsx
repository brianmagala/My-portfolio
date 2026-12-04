import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  FlaskConical,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Search,
  Database,
  Terminal as TerminalIcon,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Archive,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LabInput, useLabs } from '../context/LabsContext';
import { LabCategory, LabDifficulty, LabItem, LabStatus } from '../types';

const LAB_CATEGORIES: LabCategory[] = [
  'Network Forensics',
  'Web Security',
  'Linux & PrivEsc',
  'Penetration Testing',
  'Packet Analysis',
  'Scripting & Automation',
  'Hardware & ICS',
];

const LAB_DIFFICULTIES: LabDifficulty[] = [
  'Apprentice',
  'Intermediate',
  'Advanced',
  'Insane',
];

const LAB_STATUSES: LabStatus[] = ['Active', 'Completed', 'Archived'];

interface AdminDashboardProps {
  onCollapse?: () => void;
}

const DEFAULT_FORM_STATE = {
  title: '',
  slug: '',
  category: 'Penetration Testing' as LabCategory,
  difficulty: 'Intermediate' as LabDifficulty,
  status: 'Active' as LabStatus,
  environment: 'Kali Linux 2024.4 • Nmap • Python3',
  objective: '',
  findings: '',
  toolsText: 'nmap, tcpdump, wireshark',
  commandsText: 'sudo nmap -sS -sV 10.10.14.22',
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onCollapse }) => {
  const { user, authReady, isAdmin, openAdminPanel } = useAuth();
  const { labs, loading, error: syncError, createLab, updateLab, deleteLab } = useLabs();

  const editorRef = useRef<HTMLDivElement | null>(null);

  const [isEditorExpanded, setIsEditorExpanded] = useState(true);
  const [editingTarget, setEditingTarget] = useState<LabItem | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [title, setTitle] = useState(DEFAULT_FORM_STATE.title);
  const [slug, setSlug] = useState(DEFAULT_FORM_STATE.slug);
  const [category, setCategory] = useState<LabCategory>(DEFAULT_FORM_STATE.category);
  const [difficulty, setDifficulty] = useState<LabDifficulty>(DEFAULT_FORM_STATE.difficulty);
  const [status, setStatus] = useState<LabStatus>(DEFAULT_FORM_STATE.status);
  const [environment, setEnvironment] = useState(DEFAULT_FORM_STATE.environment);
  const [objective, setObjective] = useState(DEFAULT_FORM_STATE.objective);
  const [findings, setFindings] = useState(DEFAULT_FORM_STATE.findings);
  const [toolsText, setToolsText] = useState(DEFAULT_FORM_STATE.toolsText);
  const [commandsText, setCommandsText] = useState(DEFAULT_FORM_STATE.commandsText);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LabStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | LabCategory>('All');

  const [isSaving, setIsSaving] = useState(false);
  const [busyLabId, setBusyLabId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const stats = useMemo(() => {
    const active = labs.filter((l) => l.status === 'Active').length;
    const completed = labs.filter((l) => l.status === 'Completed').length;
    const archived = labs.filter((l) => l.status === 'Archived').length;
    const firestoreBacked = labs.filter((l) => !l.isBuiltIn).length;
    return {
      total: labs.length,
      active,
      completed,
      archived,
      firestoreBacked,
    };
  }, [labs]);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labs.filter((lab) => {
      if (statusFilter !== 'All' && lab.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && lab.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        lab.title.toLowerCase().includes(q) ||
        lab.slug.toLowerCase().includes(q) ||
        lab.environment.toLowerCase().includes(q) ||
        lab.tools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [labs, searchQuery, statusFilter, categoryFilter]);

  if (!authReady || !isAdmin) {
    return null;
  }

  const showNotice = (msg: string) => {
    setNoticeMessage(msg);
    setTimeout(() => {
      setNoticeMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const resetToCreateMode = () => {
    setEditingTarget(null);
    setSlugManuallyEdited(false);
    setTitle(DEFAULT_FORM_STATE.title);
    setSlug(DEFAULT_FORM_STATE.slug);
    setCategory(DEFAULT_FORM_STATE.category);
    setDifficulty(DEFAULT_FORM_STATE.difficulty);
    setStatus(DEFAULT_FORM_STATE.status);
    setEnvironment(DEFAULT_FORM_STATE.environment);
    setObjective(DEFAULT_FORM_STATE.objective);
    setFindings(DEFAULT_FORM_STATE.findings);
    setToolsText(DEFAULT_FORM_STATE.toolsText);
    setCommandsText(DEFAULT_FORM_STATE.commandsText);
    setFormError(null);
    setIsEditorExpanded(true);
  };

  const startEditingLab = (lab: LabItem) => {
    setEditingTarget(lab);
    setSlugManuallyEdited(true);
    setTitle(lab.title);
    setSlug(lab.slug);
    setCategory(lab.category);
    setDifficulty(lab.difficulty);
    setStatus(lab.status);
    setEnvironment(lab.environment);
    setObjective(lab.objective);
    setFindings(lab.findings);
    setToolsText(lab.tools.join(', '));
    setCommandsText(lab.commands.join('\n'));
    setFormError(null);
    setConfirmDeleteId(null);
    setIsEditorExpanded(true);
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugManuallyEdited && !editingTarget) {
      setSlug(toSlug(nextTitle));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedTools = toolsText
      .split(',')
      .map((t) => t.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 8);
    const parsedCommands = commandsText
      .split('\n')
      .map((c) => c.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 10);

    const computedSlug = toSlug(slug || title);

    if (title.trim().length < 3) {
      setFormError('Lab title must be at least 3 characters.');
      return;
    }
    if (computedSlug.length < 2) {
      setFormError('Slug must be at least 2 lowercase alphanumeric characters.');
      return;
    }
    if (environment.trim().length < 2) {
      setFormError('Environment must be at least 2 characters.');
      return;
    }
    if (objective.trim().length < 10) {
      setFormError('Mission objective must be at least 10 characters.');
      return;
    }
    if (findings.trim().length < 5) {
      setFormError('Findings & security remediation must be at least 5 characters.');
      return;
    }
    if (parsedTools.length === 0) {
      setFormError('Include at least 1 security tool (comma-separated).');
      return;
    }
    if (parsedCommands.length === 0) {
      setFormError('Include at least 1 Kali Linux command.');
      return;
    }

    const payload: LabInput = {
      title: title.trim(),
      slug: computedSlug,
      category,
      difficulty,
      status,
      environment: environment.trim(),
      objective: objective.trim(),
      findings: findings.trim(),
      tools: parsedTools,
      commands: parsedCommands,
    };

    setIsSaving(true);
    try {
      if (editingTarget && !editingTarget.isBuiltIn) {
        await updateLab(editingTarget.id, payload);
        showNotice(`Updated "${payload.title}" in Firestore.`);
      } else {
        await createLab(payload);
        showNotice(
          editingTarget?.isBuiltIn
            ? `Saved custom Firestore override for "${payload.title}".`
            : `Published new lab "${payload.title}" to Firestore.`
        );
      }
      resetToCreateMode();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save lab to Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStatusChange = async (lab: LabItem, nextStatus: LabStatus) => {
    if (lab.status === nextStatus) return;
    setFormError(null);
    setBusyLabId(lab.id);
    try {
      const payload: LabInput = {
        title: lab.title,
        slug: lab.slug,
        category: lab.category,
        difficulty: lab.difficulty,
        environment: lab.environment,
        objective: lab.objective,
        findings: lab.findings,
        tools: lab.tools,
        commands: lab.commands,
        status: nextStatus,
      };
      if (lab.isBuiltIn) {
        await createLab(payload);
        showNotice(`Synced "${lab.title}" to Firestore as ${nextStatus}.`);
      } else {
        await updateLab(lab.id, payload);
        showNotice(`Updated "${lab.title}" status to ${nextStatus}.`);
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to update lab status.'
      );
    } finally {
      setBusyLabId(null);
    }
  };

  const handleConfirmDelete = async (lab: LabItem) => {
    if (lab.isBuiltIn) return;
    setFormError(null);
    setBusyLabId(lab.id);
    try {
      await deleteLab(lab.id);
      if (editingTarget?.id === lab.id) {
        resetToCreateMode();
      }
      setConfirmDeleteId(null);
      showNotice(`Deleted "${lab.title}" from Firestore.`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to delete lab from Firestore.'
      );
    } finally {
      setBusyLabId(null);
    }
  };

  const handleRunInTerminal = (lab: LabItem) => {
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

  return (
    <motion.div
      id="admin-dashboard"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="mb-12 rounded-2xl bg-[#070B14]/95 border border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.12)] overflow-hidden font-mono"
    >
      {/* Top Admin Dashboard Header */}
      <div className="px-5 py-4 bg-slate-950/90 border-b border-emerald-500/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                LABS ADMIN DASHBOARD
              </h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] text-emerald-300">
                VERIFIED ADMIN
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/30 text-[10px] text-cyan-300">
                <Database className="w-3 h-3" />
                <span>FIRESTORE LIVE</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Signed in as <span className="text-cyan-300">{user?.email}</span> • Real-time CRUD for Security Labs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openAdminPanel('site')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/50 text-xs text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Full Admin Console</span>
          </button>
          <button
            type="button"
            onClick={resetToCreateMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Lab</span>
          </button>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse Labs Admin Dashboard"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Telemetry Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-slate-800/70 border-b border-slate-800">
        <div className="bg-[#080D18] px-4 py-3">
          <span className="text-[10px] text-slate-500 block">TOTAL LABS</span>
          <span className="text-lg font-bold text-white">{stats.total}</span>
        </div>
        <div className="bg-[#080D18] px-4 py-3">
          <span className="text-[10px] text-slate-500 block">ACTIVE</span>
          <span className="text-lg font-bold text-emerald-400">{stats.active}</span>
        </div>
        <div className="bg-[#080D18] px-4 py-3">
          <span className="text-[10px] text-slate-500 block">COMPLETED</span>
          <span className="text-lg font-bold text-cyan-400">{stats.completed}</span>
        </div>
        <div className="bg-[#080D18] px-4 py-3">
          <span className="text-[10px] text-slate-500 block">ARCHIVED</span>
          <span className="text-lg font-bold text-amber-300">{stats.archived}</span>
        </div>
        <div className="bg-[#080D18] px-4 py-3 col-span-2 sm:col-span-1">
          <span className="text-[10px] text-slate-500 block">FIRESTORE DOCS</span>
          <span className="text-lg font-bold text-cyan-300">{stats.firestoreBacked}</span>
        </div>
      </div>

      {/* Feedback Alerts */}
      <AnimatePresence>
        {(noticeMessage || formError || syncError) && (
          <motion.div
            key="admin-dashboard-alerts"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 pt-4 space-y-2"
          >
            {noticeMessage && (
              <div className="px-3.5 py-2.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{noticeMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNoticeMessage(null)}
                  className="text-emerald-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {(formError || syncError) && (
              <div className="px-3.5 py-2.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError || syncError}</span>
                </div>
                {formError && (
                  <button
                    type="button"
                    onClick={() => setFormError(null)}
                    className="text-rose-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace Grid: Left Editor + Right Labs Inventory */}
      <div className="p-5 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Lab Create / Edit Form Panel */}
        <div
          ref={editorRef}
          className="xl:col-span-5 rounded-xl bg-slate-900/70 border border-slate-800 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setIsEditorExpanded((v) => !v)}
            className="w-full px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white">
                {editingTarget
                  ? editingTarget.isBuiltIn
                    ? `CUSTOMIZE TEMPLATE: /${editingTarget.slug}`
                    : `EDIT LAB: /${editingTarget.slug}`
                  : 'ADD NEW LAB ENTRY'}
              </span>
            </div>
            {isEditorExpanded ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {isEditorExpanded && (
            <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
              {editingTarget && (
                <div className="p-2.5 rounded-lg bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between gap-2 text-[11px] text-cyan-200">
                  <span>
                    {editingTarget.isBuiltIn
                      ? 'Saving will create an editable Firestore override for this built-in lab.'
                      : `Editing Firestore doc (${editingTarget.id})`}
                  </span>
                  <button
                    type="button"
                    onClick={resetToCreateMode}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="admin-lab-title" className="text-slate-400">
                      Lab Title *
                    </label>
                    <span className="text-[10px] text-slate-500">{title.length}/120</span>
                  </div>
                  <input
                    id="admin-lab-title"
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Kerberos Ticket Roasting"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="admin-lab-slug" className="text-slate-400">
                      CLI Slug *
                    </label>
                    <span className="text-[10px] text-slate-500">{slug.length}/60</span>
                  </div>
                  <input
                    id="admin-lab-slug"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setSlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                      );
                    }}
                    placeholder="kerberoast-ad-01"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="admin-lab-category" className="block text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    id="admin-lab-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as LabCategory)}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  >
                    {LAB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-lab-difficulty" className="block text-slate-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    id="admin-lab-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as LabDifficulty)}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  >
                    {LAB_DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-lab-status" className="block text-slate-400 mb-1">
                    Visibility Status
                  </label>
                  <select
                    id="admin-lab-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as LabStatus)}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  >
                    {LAB_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="admin-lab-env" className="text-slate-400">
                    Environment / Stack *
                  </label>
                  <span className="text-[10px] text-slate-500">{environment.length}/120</span>
                </div>
                <input
                  id="admin-lab-env"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value)}
                  placeholder="Kali Linux 2024.4 • Impacket • BloodHound"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="admin-lab-objective" className="text-slate-400">
                    Mission Objective *
                  </label>
                  <span className="text-[10px] text-slate-500">{objective.length}/600</span>
                </div>
                <textarea
                  id="admin-lab-objective"
                  required
                  minLength={10}
                  maxLength={600}
                  rows={2}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Describe the attack vector, telemetry capture, or defense goal..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-sans focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="admin-lab-findings" className="text-slate-400">
                    Findings & Remediation *
                  </label>
                  <span className="text-[10px] text-slate-500">{findings.length}/1000</span>
                </div>
                <textarea
                  id="admin-lab-findings"
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={2}
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  placeholder="Summarize verified vulnerabilities and mitigation steps..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-sans focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="admin-lab-tools" className="block text-slate-400 mb-1">
                  Tools (comma-separated, 1–8 items) *
                </label>
                <input
                  id="admin-lab-tools"
                  type="text"
                  required
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  placeholder="nmap, tcpdump, wireshark"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="admin-lab-commands" className="block text-slate-400 mb-1">
                  Kali Commands (one per line, 1–10 items) *
                </label>
                <textarea
                  id="admin-lab-commands"
                  required
                  rows={3}
                  value={commandsText}
                  onChange={(e) => setCommandsText(e.target.value)}
                  placeholder="sudo nmap -sS -sV 10.10.14.22"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                {editingTarget && (
                  <button
                    type="button"
                    onClick={resetToCreateMode}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isSaving
                      ? 'SYNCING...'
                      : editingTarget && !editingTarget.isBuiltIn
                      ? 'SAVE CHANGES'
                      : editingTarget?.isBuiltIn
                      ? 'SAVE OVERRIDE'
                      : 'PUBLISH LAB'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Real-Time Labs Management List */}
        <div className="xl:col-span-7 space-y-3">
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs by title, slug, tool, or stack..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | LabStatus)}
              aria-label="Filter labs by status"
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Statuses</option>
              {LAB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | LabCategory)}
              aria-label="Filter labs by category"
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Categories</option>
              {LAB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Inventory Rows */}
          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {loading && labs.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs text-cyan-400">
                SYNCING FIRESTORE LABS...
              </div>
            ) : filteredLabs.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
                No labs match your filter criteria.
              </div>
            ) : (
              filteredLabs.map((lab) => {
                const isEditingThis = editingTarget?.id === lab.id;
                const isConfirmingDelete = confirmDeleteId === lab.id;
                const isBusy = busyLabId === lab.id;

                return (
                  <div
                    key={lab.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isEditingThis
                        ? 'bg-cyan-950/30 border-cyan-400/60'
                        : 'bg-slate-900/75 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-xs sm:text-sm font-bold text-white">
                            {lab.title}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/30 text-[10px] text-cyan-300">
                            /{lab.slug}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] border ${
                              lab.isBuiltIn
                                ? 'bg-slate-950 text-slate-400 border-slate-700'
                                : 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                            }`}
                          >
                            {lab.isBuiltIn ? 'BUILT-IN' : 'FIRESTORE'}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400 mb-2">
                          {lab.category} • {lab.difficulty} • {lab.environment}
                        </p>

                        <p className="text-xs font-sans text-slate-300 line-clamp-2 mb-2.5">
                          {lab.objective}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {lab.tools.map((tool, idx) => (
                            <span
                              key={`${tool}-${idx}`}
                              className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-cyan-300/90"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Row Controls */}
                      <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2 shrink-0">
                        <select
                          aria-label={`Status for ${lab.title}`}
                          disabled={isBusy}
                          value={lab.status}
                          onChange={(e) =>
                            void handleQuickStatusChange(lab, e.target.value as LabStatus)
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border bg-slate-950 cursor-pointer focus:outline-none ${
                            lab.status === 'Active'
                              ? 'text-emerald-300 border-emerald-500/40'
                              : lab.status === 'Completed'
                              ? 'text-cyan-300 border-cyan-500/40'
                              : 'text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {LAB_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRunInTerminal(lab)}
                            title="Interpret lab in Kali terminal"
                            className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 hover:border-cyan-400/60 transition-colors cursor-pointer"
                          >
                            <TerminalIcon className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditingLab(lab)}
                            title={
                              lab.isBuiltIn
                                ? 'Customize & save to Firestore'
                                : 'Edit lab'
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 hover:text-cyan-300 hover:border-cyan-500/50 text-[11px] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          {!lab.isBuiltIn ? (
                            isConfirmingDelete ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleConfirmDelete(lab)}
                                  className="px-2 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                                >
                                  {isBusy ? '...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(lab.id)}
                                title="Delete lab from Firestore"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-rose-400 hover:bg-rose-950/60 hover:border-rose-500/50 text-[11px] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            )
                          ) : (
                            lab.status !== 'Archived' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleQuickStatusChange(lab, 'Archived')
                                }
                                title="Hide built-in template from public visitors"
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-amber-300 hover:border-amber-500/50 text-[11px] transition-colors cursor-pointer"
                              >
                                <Archive className="w-3 h-3" />
                                <span>Hide</span>
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
