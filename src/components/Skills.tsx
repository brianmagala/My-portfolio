import React, { useState } from 'react';
import { 
  Code2, 
  ShieldCheck, 
  Database, 
  Cpu, 
  Layers, 
  Check, 
  Sparkles, 
  Info,
  X,
  Network,
  GitBranch
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SKILL_CATEGORIES, SKILL_PROJECT_LINKS } from '../data/portfolioData';
import { SkillItem } from '../types';
import { ElectricBorder } from './ElectricBorder';
import { SkillDependencyGraph } from './SkillDependencyGraph';

export const Skills: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSkillModal, setActiveSkillModal] = useState<SkillItem | null>(null);
  const [activeGraphSkill, setActiveGraphSkill] = useState<string | null>('Java');

  const handleTraceSkillNode = (skillName: string) => {
    setActiveGraphSkill(skillName);
    const graphEl = document.getElementById('skill-dependency-graph');
    if (graphEl) {
      graphEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const categories = [
    { id: 'all', label: 'All Disciplines', count: 13 },
    { id: 'languages', label: 'Languages', count: 3 },
    { id: 'cybersecurity', label: 'Cyber & Networking', count: 5 },
    { id: 'web_databases', label: 'Web & Databases', count: 5 },
  ];

  const filteredCategories = selectedCategory === 'all' 
    ? SKILL_CATEGORIES 
    : SKILL_CATEGORIES.filter((cat) => cat.categoryKey === selectedCategory);

  return (
    <section id="skills" className="py-24 relative bg-[#0B0F17] cyber-dots">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-xs font-mono text-emerald-400 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>02 // CAPABILITIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Technical <span className="text-emerald-400">Proficiencies</span>
          </h2>
          <p className="text-slate-400 max-w-xl text-base">
            Proficiencies across low-level systems, networking, and web security.
          </p>
        </motion.div>

        {/* Filter Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              id={`skills-tab-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-2 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                selectedCategory === cat.id ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
              }`}>
                {cat.count}
              </span>
            </button>
          ))}
        </div>

        {/* Interactive Skill-to-Project Network Dependency Graph */}
        <SkillDependencyGraph
          activeSkillName={activeGraphSkill}
          onSelectSkill={setActiveGraphSkill}
          selectedCategory={selectedCategory}
        />

        {/* Featured Core Telemetry Spotlight with ElectricBorder */}
        <div className="mb-12 max-w-4xl mx-auto">
          <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.12} borderRadius={16}>
            <div className="bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_20px_rgba(0,240,255,0.25)]">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-cyan-400 uppercase tracking-wider font-bold">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    PRIMARY FOCUS // CONCURRENCY & DEFENSE
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    Java Socket Concurrency & Deep Packet Inspection
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 font-sans">
                    Non-blocking socket architectures, protocol decoders, and security audits.
                  </p>
                </div>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                <span className="text-xs text-slate-400">RATING</span>
                <span className="text-xl sm:text-2xl font-bold text-emerald-400">92%</span>
                <span className="text-[10px] text-cyan-400/80 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30 mt-1">
                  VERIFIED
                </span>
              </div>
            </div>
          </ElectricBorder>
        </div>

        {/* Categorized Skills Grids */}
        <div className="space-y-12">
          {filteredCategories.map((category) => (
            <motion.div
              key={category.categoryKey}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Category Subhead */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400">
                    {category.categoryKey === 'languages' && <Code2 className="w-5 h-5 text-cyan-400" />}
                    {category.categoryKey === 'cybersecurity' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
                    {category.categoryKey === 'web_databases' && <Database className="w-5 h-5 text-teal-400" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                      {category.title}
                    </h3>
                    <p className="text-xs text-slate-400">{category.description}</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 hidden sm:inline">
                  {category.skills.length} SPECIALIZATIONS
                </span>
              </div>

              {/* Skills Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.skills.map((skill) => {
                  const isNodeActive = activeGraphSkill === skill.name;
                  const linkedProjectsCount = SKILL_PROJECT_LINKS[skill.name]?.length ?? 0;

                  return (
                  <div
                    key={skill.name}
                    onClick={() => setActiveSkillModal(skill)}
                    id={`skill-card-${skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    className={`p-5 rounded-xl bg-slate-900/70 border transition-all duration-300 group cursor-pointer flex flex-col justify-between ${
                      isNodeActive
                        ? 'border-cyan-400/70 bg-slate-900/95 shadow-[0_0_25px_rgba(0,240,255,0.16)]'
                        : 'border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900/90'
                    }`}
                  >
                    <div>
                      {/* Top Header with Interactive Skill Node Label */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTraceSkillNode(skill.name);
                            }}
                            title={`Trace ${skill.name} connections in the dependency graph`}
                            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg font-mono text-sm font-bold border transition-all cursor-pointer ${
                              isNodeActive
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/70 shadow-[0_0_12px_rgba(0,240,255,0.28)]'
                                : 'bg-slate-950/90 text-white border-slate-700/80 hover:border-cyan-400/60 hover:text-cyan-300'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isNodeActive
                                  ? 'bg-cyan-400 animate-pulse shadow-[0_0_8px_#00F0FF]'
                                  : 'bg-emerald-400'
                              }`}
                            />
                            <span>{skill.name}</span>
                            <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800 flex items-center gap-1">
                              <GitBranch className="w-2.5 h-2.5" />
                              {linkedProjectsCount}
                            </span>
                          </button>
                          <span className="block mt-1.5 text-[11px] font-mono text-emerald-400/90">
                            {skill.level}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono text-sm font-bold text-cyan-400">
                            {skill.proficiency}%
                          </span>
                        </div>
                      </div>

                      {/* Animated Progress Bar */}
                      <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800/80 overflow-hidden mb-3.5">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.proficiency}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                        />
                      </div>

                      {/* Short Description */}
                      <p className="text-xs text-slate-400 leading-relaxed mb-4">
                        {skill.description}
                      </p>
                    </div>

                    {/* Skill Tags / Badges */}
                    <div>
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/60">
                        {skill.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 text-slate-300 border border-slate-800 group-hover:border-cyan-500/20"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500 group-hover:text-cyan-400 transition-colors">
                        <span className="flex items-center gap-1">
                          <Network className="w-3 h-3 text-cyan-500/70" />
                          <span>Click label to link • card for specs</span>
                        </span>
                        <Info className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive Skill Detail Modal */}
        <AnimatePresence>
          {activeSkillModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-lg w-full"
              >
                <ElectricBorder color="#00F0FF" speed={1.15} chaos={0.12} borderRadius={16}>
                  <div className="bg-[#0F172A] border border-cyan-500/40 rounded-2xl w-full p-6 shadow-2xl relative font-mono">
                    <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-cyan-400" />
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {activeSkillModal.name} Specification
                          </h3>
                          <span className="text-xs text-emerald-400">
                            Proficiency Rating: {activeSkillModal.proficiency}% • {activeSkillModal.level}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveSkillModal(null)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4 text-xs text-slate-300 font-sans">
                      <div>
                        <span className="font-mono text-slate-400 block mb-1 text-[11px] uppercase tracking-wider">
                          Technical Overview
                        </span>
                        <p className="bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed">
                          {activeSkillModal.description}
                        </p>
                      </div>

                      <div>
                        <span className="font-mono text-slate-400 block mb-1 text-[11px] uppercase tracking-wider">
                          Core Sub-Competencies & Tooling
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {activeSkillModal.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 rounded bg-slate-950 border border-cyan-500/30 text-cyan-300 text-xs font-mono"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                        <span>SEMAKULA BRIAN MAGALA • VERIFIED</span>
                        <button
                          onClick={() => setActiveSkillModal(null)}
                          className="px-4 py-1.5 rounded bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 transition-colors cursor-pointer"
                        >
                          Close Matrix
                        </button>
                      </div>
                    </div>
                  </div>
                </ElectricBorder>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};
