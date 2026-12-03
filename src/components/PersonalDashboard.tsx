import React from 'react';
import {
  Compass,
  Cpu,
  Shield,
  Terminal,
  FolderGit2,
  Flag,
  ExternalLink,
  ArrowUpRight,
} from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { ROADMAP_PHASES } from '../data/roadmapData';
import { useProjects } from '../context/ProjectsContext';
import { useSiteConfig } from '../context/SiteConfigContext';

export const PersonalDashboard: React.FC = () => {
  const { projects } = useProjects();
  const { siteConfig } = useSiteConfig();

  const activePhase = ROADMAP_PHASES.find((p) => p.status === 'active') || ROADMAP_PHASES[0];
  const totalMilestones = ROADMAP_PHASES.reduce((sum, p) => sum + p.steps.length, 0);
  const completedMilestones = ROADMAP_PHASES.reduce(
    (sum, p) => sum + p.steps.filter((s) => s.done).length,
    0
  );

  return (
    <section
      id="dashboard"
      aria-label="Personal Cybersecurity Dashboard"
      className="fx-section py-12 sm:py-16 bg-[#0D1728]/60 border-y border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#22D3EE]">
              Personal Overview
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] tracking-tight mt-1">
              Current Focus & Platform Activity
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94A3B8]">
            Verified milestones only · Updated alongside real progress
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: Current Learning Focus */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#A3E635]">
                  <Compass className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#22D3EE]">
                  {activePhase.phase} · Active
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Current Learning Focus
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                {activePhase.title}: Linux CLI, Bash scripting, TCP/IP networking, Python automation, and TryHackMe Pre Security.
              </p>
            </div>
            <a
              href="#journey"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635] hover:text-[#84CC16]"
            >
              <span>Inspect roadmap phase</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 2: Technical Interests */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#22D3EE]">
                  <Cpu className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  BSc Computer Science
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Technical Interests
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Ethical hacking, network defense, Linux systems, hardware & embedded security, IP camera analysis, and industrial PLC/ICS security.
              </p>
            </div>
            <a
              href="#about"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
            >
              <span>Read background</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 3: TryHackMe Profile */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#A3E635]">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#A3E635]">
                  Starting Dec 2026
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                TryHackMe Profile
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Focused on <strong className="text-[#F8FAFC] font-medium">Pre Security</strong> &{' '}
                <strong className="text-[#F8FAFC] font-medium">Cyber Security 101</strong> before advancing to Jr Penetration Tester.
              </p>
            </div>
            <a
              href={siteConfig.tryhackmeUrl || DEVELOPER_INFO.socials.tryhackme}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635] hover:text-[#84CC16]"
            >
              <span>tryhackme.com/p/brianmagala</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 4: Hack The Box Profile */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#A3E635]">
                  <Terminal className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  Phase 2–3 Track
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Hack The Box Profile
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Preparing for <strong className="text-[#F8FAFC] font-medium">Starting Point</strong> labs and building toward easy retired machines and CPTS concepts.
              </p>
            </div>
            <a
              href={DEVELOPER_INFO.socials.hackthebox}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635] hover:text-[#84CC16]"
            >
              <span>app.hackthebox.com/profile/brianmagala</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 5: Projects */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#22D3EE]">
                  <FolderGit2 className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#F8FAFC]">
                  {projects.length} Published
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Practical Security Projects
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Hands-on tools in Java, Python, and PHP covering packet sniffing, port auditing, Argon2id auth, and iptables intrusion detection.
              </p>
            </div>
            <a
              href="#projects"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
            >
              <span>Explore {projects.length} projects</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 6: Learning Milestones */}
          <div className="fx-card rounded-xl bg-[#111F33] border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#0D1728] border border-slate-700/80 flex items-center justify-center text-[#A3E635]">
                  <Flag className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  {completedMilestones}/{totalMilestones} logged
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Learning Milestones
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Structured {ROADMAP_PHASES.length}-phase ethical hacking & hardware security progression tracked openly from foundations to coordinated disclosure.
              </p>
            </div>
            <a
              href="#platforms"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635] hover:text-[#84CC16]"
            >
              <span>View platform profiles</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
