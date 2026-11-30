import React, { useState } from 'react';
import { 
  FolderGit2, 
  ExternalLink, 
  Code2, 
  Terminal, 
  Play, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Cpu, 
  Lock,
  SlidersHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useProjects } from '../context/ProjectsContext';
import { useAuth } from '../context/AuthContext';
import { ProjectCategory, ProjectItem } from '../types';
import { ProjectDemoModal } from './ProjectDemoModal';
import { ElectricBorder } from './ElectricBorder';

export const Projects: React.FC = () => {
  const { projects } = useProjects();
  const { isAdmin, openAdminPanel } = useAuth();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);

  const categories: ProjectCategory[] = ['All', 'Java', 'Python', 'PHP/Web', 'Cyber/Networking'];

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter((proj) => proj.category === activeCategory);

  // Helper to render cyber project visual placeholder
  const renderProjectVisual = (project: ProjectItem) => {
    return (
      <div className="relative w-full h-48 sm:h-52 bg-slate-950 overflow-hidden group/img flex items-center justify-center border-b border-slate-800">
        {/* Cyber grid & dots background */}
        <div className="absolute inset-0 cyber-grid opacity-30 group-hover/img:scale-105 transition-transform duration-500" />
        
        {/* Animated Scanline Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent opacity-0 group-hover/img:opacity-100 group-hover/img:translate-y-full transition-all duration-1000 ease-in-out pointer-events-none" />

        {/* Dynamic Graphic Icon according to project */}
        <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex items-center justify-center shadow-lg group-hover/img:border-cyan-400 group-hover/img:shadow-[0_0_25px_rgba(0,240,255,0.3)] transition-all duration-300">
            {project.category === 'Java' && <Cpu className="w-8 h-8 text-cyan-400" />}
            {project.category === 'Python' && <Terminal className="w-8 h-8 text-emerald-400" />}
            {project.category === 'PHP/Web' && <Lock className="w-8 h-8 text-teal-400" />}
            {project.category === 'Cyber/Networking' && <ShieldCheck className="w-8 h-8 text-cyan-300" />}
          </div>

          <div className="mt-3">
            <span className="text-[11px] font-mono text-cyan-300/90 tracking-widest uppercase block">
              SYSTEM PROTOCOL // {project.category}
            </span>
            <span className="text-xs font-mono text-slate-400 mt-0.5 block">
              {project.metrics}
            </span>
          </div>
        </div>

        {/* Status Badge in Corner */}
        <div className="absolute top-3 right-3 z-20">
          <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-slate-900/90 text-emerald-400 border border-emerald-500/40 shadow-sm flex items-center gap-1 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            {project.statusBadge}
          </span>
        </div>

        {/* Hover Overlay with Live Demo Prompt */}
        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px] opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-30">
          <button
            onClick={() => setActiveDemoProject(project)}
            className="px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono font-bold text-xs flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Live Lab</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <section id="projects" className="py-24 relative bg-[#0B0F17]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>03 // DEFENSE_SYSTEMS & ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Projects & <span className="text-cyan-400">Security Implementations</span>
          </h2>
          <p className="text-slate-400 max-w-2xl text-base">
            Engineered systems highlighting concurrent packet analysis, automated penetration scanning, enterprise zero-trust auth, and automated intrusion detection.
          </p>
        </motion.div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              id={`project-filter-${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                activeCategory === category
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 shadow-[0_0_15px_rgba(0,240,255,0.25)]'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {category === 'All' ? 'All Projects' : category}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => openAdminPanel('projects')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-400 hover:text-slate-950 transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manage Projects</span>
            </button>
          )}
        </div>

        {/* Projects Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const cardContent = (
                <div className="rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-xl hover:shadow-cyan-950/20 h-full">
                  <div>
                    {/* Top Graphic Placeholder */}
                    {renderProjectVisual(project)}

                    {/* Card Content */}
                    <div className="p-6">
                      {/* Category & Title */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-mono font-semibold text-emerald-400">
                          // {project.category}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {project.metrics.split('•')[0]}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-white font-mono group-hover:text-cyan-400 transition-colors mb-3">
                        {project.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                        {project.description}
                      </p>

                      {/* Tech Stack Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300/90"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Links */}
                  <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-950/60 flex items-center justify-between">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition-colors"
                    >
                      <FolderGit2 className="w-4 h-4 text-cyan-400" />
                      <span>Source Code</span>
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>

                    <button
                      onClick={() => setActiveDemoProject(project)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-400/10 hover:bg-cyan-400 hover:text-slate-950 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/30 transition-all cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Live Simulation</span>
                    </button>
                  </div>
                </div>
              );

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4 }}
                  id={`project-card-${project.id}`}
                  className="h-full"
                >
                  {project.featured || (index === 0 && project.featured !== false) ? (
                    <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.12} borderRadius={16} className="h-full">
                      {cardContent}
                    </ElectricBorder>
                  ) : (
                    cardContent
                  )}
                </motion.div>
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
