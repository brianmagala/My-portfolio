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
  LayoutDashboard,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useLabs, LabInput } from '../context/LabsContext';
import { useAuth } from '../context/AuthContext';
import { LabCategory, LabItem } from '../types';
import { LAB_STRUCTURED_META, LAB_CATEGORY_DEFAULTS } from '../data/portfolioData';
import { AdminLabModal } from './AdminLabModal';
import { AdminDashboard } from './AdminDashboard';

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
  const [expandedWalkthroughId, setExpandedWalkthroughId] = useState<string | null>(null);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labs.filter((lab) => {
      const catMatch = selectedCategory === 'All' || lab.category === selectedCategory;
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

  const getStructuredMeta = (lab: LabItem) =>
    LAB_STRUCTURED_META[lab.id] || LAB_CATEGORY_DEFAULTS[lab.category];

  return (
    <section id="labs" className="fx-section py-20 sm:py-24 bg-[#0D1728]/50 border-y border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-10"
        >
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#22D3EE]">
            Security Laboratories &amp; Write-Ups
          </span>
          <h2 className="font-hud mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Laboratory Write-Ups &amp; Walkthroughs
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Structured lab reports covering objective, environment, tools, methodology, findings, remediation, and captured command output.
          </p>
        </motion.div>

        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {LAB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                    : 'bg-[#111F33] text-[#94A3B8] border border-slate-800 hover:text-[#F8FAFC]'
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
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#080E19] border border-slate-800 text-xs font-mono text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#A3E635]/60"
              />
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="admin-toggle-dashboard-btn"
                  onClick={() => setIsDashboardOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-mono text-xs bg-[#111F33] text-[#22D3EE] border border-[#22D3EE]/40 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>{isDashboardOpen ? 'Hide Dashboard' : 'Dashboard'}</span>
                </button>
                <button
                  type="button"
                  id="admin-add-lab-btn"
                  onClick={() => {
                    setEditingLab(null);
                    setIsEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-semibold text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Lab</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Admin Dashboard */}
        <AnimatePresence>
          {isAdmin && isDashboardOpen && (
            <AdminDashboard
              key="labs-admin-dashboard"
              onCollapse={() => setIsDashboardOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Labs Grid */}
        {loading && labs.length === 0 ? (
          <div className="text-center py-12 font-mono text-xs text-[#22D3EE]">
            Loading security laboratories...
          </div>
        ) : filteredLabs.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-[#111F33] border border-slate-800 text-sm text-[#94A3B8]">
            No labs match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredLabs.map((lab) => (
              <motion.article
                key={lab.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3 }}
                className="fx-card rounded-2xl bg-[#111F33] border border-slate-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono">
                    <span className="text-[#22D3EE]">
                      {lab.category} · {lab.difficulty}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] border ${
                        lab.status === 'Completed'
                          ? 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/40'
                          : lab.status === 'Active'
                          ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40'
                          : 'bg-slate-800 text-[#94A3B8] border-slate-700'
                      }`}
                    >
                      {lab.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#F8FAFC] mb-1.5">
                    {lab.title}
                  </h3>
                  <p className="text-xs font-mono text-[#94A3B8] mb-4">
                    {lab.environment}
                  </p>

                  <div className="space-y-3 text-xs sm:text-sm mb-5">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#A3E635] block mb-0.5">
                        Objective
                      </span>
                      <p className="text-slate-200 leading-relaxed">{lab.objective}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#22D3EE] block mb-0.5">
                        Findings
                      </span>
                      <p className="text-[#94A3B8] leading-relaxed">{lab.findings}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-slate-500 mr-2">Tools:</span>
                      <span className="text-xs font-mono text-[#F8FAFC]">
                        {lab.tools.join(' · ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedWalkthroughId((prev) =>
                          prev === lab.id ? null : lab.id
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[#22D3EE] hover:underline cursor-pointer shrink-0"
                    >
                      <span>
                        {expandedWalkthroughId === lab.id ? 'Hide Steps' : 'Walkthrough Steps'}
                      </span>
                      {expandedWalkthroughId === lab.id ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {expandedWalkthroughId === lab.id && (
                    <div className="mb-4 p-3.5 rounded-xl bg-[#080E19] border border-slate-800 space-y-2 text-xs">
                      <div className="font-mono uppercase tracking-wider text-[10px] text-[#A3E635]">
                        Step-by-Step Methodology
                      </div>
                      <p className="text-slate-300 whitespace-pre-line leading-relaxed">
                        {getStructuredMeta(lab).methodology}
                      </p>
                      <div className="pt-2 border-t border-slate-800/80 font-mono text-[11px] text-[#22D3EE]">
                        Remediation: <span className="text-slate-300 font-sans">{getStructuredMeta(lab).remediation}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectingLab(lab)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#080E19] border border-slate-700 hover:border-[#22D3EE]/60 text-[#F8FAFC] text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>Full Write-Up</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleInterpretInTerminal(lab)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <TerminalIcon className="w-3.5 h-3.5" />
                      <span>Run in Terminal</span>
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
                        title={lab.isBuiltIn ? 'Customize lab copy' : 'Edit lab'}
                        className="p-2 rounded-lg bg-[#080E19] border border-slate-700 text-slate-300 hover:text-[#A3E635] cursor-pointer"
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
                              className="px-2 py-1 rounded bg-rose-500 text-white font-semibold cursor-pointer"
                            >
                              Delete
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
                            className="p-2 rounded-lg bg-[#080E19] border border-slate-700 text-rose-400 hover:border-rose-500/50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Structured Lab Write-Up Modal */}
      <AnimatePresence>
        {inspectingLab && (() => {
          const meta = getStructuredMeta(inspectingLab);
          return (
            <div
              key="lab-writeup-modal"
              className="fixed inset-0 z-[72] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
              onClick={() => setInspectingLab(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-3xl w-full bg-[#0D1728] border border-slate-700 rounded-2xl p-6 shadow-2xl text-[#F8FAFC] max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4 mb-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#22D3EE] mb-1">
                      <FlaskConical className="w-4 h-4" />
                      <span>{inspectingLab.category} · /{inspectingLab.slug}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">
                      {inspectingLab.title}
                    </h3>
                    <p className="text-xs font-mono text-[#A3E635] mt-1">
                      Environment: {inspectingLab.environment}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectingLab(null)}
                    aria-label="Close lab write-up"
                    className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-5 text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#111F33] border border-slate-800">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-[#A3E635] mb-1.5">
                        Objective
                      </h4>
                      <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                        {inspectingLab.objective}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#111F33] border border-slate-800">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-[#22D3EE] mb-1.5">
                        Tools & Environment
                      </h4>
                      <p className="text-slate-200 text-xs sm:text-sm mb-2">
                        {inspectingLab.environment}
                      </p>
                      <p className="font-mono text-xs text-[#A3E635]">
                        {inspectingLab.tools.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#111F33] border border-slate-800">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#22D3EE] mb-1.5">
                      Methodology
                    </h4>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line text-xs sm:text-sm">
                      {meta.methodology}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-2">
                      Executed Commands
                    </h4>
                    <div className="space-y-2">
                      {inspectingLab.commands.map((cmd, idx) => (
                        <div
                          key={`${cmd}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#080E19] border border-slate-800 font-mono text-xs text-[#A3E635]"
                        >
                          <code className="truncate">$ {cmd}</code>
                          <button
                            type="button"
                            onClick={() => handleCopyCommand(cmd)}
                            className="shrink-0 p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                            title="Copy command"
                          >
                            {copiedCmd === cmd ? (
                              <Check className="w-3.5 h-3.5 text-[#A3E635]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#111F33] border border-slate-800">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-[#A3E635] mb-1.5">
                        Findings
                      </h4>
                      <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                        {inspectingLab.findings}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#111F33] border border-[#A3E635]/30">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-[#A3E635] mb-1.5 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Remediation</span>
                      </h4>
                      <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                        {meta.remediation}
                      </p>
                    </div>
                  </div>

                  {/* Lab Evidence / Output Snapshot */}
                  <div className="rounded-xl bg-[#080E19] border border-slate-800 overflow-hidden">
                    <div className="px-4 py-2 bg-[#111F33] border-b border-slate-800 text-[11px] font-mono text-[#94A3B8] flex items-center justify-between">
                      <span>Lab Snapshot / Captured Console Evidence</span>
                      <span className="text-[#22D3EE]">verified-log</span>
                    </div>
                    <div className="p-4 font-mono text-xs space-y-1 text-slate-300">
                      {meta.snapshotOutput.map((line, i) => (
                        <div key={i} className={line.startsWith('[!') ? 'text-amber-300' : line.startsWith('[OK]') ? 'text-[#A3E635]' : ''}>
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-[#94A3B8]">
                    Run interactively with <code className="text-[#22D3EE]">sudo lab {inspectingLab.slug}</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleInterpretInTerminal(inspectingLab)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-semibold text-xs cursor-pointer"
                  >
                    <TerminalIcon className="w-4 h-4" />
                    <span>Run in Terminal</span>
                  </button>
                </div>
              </motion.div>
            </div>
          );
        })()}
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
