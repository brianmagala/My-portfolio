import React from 'react';
import { motion } from 'motion/react';
import {
  Terminal,
  Globe,
  Rocket,
  Cpu,
  Flag,
  Check,
  Circle,
  Download,
} from 'lucide-react';
import { ROADMAP_PHASES, ROADMAP_START, StepStatus } from '../data/roadmapData';

const ICONS = { Terminal, Globe, Rocket, Cpu, Flag } as const;

const TIMELINE_STYLE: Record<
  StepStatus,
  {
    label: string;
    badge: string;
    nodeRing: string;
    cardBorder: string;
  }
> = {
  done: {
    label: 'Completed',
    badge: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/40',
    nodeRing: 'bg-[#A3E635] text-[#080E19] border-[#A3E635]',
    cardBorder: 'border-[#A3E635]/35',
  },
  active: {
    label: 'In Progress',
    badge: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40',
    nodeRing: 'bg-[#080E19] text-[#22D3EE] border-[#22D3EE]',
    cardBorder: 'border-[#22D3EE]/45',
  },
  next: {
    label: 'Upcoming',
    badge: 'bg-slate-800/80 text-[#94A3B8] border-slate-700',
    nodeRing: 'bg-[#080E19] text-[#94A3B8] border-slate-700',
    cardBorder: 'border-slate-800',
  },
};

export const Journey: React.FC = () => {
  const totalSteps = ROADMAP_PHASES.reduce((n, p) => n + p.steps.length, 0);
  const doneSteps = ROADMAP_PHASES.reduce((n, p) => n + p.steps.filter((s) => s.done).length, 0);
  const started = new Date(ROADMAP_START).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <section id="journey" className="fx-section py-20 sm:py-24 bg-[#080E19] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#22D3EE]">
              Cybersecurity Learning Journey
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
              Structured Learning Path & Milestones
            </h2>
            <p className="mt-3 text-base text-[#94A3B8]">
              Inspired by guided TryHackMe learning tracks: progressing openly from Linux & networking foundations to penetration testing and hardware/ICS security. Started {started}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono shrink-0">
            <span className="flex items-center gap-1.5 text-[#A3E635]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A3E635]" />
              Completed
            </span>
            <span className="flex items-center gap-1.5 text-[#22D3EE]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22D3EE]" />
              Current Study
            </span>
            <span className="flex items-center gap-1.5 text-[#94A3B8]">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              Upcoming
            </span>
          </div>
        </motion.div>

        {/* Honest Summary Strip */}
        <div className="fx-card mb-10 p-5 rounded-xl bg-[#111F33] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-[#94A3B8] uppercase">
              Tracked Progress
            </div>
            <div className="text-sm sm:text-base font-semibold text-[#F8FAFC] mt-0.5">
              {doneSteps} of {totalSteps} roadmap milestones completed across {ROADMAP_PHASES.length} learning phases
            </div>
          </div>
          <a
            href="/Roadmap_Ethical_Hacking_Semakula_Brian.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#080E19] border border-[#22D3EE]/40 text-[#22D3EE] hover:bg-[#22D3EE]/10 text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Full Roadmap (PDF)</span>
          </a>
        </div>

        {/* Vertical Timeline Path */}
        <div className="relative space-y-6">
          {/* Vertical Spine on Desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-6 top-6 bottom-6 w-[2px] bg-slate-800"
          />

          {ROADMAP_PHASES.map((phase, idx) => {
            const Icon = ICONS[phase.icon];
            const style = TIMELINE_STYLE[phase.status];
            const phaseDoneCount = phase.steps.filter((s) => s.done).length;

            return (
              <motion.article
                key={phase.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="relative md:pl-16"
              >
                {/* Timeline Node Marker */}
                <div
                  className={`hidden md:flex absolute left-1 top-6 w-10 h-10 rounded-full border-2 items-center justify-center z-10 ${style.nodeRing}`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Phase Card */}
                <div
                  className={`fx-card rounded-2xl bg-[#111F33] border p-6 ${style.cardBorder}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="text-xs font-mono text-[#22D3EE]">
                        {phase.phase} · {phase.period}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-[#F8FAFC] mt-1">
                        {phase.title}
                      </h3>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-medium ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>

                  <p className="text-sm text-[#94A3B8] leading-relaxed mb-5">
                    {phase.summary}
                  </p>

                  {/* Milestone Steps */}
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
                    {phase.steps.map((step) => (
                      <li
                        key={step.label}
                        className="flex items-start gap-2.5 text-sm bg-[#0D1728]/80 px-3.5 py-2.5 rounded-lg border border-slate-800/80"
                      >
                        {step.done ? (
                          <Check className="w-4 h-4 mt-0.5 text-[#A3E635] shrink-0" />
                        ) : phase.status === 'active' ? (
                          <Circle className="w-4 h-4 mt-0.5 text-[#22D3EE] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 mt-0.5 text-slate-600 shrink-0" />
                        )}
                        <span className={step.done ? 'text-[#A3E635]' : 'text-slate-200'}>
                          {step.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Completion Gate Criteria */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="text-[#94A3B8]">
                      <span className="font-mono text-[#F8FAFC] uppercase mr-2">Gate:</span>
                      <span>{phase.gate}</span>
                    </div>
                    <span className="font-mono text-[#94A3B8] shrink-0">
                      {phaseDoneCount}/{phase.steps.length} done
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
