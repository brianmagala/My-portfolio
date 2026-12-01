import React from 'react';
import { motion } from 'motion/react';
import { Terminal, Globe, Rocket, Cpu, Flag, Check, Circle, Download, Map as MapIcon } from 'lucide-react';
import { ROADMAP_PHASES, ROADMAP_START, RoadmapPhase, StepStatus } from '../data/roadmapData';

const ICONS = { Terminal, Globe, Rocket, Cpu, Flag } as const;

const STATUS_STYLE: Record<StepStatus, { label: string; chip: string; ring: string }> = {
  done: {
    label: 'COMPLETED',
    chip: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    ring: 'border-emerald-500/30 hover:border-emerald-400/60',
  },
  active: {
    label: 'IN PROGRESS',
    chip: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    ring: 'border-cyan-500/50 hover:border-cyan-400/80 shadow-[0_0_30px_-10px_rgba(0,240,255,0.45)]',
  },
  next: {
    label: 'UP NEXT',
    chip: 'bg-slate-800/60 text-slate-400 border-slate-700',
    ring: 'border-slate-800 hover:border-slate-600',
  },
};

const pct = (p: RoadmapPhase) =>
  Math.round((p.steps.filter((s) => s.done).length / p.steps.length) * 100);

export const Journey: React.FC = () => {
  const totalSteps = ROADMAP_PHASES.reduce((n, p) => n + p.steps.length, 0);
  const doneSteps = ROADMAP_PHASES.reduce((n, p) => n + p.steps.filter((s) => s.done).length, 0);
  const overall = Math.round((doneSteps / totalSteps) * 100);
  const started = new Date(ROADMAP_START).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <section id="journey" className="relative py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-3">
            <MapIcon className="w-3.5 h-3.5" />
            <span>// LEARNING JOURNEY</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            My Road to <span className="text-cyan-400">Ethical Hacking</span>
          </h2>
          <p className="text-slate-400 max-w-2xl text-base">
            A public, week-by-week plan from beginner to professional penetration tester, with a long-term goal in
            hardware and PLC security. Progress is tracked honestly: started {started}.
          </p>
        </motion.div>

        {/* Overall progress */}
        <div className="glass-panel rounded-2xl p-5 mb-8 max-w-3xl mx-auto">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span>OVERALL PROGRESS</span>
            <span className="text-cyan-300">
              {doneSteps}/{totalSteps} milestones · {overall}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-900 overflow-hidden" role="progressbar" aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100} aria-label="Overall roadmap progress">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${Math.max(overall, 2)}%` }} />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ROADMAP_PHASES.map((p, i) => {
            const Icon = ICONS[p.icon];
            const st = STATUS_STYLE[p.status];
            return (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className={`glass-panel rounded-2xl p-6 border transition-colors flex flex-col ${st.ring}`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-slate-950 text-cyan-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-mono tracking-wider px-2 py-1 rounded-md border ${st.chip}`}>{st.label}</span>
                </div>
                <div className="text-[11px] font-mono text-cyan-400/80 mb-1">
                  {p.phase} · {p.period}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{p.title}</h3>
                <p className="text-sm text-slate-400 mb-4">{p.summary}</p>

                <ul className="space-y-2 mb-4">
                  {p.steps.map((s) => (
                    <li key={s.label} className="flex items-start gap-2 text-sm text-slate-300">
                      {s.done ? (
                        <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 mt-0.5 text-slate-600 shrink-0" />
                      )}
                      <span className={s.done ? 'line-through text-slate-500' : ''}>{s.label}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1.5">
                    <span>GATE</span>
                    <span>{pct(p)}%</span>
                  </div>
                  <p className="text-xs text-slate-400">{p.gate}</p>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href="/Roadmap_Ethical_Hacking_Semakula_Brian.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-sm hover:bg-cyan-500/20 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download the full roadmap (PDF)
          </a>
        </div>
      </div>
    </section>
  );
};
