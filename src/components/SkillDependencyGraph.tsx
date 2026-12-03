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
import { SKILL_CATEGORIES, SKILL_PROJECT_LINKS } from '../data/portfolioData';
import { useProjects } from '../context/ProjectsContext';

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

  const totalNodes = useMemo(
    () => SKILL_CATEGORIES.reduce((sum, c) => sum + c.skills.length, 0),
    []
  );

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
    setSvgBounds({ width: containerRect.width, height: containerRect.height });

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
      observer = new ResizeObserver(() => measureEdges());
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
  };

  return (
    <div
      id="skill-dependency-graph"
      className="rounded-2xl bg-[#080E19] border border-slate-800 p-5 sm:p-7 relative overflow-hidden"
    >
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#111F33] border border-slate-700 flex items-center justify-center text-[#A3E635] shrink-0">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#22D3EE]">
              Skill-to-Project Mapping
            </span>
            <h3 className="text-sm sm:text-base font-bold text-[#F8FAFC]">
              How Capabilities Connect to Practical Projects
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {activeSkillName ? (
            <>
              <span className="px-2.5 py-1 rounded-md bg-[#111F33] border border-[#A3E635]/40 text-[#A3E635] flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                <span>
                  {activeSkillName} → {activeLinks.length}{' '}
                  {activeLinks.length === 1 ? 'Project' : 'Projects'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onSelectSkill(null)}
                className="px-2.5 py-1 rounded-md bg-[#111F33] border border-slate-700 text-[#94A3B8] hover:text-white cursor-pointer flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </>
          ) : (
            <span className="text-[#94A3B8]">
              Select any capability node to trace linked systems
            </span>
          )}
        </div>
      </div>

      {/* Nodes + SVG Connector Canvas */}
      <div
        ref={graphContainerRef}
        className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start"
      >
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
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#A3E635" />
              </linearGradient>
            </defs>

            {edges.map((edge, idx) => (
              <g key={edge.id}>
                <motion.path
                  d={edge.d}
                  fill="none"
                  stroke="#A3E635"
                  strokeOpacity={0.18}
                  strokeWidth={5}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.05, ease: 'easeOut' }}
                />
                <motion.path
                  d={edge.d}
                  fill="none"
                  stroke="url(#skill-link-gradient)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  initial={{ pathLength: 0, opacity: 0.5 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: 'easeOut' }}
                />
                {!shouldReduceMotion && (
                  <circle r="3" fill="#A3E635">
                    <animateMotion dur={`${1.6 + idx * 0.2}s`} repeatCount="indefinite" path={edge.d} />
                  </circle>
                )}
                <circle cx={edge.x1} cy={edge.y1} r="3.5" fill="#22D3EE" stroke="#080E19" strokeWidth="1.5" />
                <circle cx={edge.x2} cy={edge.y2} r="4" fill="#A3E635" stroke="#080E19" strokeWidth="1.5" />
              </g>
            ))}
          </svg>
        )}

        {/* Left: Capability Nodes */}
        <div className="lg:col-span-6 space-y-3.5 relative z-30">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider flex items-center justify-between">
            <span>Capability Nodes</span>
            <span className="text-[#22D3EE]">{totalNodes} nodes</span>
          </div>

          <div className="space-y-3">
            {SKILL_CATEGORIES.map((category) => {
              const isDimmedCategory =
                selectedCategory !== 'all' && selectedCategory !== category.categoryKey;

              return (
                <div
                  key={category.categoryKey}
                  className={`rounded-xl border p-3 transition-opacity ${
                    isDimmedCategory
                      ? 'bg-[#0D1728]/40 border-slate-800/50 opacity-45'
                      : 'bg-[#111F33]/80 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-mono text-[#94A3B8] uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>{category.title}</span>
                    <span>{category.skills.length}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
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
                          id={`skill-graph-node-${skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          aria-pressed={isActive}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#A3E635] text-[#080E19] border-[#A3E635] font-semibold'
                              : 'bg-[#080E19] text-[#F8FAFC] border-slate-700/80 hover:border-[#22D3EE]/60'
                          }`}
                        >
                          <span>{skill.name}</span>
                          {linkCount > 0 && (
                            <span
                              className={`text-[10px] ${
                                isActive ? 'text-[#080E19]/80' : 'text-[#22D3EE]'
                              }`}
                            >
                              · {linkCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Project Target Nodes */}
        <div className="lg:col-span-6 space-y-3.5 relative z-30">
          <div className="text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider flex items-center justify-between">
            <span>Practical Projects</span>
            <span className="text-[#A3E635]">
              {activeSkillName ? `${activeLinks.length} linked` : 'Standby'}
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
                  className={`rounded-xl border p-4 transition-all ${
                    isConnected
                      ? 'bg-[#111F33] border-[#A3E635]/70'
                      : isDimmed
                      ? 'bg-[#0D1728]/40 border-slate-800/50 opacity-45'
                      : 'bg-[#111F33]/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                          isConnected
                            ? 'bg-[#A3E635]/15 border-[#A3E635]/50 text-[#A3E635]'
                            : 'bg-[#080E19] border-slate-800 text-[#94A3B8]'
                        }`}
                      >
                        {project.category === 'Java' && <Cpu className="w-4 h-4" />}
                        {project.category === 'Python' && <Terminal className="w-4 h-4" />}
                        {project.category === 'PHP/Web' && <Lock className="w-4 h-4" />}
                        {project.category === 'Cyber/Networking' && <ShieldCheck className="w-4 h-4" />}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-[#F8FAFC] truncate">
                          {project.title}
                        </h4>
                        <div className="mt-1 text-xs font-mono">
                          {isConnected ? (
                            <span className="text-[#A3E635]">{connectionReason}</span>
                          ) : (
                            <span className="text-[#94A3B8]">
                              {project.category} · {project.techStack.slice(0, 3).join(' · ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isConnected && (
                      <a
                        href="#projects"
                        className="inline-flex items-center gap-1 text-xs font-mono text-[#22D3EE] hover:underline shrink-0"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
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
