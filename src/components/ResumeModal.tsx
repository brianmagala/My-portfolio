import React from 'react';
import {
  X,
  Download,
  Printer,
  FileText,
  Mail,
  MapPin,
  ShieldCheck,
  Briefcase,
  GraduationCap,
  Cpu,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEVELOPER_INFO, SKILL_CATEGORIES } from '../data/portfolioData';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useProjects } from '../context/ProjectsContext';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const { avatarUrl, isFullFit, objectPosition } = useProfilePicture();
  const { siteConfig } = useSiteConfig();
  const { projects } = useProjects();
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const skillLines = SKILL_CATEGORIES.map(
      (cat) => `- ${cat.title}: ${cat.skills.map((s) => `${s.name} (${s.level})`).join(', ')}`
    ).join('\n');

    const projectLines = projects
      .map((proj, idx) => `${idx + 1}. ${proj.title} (${proj.category})\n   - ${proj.description}`)
      .join('\n');

    const resumeContent = `
========================================================================
               BRIAN SEMAKULA MAGALA - CURRICULUM VITAE
          ${siteConfig.operatorTitle}
          Email: ${siteConfig.contactEmail} | Location: ${siteConfig.location}
          GitHub: ${siteConfig.githubUrl} | LinkedIn: ${siteConfig.linkedinUrl}
========================================================================

PROFILE SUMMARY
------------------------------------------------------------------------
${siteConfig.bio}

TECHNICAL SKILLS
------------------------------------------------------------------------
${skillLines}

PRACTICAL PROJECTS
------------------------------------------------------------------------
${projectLines}

EDUCATION & LEARNING TRACK
------------------------------------------------------------------------
- BSc in Computer Science (In Progress) — Kabale University
- Security Platforms: TryHackMe & Hack The Box (documenting progress in public)
- Long-Term Interests: Ethical Hacking, Hardware Security, Embedded Systems & ICS

${siteConfig.availability}
========================================================================
    `.trim();

    const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Brian_Semakula_Magala_CV.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        className="max-w-4xl w-full max-h-[92vh] flex flex-col"
      >
        <div className="bg-[#0D1728] border border-slate-700/70 rounded-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-[#F8FAFC]">
          {/* Top Modal Controls */}
          <div className="px-6 py-4 bg-[#080E19] border-b border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[#A3E635] font-mono text-xs font-semibold truncate">
              <FileText className="w-4 h-4 shrink-0" />
              <span className="truncate">CURRICULUM VITAE — BRIAN SEMAKULA MAGALA</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handlePrint}
                title="Print Resume"
                className="px-3 py-2 rounded-lg bg-[#111F33] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer text-xs flex items-center gap-1.5 whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-mono">Print</span>
              </button>

              <button
                onClick={handleDownloadPdf}
                className="px-3.5 py-2 rounded-lg bg-[#A3E635] text-[#080E19] font-semibold text-xs hover:bg-[#84CC16] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CV</span>
              </button>

              <button
                onClick={onClose}
                aria-label="Close resume viewer"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Document Body */}
          <div className="p-6 sm:p-10 overflow-y-auto space-y-8 bg-[#080E19] text-slate-300 text-sm">
            {/* Header */}
            <div className="border-b border-slate-800 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#111F33] border border-[#A3E635]/50 overflow-hidden shrink-0">
                    <img
                      src={avatarUrl}
                      alt={DEVELOPER_INFO.name}
                      referrerPolicy="no-referrer"
                      style={!isFullFit ? { objectPosition } : undefined}
                      className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover'}`}
                    />
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] tracking-tight">
                      {DEVELOPER_INFO.name}
                    </h1>
                    <p className="text-[#A3E635] font-mono text-xs sm:text-sm mt-1">
                      {siteConfig.operatorTitle}
                    </p>
                  </div>
                </div>

                <div className="font-mono text-xs text-[#94A3B8] space-y-1 sm:text-right">
                  <div className="flex sm:justify-end items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#22D3EE]" />
                    <a href={`mailto:${siteConfig.contactEmail}`} className="text-[#F8FAFC] hover:text-[#A3E635] transition-colors">
                      {siteConfig.contactEmail}
                    </a>
                  </div>
                  <div className="flex sm:justify-end items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#22D3EE]" />
                    <span>{siteConfig.location}</span>
                  </div>
                  <div className="text-[#A3E635] font-medium">
                    {siteConfig.availability}
                  </div>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div>
              <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#22D3EE] mb-2.5 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Profile Summary
              </h2>
              <p className="text-slate-300 leading-relaxed text-xs sm:text-sm bg-[#111F33] p-4 rounded-xl border border-slate-800">
                {siteConfig.bio}
              </p>
            </div>

            {/* Technical Matrix */}
            <div>
              <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#22D3EE] mb-3 flex items-center gap-2">
                <Cpu className="w-4 h-4" /> Technical Capabilities
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SKILL_CATEGORIES.map((cat) => (
                  <div key={cat.categoryKey} className="bg-[#111F33] p-4 rounded-xl border border-slate-800">
                    <h3 className="font-semibold text-xs text-[#F8FAFC] mb-2.5">
                      {cat.title}
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                      {cat.skills.map((s) => (
                        <li key={s.name} className="flex justify-between items-center gap-2">
                          <span className="text-slate-200">{s.name}</span>
                          <span className="font-mono text-[11px] text-[#A3E635] shrink-0">
                            {s.level}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Engineering Projects */}
            <div>
              <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#22D3EE] mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Practical Projects
              </h2>
              <div className="space-y-3">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-[#111F33] p-4 rounded-xl border border-slate-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <h3 className="font-semibold text-[#F8FAFC] text-sm">
                        {proj.title}{' '}
                        <span className="text-[#22D3EE] font-mono text-xs font-normal">
                          · {proj.category}
                        </span>
                      </h3>
                      <span className="text-[11px] font-mono text-[#A3E635]">
                        {proj.statusBadge}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] mb-2">
                      {proj.description}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">
                      {proj.techStack.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div>
              <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#22D3EE] mb-3 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Education & Focus
              </h2>
              <div className="bg-[#111F33] p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-[#F8FAFC]">
                  <span>Bachelor of Science in Computer Science — Kabale University</span>
                  <span className="text-[#22D3EE] font-mono">In Progress</span>
                </div>
                <p className="text-[#94A3B8]">
                  Focusing on computer networking, Linux administration, software engineering (Java, Python, PHP), ethical hacking fundamentals, and future specialization in hardware & ICS security.
                </p>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-[#0D1728] border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] font-mono hidden sm:inline">
              Kabale University · Uganda
            </span>
            <div className="flex gap-3 ml-auto">
              <button
                onClick={handleDownloadPdf}
                className="px-4 py-2 rounded-lg bg-[#A3E635] text-[#080E19] font-semibold hover:bg-[#84CC16] transition-colors cursor-pointer whitespace-nowrap"
              >
                Download CV
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#111F33] border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
