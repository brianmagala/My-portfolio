import React, { useState } from 'react';
import {
  FolderGit2,
  ExternalLink,
  Terminal,
  Play,
  ShieldCheck,
  Cpu,
  Lock,
  SlidersHorizontal,
  Lightbulb,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useProjects } from '../context/ProjectsContext';
import { useAuth } from '../context/AuthContext';
import { ProjectCategory, ProjectItem } from '../types';
import { PROJECT_MEDIA_AND_LESSONS } from '../data/portfolioData';
import { ProjectDemoModal } from './ProjectDemoModal';

export const Projects: React.FC = () => {
  const { projects } = useProjects();
  const { isAdmin, openAdminPanel } = useAuth();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);

  const categories: ProjectCategory[] = ['All', 'Java', 'Python', 'PHP/Web', 'Cyber/Networking'];

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((proj) => proj.category === activeCategory);

  const renderProjectVisual = (project: ProjectItem) => {
    const extra =
      PROJECT_MEDIA_AND_LESSONS[project.id] || PROJECT_MEDIA_AND_LESSONS[project.demoType];

    return (
      <div className="relative w-full aspect-video bg-[#080E19] overflow-hidden group/img border-b border-slate-800">
        {extra?.imageUrl ? (
          <img
            src={extra.imageUrl}
            alt={`${project.title} architecture diagram`}
            className="w-full h-full object-cover group-hover/img:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full cyber-grid flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#111F33] border border-slate-700 flex items-center justify-center">
              {project.category === 'Java' && <Cpu className="w-7 h-7 text-[#22D3EE]" />}
              {project.category === 'Python' && <Terminal className="w-7 h-7 text-[#A3E635]" />}
              {project.category === 'PHP/Web' && <Lock className="w-7 h-7 text-[#22D3EE]" />}
              {project.category === 'Cyber/Networking' && <ShieldCheck className="w-7 h-7 text-[#A3E635]" />}
            </div>
            <span className="mt-3 text-xs font-mono text-[#94A3B8]">{project.metrics}</span>
          </div>
        )}

        {/* Subtle bottom gradient for badge legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111F33] via-[#111F33]/35 to-transparent pointer-events-none"
        />

        {/* Status Tag */}
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-[#080E19]/90 text-[#A3E635] border border-[#A3E635]/40 backdrop-blur-sm">
            {project.statusBadge}
          </span>
        </div>

        {/* Interactive Demo Hover Overlay */}
        <div className="absolute inset-0 bg-[#080E19]/70 backdrop-blur-[2px] opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setActiveDemoProject(project)}
            className="px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-semibold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Open Live Demo</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <section id="projects" className="fx-section py-20 sm:py-24 bg-[#080E19]">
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
            Projects Gallery
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Practical Engineering & Security Projects
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Systems built to deepen understanding of packet parsing, asynchronous port enumeration, zero-trust web authentication, and automated host defense.
          </p>
        </motion.div>

        {/* Filter Bar + Admin Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  id={`project-filter-${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                      : 'bg-[#111F33] text-[#94A3B8] border border-slate-800 hover:text-[#F8FAFC] hover:border-slate-700'
                  }`}
                >
                  {category === 'All' ? 'All Projects' : category}
                </button>
              );
            })}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => openAdminPanel('projects')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-[#111F33] text-[#22D3EE] border border-[#22D3EE]/40 hover:border-[#22D3EE] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manage Projects</span>
            </button>
          )}
        </div>

        {/* Projects Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const extra =
                PROJECT_MEDIA_AND_LESSONS[project.id] ||
                PROJECT_MEDIA_AND_LESSONS[project.demoType];
              const lessonsText =
                extra?.lessonsLearned || project.architectureDetails;

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.3 }}
                  id={`project-card-${project.id}`}
                  className="fx-card rounded-2xl bg-[#111F33] border border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {renderProjectVisual(project)}

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono mb-2">
                        <span className="text-[#22D3EE]">{project.category}</span>
                        <span className="text-[#94A3B8] truncate">
                          {project.metrics.split('•')[0]?.trim()}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-[#F8FAFC] mb-2.5">
                        {project.title}
                      </h3>

                      <p className="text-sm text-[#94A3B8] leading-relaxed mb-4">
                        {project.description}
                      </p>

                      {/* Technologies Used (Clean Unboxed List) */}
                      <div className="mb-4">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block mb-1">
                          Technologies Used
                        </span>
                        <p className="text-xs font-mono text-[#F8FAFC]">
                          {project.techStack.join(' · ')}
                        </p>
                      </div>

                      {/* Lessons Learned */}
                      <div className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800/90">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#A3E635] mb-1">
                          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                          <span>Lessons Learned</span>
                        </div>
                        <p className="text-xs text-[#94A3B8] leading-relaxed">
                          {lessonsText}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-6 py-4 border-t border-slate-800 bg-[#0D1728]/80 flex items-center justify-between gap-3">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                    >
                      <FolderGit2 className="w-4 h-4 text-[#22D3EE]" />
                      <span>GitHub Repository</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setActiveDemoProject(project)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Live Simulation</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Project Demo Modal */}
      <ProjectDemoModal
        project={activeDemoProject}
        onClose={() => setActiveDemoProject(null)}
      />
    </section>
  );
};
