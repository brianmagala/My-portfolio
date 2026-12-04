import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, FlaskConical, Check, AlertCircle } from 'lucide-react';
import { LabCategory, LabDifficulty, LabItem, LabStatus } from '../types';
import { LabInput } from '../context/LabsContext';
import { ElectricBorder } from './ElectricBorder';

interface AdminLabModalProps {
  isOpen: boolean;
  editingLab: LabItem | null;
  onClose: () => void;
  onSave: (input: LabInput, existingId?: string) => Promise<void>;
}

const CATEGORIES: LabCategory[] = [
  'Network Forensics',
  'Web Security',
  'Linux & PrivEsc',
  'Penetration Testing',
  'Packet Analysis',
  'Scripting & Automation',
  'Hardware & ICS',
];

const DIFFICULTIES: LabDifficulty[] = [
  'Apprentice',
  'Intermediate',
  'Advanced',
  'Insane',
];

const STATUSES: LabStatus[] = ['Active', 'Completed', 'Archived'];

export const AdminLabModal: React.FC<AdminLabModalProps> = ({
  isOpen,
  editingLab,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<LabCategory>('Penetration Testing');
  const [difficulty, setDifficulty] = useState<LabDifficulty>('Intermediate');
  const [status, setStatus] = useState<LabStatus>('Active');
  const [environment, setEnvironment] = useState('Kali Linux 2024.4 • Nmap • Python3');
  const [objective, setObjective] = useState('');
  const [findings, setFindings] = useState('');
  const [toolsText, setToolsText] = useState('nmap, tcpdump, wireshark');
  const [commandsText, setCommandsText] = useState('sudo nmap -sS -sV 10.10.14.22');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);

    if (editingLab) {
      setTitle(editingLab.title);
      setSlug(editingLab.slug);
      setCategory(editingLab.category);
      setDifficulty(editingLab.difficulty);
      setStatus(editingLab.status);
      setEnvironment(editingLab.environment);
      setObjective(editingLab.objective);
      setFindings(editingLab.findings);
      setToolsText(editingLab.tools.join(', '));
      setCommandsText(editingLab.commands.join('\n'));
    } else {
      setTitle('');
      setSlug('');
      setCategory('Penetration Testing');
      setDifficulty('Intermediate');
      setStatus('Active');
      setEnvironment('Kali Linux 2024.4 • Nmap • Scapy');
      setObjective('');
      setFindings('');
      setToolsText('nmap, tcpdump, scapy');
      setCommandsText('sudo nmap -sS -sV 10.10.14.22');
    }
  }, [editingLab, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    try {
      const tools = toolsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);
      const commands = commandsText
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, 10);

      const input: LabInput = {
        title,
        slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        category,
        difficulty,
        environment,
        objective,
        findings,
        tools,
        commands,
        status,
      };

      const existingId =
        editingLab && !editingLab.isBuiltIn ? editingLab.id : undefined;
      await onSave(input, existingId);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save lab.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        key="admin-lab-modal"
        className="fixed inset-0 z-[72] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="max-w-2xl w-full my-8"
        >
          <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.1} borderRadius={16}>
            <div className="bg-[#0B132B] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl font-mono text-slate-200">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {editingLab && !editingLab.isBuiltIn
                        ? 'EDIT SECURITY LAB'
                        : 'PUBLISH NEW LAB'}
                    </h3>
                    <span className="text-[11px] text-cyan-400">
                      ADMIN CONTROL // FIRESTORE SYNC
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 font-sans">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Lab Title *</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Kerberos Ticket Roasting Lab"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">CLI Slug (lowercase, hyphens)</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={slug}
                      onChange={(e) =>
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                      }
                      placeholder="e.g. kerberoast-ad-01"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as LabCategory)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as LabDifficulty)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    >
                      {DIFFICULTIES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as LabStatus)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Environment / Stack *</label>
                  <input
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
                  <label className="block text-slate-400 mb-1">Mission Objective *</label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={600}
                    rows={2}
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder="Describe what the lab tests, attacks, or defends against..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Key Findings & Mitigation *</label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={1000}
                    rows={2}
                    value={findings}
                    onChange={(e) => setFindings(e.target.value)}
                    placeholder="Document root cause, discovered vulnerabilities, and defensive hardening..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-400 font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">
                      Tools (comma-separated, max 8) *
                    </label>
                    <input
                      type="text"
                      required
                      value={toolsText}
                      onChange={(e) => setToolsText(e.target.value)}
                      placeholder="nmap, wireshark, scapy"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">
                      Kali Commands (one per line, max 10) *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={commandsText}
                      onChange={(e) => setCommandsText(e.target.value)}
                      placeholder="sudo nmap -sS 10.10.14.22"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSaving ? 'SAVING...' : 'PUBLISH LAB'}</span>
                  </button>
                </div>
              </form>
            </div>
          </ElectricBorder>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
