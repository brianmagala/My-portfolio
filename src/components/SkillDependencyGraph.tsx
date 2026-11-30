import React, { useRef, useState, useLayoutEffect, useCallback, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Network,
  Cpu,
  Terminal,
  Lock,
  ShieldCheck,
  ArrowUpRight,
  GitBranch,
  X,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_PROJECT_LINKS,
} from '../data/portfolioData';
import { useProjects } from '../context/ProjectsContext';
import { cyberAudio } from '../utils/cyberAudio';

interface SkillDependencyGraphProps {
  activeSkillName: string | null;
  onSelectSkill: (skillName: string | null) => void;
  selectedCategory: string;
}

interface EdgeGeometry {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const SkillDependencyGraph: React.FC<SkillDependencyGraphProps> = ({
  activeSkillName,
  onSelectSkill,
  selectedCategory,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const { projects } = useProjects();
  const graphContainerRef = useRef<HTMLDivElement | null>(null);
  const skillNodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const projectNodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [edges, setEdges] = useState<EdgeGeometry[]>([]);
  const [svgBounds, setSvgBounds] = useState({ width: 0, height: 0 });

  const activeLinks = useMemo(
    () => (activeSkillName ? SKILL_PROJECT_LINKS[activeSkillName] ?? [] : []),
    [activeSkillName]
  );

  const activeLinkMap = useMemo(() => {
    const map = new Map<string, string>();
    activeLinks.forEach((link) => map.set(link.projectId, link.roleLabel));
    return map;
  }, [activeLinks]);

  const measureEdges = useCallback(() => {
    const container = graphContainerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    setSvgBounds({
      width: containerRect.width,
      height: containerRect.height,
    });

    if (!activeSkillName || activeLinks.length === 0) {
      setEdges([]);
      return;
    }

    const sourceEl = skillNodeRefs.current[activeSkillName];
    if (!sourceEl) {
      setEdges([]);
      return;
    }

    const sourceRect = sourceEl.getBoundingClientRect();
    const nextEdges: EdgeGeometry[] = [];

    activeLinks.forEach(({ projectId }) => {
      const targetEl = projectNodeRefs.current[projectId];
      if (!targetEl) return;

      const targetRect = targetEl.getBoundingClientRect();
      const isHorizontal = sourceRect.right + 16 < targetRect.left;

      let x1: number;
      let y1: number;
      let x2: number;
      let y2: number;
      let d: string;

      if (isHorizontal) {
        x1 = sourceRect.right - containerRect.left;
        y1 = sourceRect.top + sourceRect.height / 2 - containerRect.top;
        x2 = targetRect.left - containerRect.left;
        y2 = targetRect.top + targetRect.height / 2 - containerRect.top;
        const dx = Math.max(48, (x2 - x1) * 0.52);
        d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      } else {
        x1 = sourceRect.left + sourceRect.width / 2 - containerRect.left;
        y1 = sourceRect.bottom - containerRect.top;
        x2 = targetRect.left + targetRect.width / 2 - containerRect.left;
        y2 = targetRect.top - containerRect.top;
        const dy = Math.max(36, Math.abs(y2 - y1) * 0.5);
        d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
      }

      nextEdges.push({
        id: `${activeSkillName}-${projectId}`,
        d,
        x1,
        y1,
        x2,
        y2,
      });
    });

    setEdges(nextEdges);
  }, [activeSkillName, activeLinks]);

  useLayoutEffect(() => {
    const rafId = window.requestAnimationFrame(measureEdges);

    const container = graphContainerRef.current;
    let observer: ResizeObserver | undefined;
    if (container && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureEdges();
      });
      observer.observe(container);
    }

    window.addEventListener('resize', measureEdges);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', measureEdges);
    };
  }, [measureEdges, selectedCategory]);

  const handleNodeClick = (skillName: string) => {
    const next = activeSkillName === skillName ? null : skillName;
    onSelectSkill(next);
    if (next) {
      cyberAudio.dataTick();
    }
  };

  return (
    <div
      id="skill-dependency-graph"
      className="mb-14 rounded-2xl bg-[#080D16]/95 border border-cyan-500/30 p-5 sm:p-7 shadow-[0_0_40px_rgba(0,240,255,0.08)] relative overflow-hidden"
    >
      {/* Subtle Graph Grid Backdrop */}
      <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />

      {/* Top Topology Toolbar */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4 mb-6 font-mono">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-950/70 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>INTERACTIVE DEPENDENCY TOPOLOGY</span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Skill-to-Project Network Graph
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {activeSkillName ? (
            <>
              <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5">
                <GitBranch className="w-3 h-3 text-emerald-400" />
                <span>
                  {activeSkillName} → {activeLinks.length}{' '}
                  {activeLinks.length === 1 ? 'Project' : 'Projects'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onSelectSkill(null)}
                className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-colors cursor-pointer flex items-center gap-1"
                title="Clear active node selection"
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </>
          ) : (
            <span className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-slate-400">
              Click any skill node to trace project links
            </span>
          )}
        </div>
      </div>

      {/* Interactive Nodes + Live SVG Wire Canvas */}
      <div
        ref={graphContainerRef}
        className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start"
      >
        {/* Dynamic SVG Dependency Wires */}
        {svgBounds.width > 0 && svgBounds.height > 0 && edges.length > 0 && (
          <svg
            aria-hidden="true"
            width={svgBounds.width}
            height={svgBounds.height}
            viewBox={`0 0 ${svgBounds.width} ${svgBounds.height}`}
            className="absolute inset-0 pointer-events-none z-20 overflow-visible"
          >
            <defs>
              <linearGradient id="skill-link-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00F0FF" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <filter id="skill-link-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {edges.map((edge, idx) => (
              <g key={edge.id}>
                {/* Soft outer glow wire */}
                <motion.path
                  d={edge.d}
                  fill="none"
                  stroke="#00F0FF"
                  strokeOpacity={0.22}
                  strokeWidth={6}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: idx * 0.06, ease: 'easeOut' }}
                />

                {/* Core energized dependency line */}
                <motion.path
                  d={edge.d}
                  fill="none"
                  stroke="url(#skill-link-gradient)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  filter="url(#skill-link-glow)"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: 'easeOut' }}
                />

                {/* Traveling data packet pulse */}
                {!shouldReduceMotion && (
                  <circle r="3.5" fill="#00F0FF" filter="url(#skill-link-glow)">
                    <animateMotion
                      dur={`${1.5 + idx * 0.25}s`}
                      repeatCount="indefinite"
                      path={edge.d}
                    />
                  </circle>
                )}

                {/* Source & Target Port Anchors */}
                <circle
                  cx={edge.x1}
                  cy={edge.y1}
                  r="4"
                  fill="#00F0FF"
                  stroke="#080D16"
                  strokeWidth="1.5"
                />
                <circle
                  cx={edge.x2}
                  cy={edge.y2}
                  r="4.5"
                  fill="#10B981"
                  stroke="#080D16"
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>
        )}

        {/* Left Zone: Clickable Skill Nodes */}
        <div className="lg:col-span-6 space-y-5 relative z-30">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>// SOURCE NODES (SKILLS)</span>
            <span className="text-cyan-400/80">13 NODES</span>
          </div>

          <div className="space-y-4">
            {SKILL_CATEGORIES.map((category) => {
              const isDimmedCategory =
                selectedCategory !== 'all' &&
                selectedCategory !== category.categoryKey;

              return (
                <div
                  key={category.categoryKey}
                  className={`rounded-xl border p-3.5 transition-opacity duration-200 ${
                    isDimmedCategory
                      ? 'bg-slate-950/40 border-slate-800/50 opacity-50'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                    <span>{category.title}</span>
                    <span className="text-slate-600">{category.skills.length}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => {
                      const isActive = activeSkillName === skill.name;
                      const linkCount = SKILL_PROJECT_LINKS[skill.name]?.length ?? 0;

                      return (
                        <button
                          key={skill.name}
                          type="button"
                          ref={(el) => {
                            skillNodeRefs.current[skill.name] = el;
                          }}
                          onClick={() => handleNodeClick(skill.name)}
                          id={`skill-graph-node-${skill.name
                            .toLowerCase()
                            .replace(/[^a-z0-9]/g, '-')}`}
                          aria-pressed={isActive}
                          className={`group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-cyan-500/20 text-white border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.35)] scale-[1.03]'
                              : 'bg-slate-950/90 text-slate-300 border-slate-700/80 hover:border-cyan-500/50 hover:text-cyan-300 hover:bg-slate-900'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full transition-all ${
                              isActive
                                ? 'bg-cyan-400 shadow-[0_0_8px_#00F0FF] animate-pulse'
                                : 'bg-slate-600 group-hover:bg-cyan-400'
                            }`}
                          />
                          <span className="font-semibold">{skill.name}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded ${
                              isActive
                                ? 'bg-cyan-400 text-slate-950 font-bold'
                                : 'bg-slate-900 text-slate-500 group-hover:text-cyan-300'
                            }`}
                          >
                            {linkCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Zone: Target Project Nodes */}
        <div className="lg:col-span-6 space-y-3.5 relative z-30">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>// TARGET NODES (DEPLOYED SYSTEMS)</span>
            <span className="text-emerald-400/80">
              {activeSkillName
                ? `${activeLinks.length} CONNECTED`
                : 'STANDBY'}
            </span>
          </div>

          <div className="space-y-3">
            {projects.map((project) => {
              const connectionReason = activeLinkMap.get(project.id);
              const isConnected = Boolean(connectionReason);
              const isDimmed = Boolean(activeSkillName) && !isConnected;

              return (
                <div
                  key={project.id}
                  ref={(el) => {
                    projectNodeRefs.current[project.id] = el;
                  }}
                  id={`project-graph-node-${project.id}`}
                  className={`rounded-xl border p-3.5 transition-all duration-300 relative ${
                    isConnected
                      ? 'bg-emerald-950/25 border-emerald-400/80 shadow-[0_0_25px_rgba(16,185,129,0.22)]'
                      : isDimmed
                      ? 'bg-slate-950/40 border-slate-800/50 opacity-45'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          isConnected
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {project.category === 'Java' && <Cpu className="w-4 h-4" />}
                        {project.category === 'Python' && <Terminal className="w-4 h-4" />}
                        {project.category === 'PHP/Web' && <Lock className="w-4 h-4" />}
                        {project.category === 'Cyber/Networking' && (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4
                            className={`text-xs sm:text-sm font-mono font-bold truncate ${
                              isConnected ? 'text-white' : 'text-slate-200'
                            }`}
                          >
                            {project.title}
                          </h4>
                        </div>
                        <div className="mt-1 text-[11px] font-mono">
                          {isConnected ? (
                            <span className="text-emerald-300 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                              <span>{connectionReason}</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              {project.category} • {project.techStack.slice(0, 3).join(' / ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          isConnected
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                            : 'bg-slate-950 text-slate-500 border-slate-800'
                        }`}
                      >
                        {isConnected ? 'LINKED' : 'IDLE'}
                      </span>

                      {isConnected && (
                        <a
                          href="#projects"
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
