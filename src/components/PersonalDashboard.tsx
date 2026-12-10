import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Cpu,
  Shield,
  Terminal,
  FolderGit2,
  Flag,
  ExternalLink,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { ROADMAP_PHASES } from '../data/roadmapData';
import { useProjects } from '../context/ProjectsContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { PortraitAvatarThumb } from './CyberPortraitFrame';

interface GitHubUserSummary {
  login: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface GitHubRepoSummary {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
  html_url: string;
}

function extractGithubUsername(url: string): string {
  const match = url.trim().match(/github\.com\/([^/?#]+)/i);
  return match?.[1] || 'brianmagala';
}

export const PersonalDashboard: React.FC = () => {
  const { projects } = useProjects();
  const { siteConfig } = useSiteConfig();

  const githubUsername = useMemo(
    () => extractGithubUsername(siteConfig.githubUrl || DEVELOPER_INFO.socials.github),
    [siteConfig.githubUrl]
  );

  const [ghUser, setGhUser] = useState<GitHubUserSummary | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoSummary[]>([]);
  const [ghStatus, setGhStatus] = useState<'loading' | 'live' | 'unavailable'>('loading');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    const loadGithubTelemetry = async () => {
      setGhStatus('loading');
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(githubUsername)}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?sort=updated&per_page=4`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github+json' },
            }
          ),
        ]);

        if (!userRes.ok) {
          if (mounted) {
            setGhUser(null);
            setGhRepos([]);
            setGhStatus('unavailable');
          }
          return;
        }

        const userData = (await userRes.json()) as GitHubUserSummary;
        const reposData = reposRes.ok
          ? ((await reposRes.json()) as GitHubRepoSummary[])
          : [];

        if (mounted) {
          setGhUser(userData);
          setGhRepos(
            Array.isArray(reposData)
              ? [...reposData].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 4)
              : []
          );
          setGhStatus('live');
        }
      } catch {
        if (mounted) {
          setGhUser(null);
          setGhRepos([]);
          setGhStatus('unavailable');
        }
      }
    };

    void loadGithubTelemetry();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [githubUsername, refreshTick]);

  const activePhase = ROADMAP_PHASES.find((p) => p.status === 'active') || ROADMAP_PHASES[0];
  const totalMilestones = ROADMAP_PHASES.reduce((sum, p) => sum + p.steps.length, 0);
  const completedMilestones = ROADMAP_PHASES.reduce(
    (sum, p) => sum + p.steps.filter((s) => s.done).length,
    0
  );

  const totalRepoStars = ghRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const maxStars = Math.max(1, ...ghRepos.map((r) => r.stargazers_count));

  return (
    <section
      id="dashboard"
      aria-label="Operator SEC-ID and Cybersecurity Dashboard"
      className="fx-section py-14 sm:py-20 bg-[#070D17] border-y border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#22D3EE]">
              Operator Identification &amp; Telemetry
            </span>
            <h2 className="font-hud text-2xl sm:text-3xl font-bold text-[#F8FAFC] tracking-tight mt-1">
              SEC-ID &amp; Security Dashboard
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94A3B8]">
            Verified GitHub data &amp; portfolio milestones · Zero fabricated metrics
          </p>
        </div>

        {/* Split HUD Card: Operator SEC-ID + Live GitHub Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Operator SEC-ID Badge */}
          <div className="fx-card lg:col-span-4 rounded-2xl bg-[#0B1322] border border-slate-800 p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8] pb-4 border-b border-slate-800/80">
              <span className="text-[#A3E635] font-semibold tracking-widest">SEC · ID</span>
              <span className="tabular-nums">KABALE · 2026</span>
            </div>

            <div className="my-5 flex flex-col items-center text-center">
              <div className="relative p-3 rounded-2xl bg-[#070D17] border border-slate-800 overflow-hidden">
                <PortraitAvatarThumb
                  sizeClass="w-28 h-28"
                  title="Brian Semakula Magala"
                />
                <div
                  aria-hidden="true"
                  className="hud-scan-line absolute inset-x-2 top-2 h-[2px] bg-[#22D3EE]/80 shadow-[0_0_10px_#22D3EE] pointer-events-none"
                />
              </div>

              <h3 className="mt-4 font-hud text-lg font-bold text-[#F8FAFC] tracking-tight">
                {DEVELOPER_INFO.shortName}
              </h3>
              <p className="mt-1 text-xs font-mono text-[#A3E635]">
                Ethical Hacker in Training · BSc CS
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {siteConfig.location} · @{githubUsername}
              </p>
            </div>

            {/* Smart Chip + Security Barcode Footer */}
            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between gap-4">
                {/* Smart chip */}
                <svg
                  viewBox="0 0 44 32"
                  className="w-10 h-7 shrink-0"
                  aria-hidden="true"
                >
                  <rect
                    x="1"
                    y="1"
                    width="42"
                    height="30"
                    rx="5"
                    fill="#B8860B"
                    fillOpacity="0.85"
                    stroke="#FDE047"
                    strokeOpacity="0.45"
                  />
                  <path
                    d="M15 1v30M29 1v30M1 11h14M29 11h14M1 21h14M29 21h14"
                    stroke="#070D17"
                    strokeWidth="1.4"
                    strokeOpacity="0.65"
                  />
                </svg>

                {/* Stylized barcode */}
                <div className="flex items-end gap-[2px] h-7 flex-1 justify-end opacity-80" aria-hidden="true">
                  {[3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 2, 3].map(
                    (w, i) => (
                      <span
                        key={i}
                        style={{ width: `${w}px` }}
                        className="h-full bg-slate-300/80 rounded-[1px]"
                      />
                    )
                  )}
                </div>
              </div>

              <p className="text-[11px] font-mono text-center text-[#94A3B8]">
                Stay Curious · Stay Secure · Authorized Only
              </p>
            </div>
          </div>

          {/* Right: Live GitHub Telemetry + Currently Exploring */}
          <div className="fx-card lg:col-span-8 rounded-2xl bg-[#0B1322] border border-slate-800 p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#22D3EE]">
                  Public GitHub Telemetry · @{githubUsername}
                </div>
                <h3 className="font-hud text-xl font-bold text-[#F8FAFC] mt-0.5">
                  Operator Activity &amp; Repositories
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRefreshTick((t) => t + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070D17] border border-slate-800 hover:border-[#22D3EE]/50 text-xs font-mono text-[#94A3B8] hover:text-[#22D3EE] transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${ghStatus === 'loading' ? 'animate-spin' : ''}`}
                  />
                  <span>Sync</span>
                </button>
                <a
                  href={siteConfig.githubUrl || DEVELOPER_INFO.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070D17] border border-slate-800 hover:border-[#A3E635]/50 text-xs font-mono text-[#F8FAFC] hover:text-[#A3E635] transition-colors"
                >
                  <span>GitHub Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* 4 Metric Tiles (Tabular Numerals) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#070D17] border border-slate-800/90 p-3.5">
                <div className="font-hud text-2xl font-bold text-[#A3E635] tabular-nums">
                  {ghUser ? ghUser.public_repos : projects.length}
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8] mt-1">
                  {ghUser ? 'Public Repos' : 'Portfolio Tools'}
                </div>
              </div>
              <div className="rounded-xl bg-[#070D17] border border-slate-800/90 p-3.5">
                <div className="font-hud text-2xl font-bold text-[#22D3EE] tabular-nums">
                  {ghUser ? ghUser.followers : '—'}
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8] mt-1">
                  GitHub Followers
                </div>
              </div>
              <div className="rounded-xl bg-[#070D17] border border-slate-800/90 p-3.5">
                <div className="font-hud text-2xl font-bold text-[#A3E635] tabular-nums">
                  {ghUser ? totalRepoStars : completedMilestones}
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8] mt-1">
                  {ghUser ? 'Repo Stars' : 'Roadmap Logged'}
                </div>
              </div>
              <div className="rounded-xl bg-[#070D17] border border-slate-800/90 p-3.5">
                <div className="font-hud text-2xl font-bold text-[#F8FAFC] tabular-nums">
                  {projects.length}
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8] mt-1">
                  Active Builds
                </div>
              </div>
            </div>

