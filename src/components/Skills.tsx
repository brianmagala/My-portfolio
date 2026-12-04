import React, { useState } from 'react';
import {
  Network,
  Terminal,
  Code2,
  Crosshair,
  Globe,
  Search,
  Cpu,
  ShieldCheck,
  GitBranch,
  Info,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SKILL_CATEGORIES, SKILL_PROJECT_LINKS } from '../data/portfolioData';
import { SkillCategoryKey, SkillExperienceLevel, SkillItem } from '../types';
import { SkillDependencyGraph } from './SkillDependencyGraph';

const CATEGORY_ICONS: Record<SkillCategoryKey, React.FC<{ className?: string }>> = {
  networking: Network,
  linux: Terminal,
  programming: Code2,
  ethical_hacking: Crosshair,
  web_security: Globe,
  forensics: Search,
  hardware_embedded: Cpu,
};

const LEVEL_STYLES: Record<SkillExperienceLevel, string> = {
  Demonstrated: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/40',
  Practicing: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40',
  Developing: 'bg-[#84CC16]/15 text-[#84CC16] border-[#84CC16]/35',
  Learning: 'bg-slate-800/80 text-[#94A3B8] border-slate-700',
};

export const Skills: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSkillModal, setActiveSkillModal] = useState<SkillItem | null>(null);
  const [activeGraphSkill, setActiveGraphSkill] = useState<string | null>('Java & Concurrent Sockets');

  const handleTraceSkillNode = (skillName: string) => {
    setActiveGraphSkill(skillName);
    const graphEl = document.getElementById('skill-dependency-graph');
    if (graphEl) {
      graphEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const totalSkillsCount = SKILL_CATEGORIES.reduce((sum, cat) => sum + cat.skills.length, 0);

  const filterTabs = [
    { id: 'all', label: 'All Disciplines', count: totalSkillsCount },
    ...SKILL_CATEGORIES.map((cat) => ({
      id: cat.categoryKey,
      label: cat.title.replace(' and ', ' & '),
      count: cat.skills.length,
    })),
  ];

  const filteredCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.categoryKey === selectedCategory);

  return (
    <section id="skills" className="fx-section py-20 sm:py-24 bg-[#0D1728]/50 border-y border-slate-800/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-10"
        >
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#A3E635]">
            Technical Skills
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Core Disciplines & Practical Experience
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Honest competency tracking across networking, Linux, software engineering, offensive security, forensics, and hardware exploration.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {filterTabs.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                id={`skills-tab-${tab.id}`}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                    : 'bg-[#111F33] text-[#94A3B8] border border-slate-800 hover:text-[#F8FAFC] hover:border-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] ${
                    active ? 'text-[#080E19]/80' : 'text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Categorized Skills Grid */}
        <div className="space-y-10 mb-14">
          {filteredCategories.map((category) => {
            const CatIcon = CATEGORY_ICONS[category.categoryKey] || ShieldCheck;
            return (
              <motion.div
                key={category.categoryKey}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4 }}
                className="space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#111F33] border border-slate-700/80 flex items-center justify-center text-[#22D3EE] shrink-0">
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#F8FAFC]">
                        {category.title}
                      </h3>
                      <p className="text-xs text-[#94A3B8]">{category.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#94A3B8] shrink-0">
                    {category.skills.length} {category.skills.length === 1 ? 'focus area' : 'focus areas'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {category.skills.map((skill) => {
                    const isNodeActive = activeGraphSkill === skill.name;
                    const linkedCount = SKILL_PROJECT_LINKS[skill.name]?.length ?? 0;

                    return (
                      <div
                        key={skill.name}
                        onClick={() => setActiveSkillModal(skill)}
                        id={`skill-card-${skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                        className={`fx-card p-5 rounded-xl bg-[#111F33] border cursor-pointer flex flex-col justify-between ${
                          isNodeActive
                            ? 'border-[#A3E635]/70'
                            : 'border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <h4 className="text-sm sm:text-base font-semibold text-[#F8FAFC] leading-snug">
                              {skill.name}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-medium shrink-0 ${LEVEL_STYLES[skill.level]}`}
                            >
                              {skill.level}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed mb-4">
                            {skill.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-slate-400 truncate">
                            {skill.tags.slice(0, 3).join(' · ')}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            {linkedCount > 0 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTraceSkillNode(skill.name);
                                }}
                                title="Trace linked projects in topology graph"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#080E19] border border-slate-700 hover:border-[#22D3EE]/60 text-[11px] font-mono text-[#22D3EE] cursor-pointer"
                              >
                                <GitBranch className="w-3 h-3" />
                                <span>{linkedCount}</span>
                              </button>
                            )}
                            <Info className="w-3.5 h-3.5 text-slate-500" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Preserved Interactive Skill-to-Project Dependency Graph */}
        <SkillDependencyGraph
          activeSkillName={activeGraphSkill}
          onSelectSkill={setActiveGraphSkill}
          selectedCategory={selectedCategory}
        />

        {/* Skill Specification Modal */}
        <AnimatePresence>
          {activeSkillModal && (
            <div
              key="skill-spec-modal"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={() => setActiveSkillModal(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-lg w-full bg-[#0D1728] border border-slate-700 rounded-2xl p-6 shadow-2xl"
              >
                <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4 gap-3">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-mono mb-2 ${LEVEL_STYLES[activeSkillModal.level]}`}
                    >
                      Experience: {activeSkillModal.level}
                    </span>
                    <h3 className="text-lg font-bold text-[#F8FAFC]">
                      {activeSkillModal.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSkillModal(null)}
                    aria-label="Close skill specification"
                    className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 text-sm text-[#94A3B8]">
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[#22D3EE] mb-1.5">
                      Practical Scope
                    </h4>
                    <p className="bg-[#111F33] p-3.5 rounded-xl border border-slate-800 text-slate-200 leading-relaxed">
                      {activeSkillModal.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[#22D3EE] mb-1.5">
                      Related Concepts & Tooling
                    </h4>
                    <p className="font-mono text-xs text-[#F8FAFC]">
                      {activeSkillModal.tags.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveSkillModal(null)}
                    className="px-4 py-2 rounded-lg bg-[#A3E635] text-[#080E19] text-xs font-semibold hover:bg-[#84CC16] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
