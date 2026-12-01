import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FlaskConical,
  Terminal as TerminalIcon,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Search,
  Eye,
  X,
  Copy,
  Check,
  Lock,
  LayoutDashboard,
} from 'lucide-react';
import { useLabs, LabInput } from '../context/LabsContext';
import { useAuth } from '../context/AuthContext';
import { LabCategory, LabItem } from '../types';
import { AdminLabModal } from './AdminLabModal';
import { AdminDashboard } from './AdminDashboard';
import { ElectricBorder } from './ElectricBorder';

const LAB_CATEGORIES: Array<'All' | LabCategory> = [
  'All',
  'Network Forensics',
  'Penetration Testing',
  'Packet Analysis',
  'Scripting & Automation',
  'Hardware & ICS',
  'Web Security',
  'Linux & PrivEsc',
];

export const LabsSection: React.FC = () => {
  const { labs, loading, createLab, updateLab, deleteLab } = useLabs();
  const { isAdmin } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<'All' | LabCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectingLab, setInspectingLab] = useState<LabItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<LabItem | null>(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labs.filter((lab) => {
      const catMatch =
        selectedCategory === 'All' || lab.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        lab.title.toLowerCase().includes(q) ||
        lab.slug.toLowerCase().includes(q) ||
        lab.objective.toLowerCase().includes(q) ||
        lab.tools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [labs, searchQuery, selectedCategory]);

  const handleInterpretInTerminal = (lab: LabItem) => {
    setInspectingLab(null);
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

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1800);
  };

  const handleSaveLab = async (input: LabInput, existingId?: string) => {
    if (existingId) {
      await updateLab(existingId, input);
    } else {
      await createLab(input);
    }
  };

  const getDifficultyStyle = (diff: LabItem['difficulty']) => {
    switch (diff) {
      case 'Apprentice':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
      case 'Intermediate':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40';
      case 'Advanced':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
      case 'Insane':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
    }
  };

  return (
    <section id="labs" className="py-24 relative bg-[#090E17] border-y border-slate-800/80 cyber-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-xs font-mono text-emerald-400 mb-3">
            <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
            <span>03B // KALI_SECURITY_LABS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Interactive <span className="text-cyan-400">Security Labs</span>
          </h2>
          <p className="text-slate-400 max-w-2xl text-base">
            Hands-on penetration testing, packet dissection, and defense labs. Inspect briefings below or interpret any lab directly inside the Kali Linux terminal.
          </p>
        </motion.div>

        {/* Controls Bar: Filters + Search + Admin Add Button */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {LAB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs or tools..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950/90 border border-slate-800 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="admin-toggle-dashboard-btn"
                  onClick={() => setIsDashboardOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-mono font-bold text-xs border transition-all cursor-pointer ${
                    isDashboardOpen
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/40 hover:text-cyan-300'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{isDashboardOpen ? 'Hide Dashboard' : 'Admin Dashboard'}</span>
                </button>
                <button
                  type="button"
                  id="admin-add-lab-btn"
                  onClick={() => {
                    setEditingLab(null);
                    setIsEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-mono font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Lab</span>
                </button>
              </div>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-500"
                title="Only the main admin can add or edit labs"
              >
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Read-Only Mode</span>
              </span>
            )}
          </div>
        </div>

        {/* Authenticated Admin Labs Dashboard */}
        <AnimatePresence>
          {isAdmin && isDashboardOpen && (
            <AdminDashboard onCollapse={() => setIsDashboardOpen(false)} />
          )}
        </AnimatePresence>

        {/* Labs Grid */}
        {loading && labs.length === 0 ? (
          <div className="text-center py-12 font-mono text-xs text-cyan-400">
            SYNCHRONIZING LAB MODULES...
          </div>
        ) : filteredLabs.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-slate-900/50 border border-slate-800 font-mono text-xs text-slate-400">
            No labs match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredLabs.map((lab) => (
              <motion.div
                key={lab.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl bg-slate-900/75 border border-slate-800 hover:border-cyan-500/40 p-6 flex flex-col justify-between transition-all shadow-lg"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 font-mono">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-950 border border-cyan-500/30 text-cyan-300">
                        /{lab.slug}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] border ${getDifficultyStyle(
                          lab.difficulty
                        )}`}
                      >
                        {lab.difficulty}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        lab.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : lab.status === 'Completed'
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {lab.status.toUpperCase()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white font-mono mb-1.5">
                    {lab.title}
                  </h3>
                  <p className="text-[11px] font-mono text-emerald-400/90 mb-3">
                    {lab.environment}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    {lab.objective}
                  </p>

                  {/* Tools */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {lab.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300/90"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectingLab(lab)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 hover:border-cyan-500/50 text-slate-200 hover:text-cyan-300 text-xs font-mono transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>View Lab</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleInterpretInTerminal(lab)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-400/15 hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 text-xs font-mono font-bold transition-all cursor-pointer"
                    >
                      <TerminalIcon className="w-3.5 h-3.5" />
                      <span>Run in Kali</span>
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLab(lab);
                          setIsEditorOpen(true);
                        }}
                        title={
                          lab.isBuiltIn
                            ? 'Save custom editable copy to Firestore'
                            : 'Edit lab'
                        }
                        className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {!lab.isBuiltIn && (
                        confirmDeleteId === lab.id ? (
                          <div className="flex items-center gap-1 font-mono text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                void deleteLab(lab.id);
                              }}
                              className="px-2 py-1 rounded bg-rose-500 hover:bg-rose-400 text-white font-bold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-slate-800 text-slate-300 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(lab.id)}
                            title="Delete lab"
                            className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-rose-400 hover:bg-rose-950/60 hover:border-rose-500/50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lab Inspection Modal */}
      <AnimatePresence>
        {inspectingLab && (
          <div
            className="fixed inset-0 z-[72] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setInspectingLab(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full"
            >
              <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.1} borderRadius={16}>
                <div className="bg-[#0B132B] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl font-mono text-slate-200 max-h-[88vh] overflow-y-auto">
                  <div className="flex items-start justify-between gap-4 border-b border-cyan-500/20 pb-4 mb-5">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-cyan-400 mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        <span>LAB_BRIEFING // {inspectingLab.slug}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white">
                        {inspectingLab.title}
                      </h3>
                      <p className="text-xs text-emerald-400 mt-1">
                        {inspectingLab.environment}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectingLab(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <span className="text-slate-400 uppercase tracking-wider block mb-1">
                        Mission Objective
                      </span>
                      <p className="font-sans text-sm text-slate-200 bg-slate-950/80 p-3 rounded-lg border border-slate-800 leading-relaxed">
                        {inspectingLab.objective}
                      </p>
                    </div>

                    <div>
                      <span className="text-slate-400 uppercase tracking-wider block mb-1">
                        Kali Linux Execution Sequence
                      </span>
                      <div className="space-y-2">
                        {inspectingLab.commands.map((cmd) => (
                          <div
                            key={cmd}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300"
                          >
                            <code className="truncate">$ {cmd}</code>
                            <button
                              type="button"
                              onClick={() => handleCopyCommand(cmd)}
                              className="shrink-0 p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                              title="Copy command"
                            >
                              {copiedCmd === cmd ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 uppercase tracking-wider block mb-1">
                        Findings & Security Remediation
                      </span>
                      <p className="font-sans text-sm text-slate-200 bg-slate-950/80 p-3 rounded-lg border border-emerald-500/30 leading-relaxed">
                        {inspectingLab.findings}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500">
                      Tip: Type <code className="text-cyan-300">sudo lab {inspectingLab.slug}</code> in Terminal
                    </span>
                    <button
                      type="button"
                      onClick={() => handleInterpretInTerminal(inspectingLab)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      <TerminalIcon className="w-4 h-4" />
                      <span>Interpret in Kali Terminal</span>
                    </button>
                  </div>
                </div>
              </ElectricBorder>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Lab Editor Modal */}
      {isAdmin && (
        <AdminLabModal
          isOpen={isEditorOpen}
          editingLab={editingLab}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingLab(null);
          }}
          onSave={handleSaveLab}
        />
      )}
    </section>
  );
};