            {/* Top GitHub Repos OR Honest Built-In Security Stack Fallback */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                <span>
                  {ghStatus === 'live' && ghRepos.length > 0
                    ? 'Live GitHub Repositories'
                    : 'Featured Security Builds'}
                </span>
                <span className="text-[#22D3EE]">
                  {ghStatus === 'loading'
                    ? 'Fetching GitHub API...'
                    : ghStatus === 'live'
                    ? 'GitHub API Live'
                    : 'Local Portfolio Index'}
                </span>
              </div>

              {ghStatus === 'live' && ghRepos.length > 0 ? (
                <div className="space-y-2.5">
                  {ghRepos.map((repo) => {
                    const pct = Math.max(
                      12,
                      Math.round((repo.stargazers_count / maxStars) * 100)
                    );
                    return (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="block p-2.5 rounded-lg bg-[#070D17] border border-slate-800/80 hover:border-[#22D3EE]/50 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-3 text-xs font-mono mb-1.5">
                          <span className="text-[#F8FAFC] font-medium truncate">
                            {repo.name}
                          </span>
                          <span className="text-[#94A3B8] shrink-0 tabular-nums">
                            {repo.language || 'Security'} · ★ {repo.stargazers_count}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#A3E635]"
                          />
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {projects.slice(0, 4).map((proj) => (
                    <a
                      key={proj.id}
                      href="#projects"
                      className="p-3 rounded-lg bg-[#070D17] border border-slate-800/80 hover:border-[#A3E635]/50 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                          {proj.title}
                        </div>
                        <div className="text-[11px] font-mono text-[#94A3B8] truncate mt-0.5">
                          {proj.category} · {proj.statusBadge}
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#A3E635] shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Currently Exploring Clean Unboxed Strip */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-mono uppercase tracking-wider text-[#A3E635] shrink-0">
                Currently Exploring:
              </span>
              <p className="font-mono text-slate-300">
                Ethical Hacking · OSINT &amp; Recon · OWASP Web Security · Linux PrivEsc · Hardware &amp; ICS
              </p>
            </div>
          </div>
        </div>

        {/* 6 Core Overview Cards */}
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
                Ethical hacking, network defense, Linux systems, hardware &amp; embedded security, IP camera analysis, and industrial PLC/ICS security.
              </p>
            </div>
            <a
              href="#arsenal"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
            >
              <span>Inspect hacking arsenal</span>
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
                Focused on <strong className="text-[#F8FAFC] font-medium">Pre Security</strong> &amp;{' '}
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
                <span className="text-[11px] font-mono text-[#F8FAFC] tabular-nums">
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
                <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
                  {completedMilestones}/{totalMilestones} logged
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Learning Milestones
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Structured {ROADMAP_PHASES.length}-phase ethical hacking &amp; hardware security progression tracked openly from foundations to coordinated disclosure.
              </p>
            </div>
            <a
              href="#practice"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635] hover:text-[#84CC16]"
            >
              <span>Open Cyber Practice Hub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
