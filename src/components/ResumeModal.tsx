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
  ExternalLink 
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEVELOPER_INFO, SKILL_CATEGORIES } from '../data/portfolioData';
import { ElectricBorder } from './ElectricBorder';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useProjects } from '../context/ProjectsContext';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const { avatarUrl, isFullFit } = useProfilePicture();
  const { siteConfig } = useSiteConfig();
  const { projects } = useProjects();
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    // Generate text/markdown file representation of the CV or trigger print as PDF
    const resumeContent = `
========================================================================
                 SEMAKULA BRIAN MAGALA - CURRICULUM VITAE
          ${siteConfig.operatorTitle}
          Email: ${siteConfig.contactEmail} | Location: ${siteConfig.location}
          PGP: ${DEVELOPER_INFO.pgpFingerprint}
========================================================================

PROFESSIONAL SUMMARY
------------------------------------------------------------------------
${siteConfig.bio}

CORE TECHNICAL SKILLS
------------------------------------------------------------------------
- Languages: Java 17 (Multithreading, Sockets), Python 3.11 (Scapy, AsyncIO), PHP 8.2 (Secure Auth, MVC)
- Cybersecurity & Networking: TCP/IP, Wireshark, Penetration Testing, Linux Hardening, iptables Firewalls
- Web & Databases: MySQL, HTML5, CSS3, Tailwind CSS, REST APIs, Git/GitHub

FEATURED ENGINEERING PROJECTS
------------------------------------------------------------------------
1. Multithreaded Network Packet Analyzer (Java)
   - High-throughput sniffer capturing 45,000 pps using worker pools and raw sockets.
2. Automated Web Vulnerability & Port Scanner (Python)
   - Asynchronous scanner auditing ports, banners, SSL certs, and OWASP headers.
3. Secure Enterprise Authentication System (PHP)
   - Zero-trust authentication with Argon2id, strict anti-CSRF tokens, and OAuth 2.0.
4. Custom Intrusion Detection Script (Python/Networking)
   - Linux raw socket packet monitor with automated iptables quarantine.

EDUCATION & CERTIFICATIONS
------------------------------------------------------------------------
- Software Engineering & Systems Development
- Network Security & Penetration Testing Fundamentals
- Defensive Security Lab Certifications (TryHackMe / HackTheBox)

Available immediately for software engineering and cybersecurity engagements.
========================================================================
    `.trim();

    const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Semakula_Brian_Magala_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-4xl w-full max-h-[92vh] flex flex-col"
      >
        <ElectricBorder color="#00F0FF" speed={1} chaos={0.12} borderRadius={16}>
          <div className="bg-[#0F172A] border border-cyan-500/40 rounded-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans text-slate-200">
        {/* Top Modal Controls */}
        <div className="px-6 py-4 bg-slate-950 border-b border-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold">
            <FileText className="w-4 h-4" />
            <span>RESUME_DOCUMENT_VIEWER // SEMAKULA BRIAN MAGALA</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="Print Resume"
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer text-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">Print</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold font-mono text-xs hover:bg-cyan-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Body */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-8 bg-[#0B0F17] text-slate-300 text-sm">
          
          {/* Resume Header */}
          <div className="border-b border-slate-800 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl bg-slate-900 border border-cyan-500/40 overflow-hidden shrink-0 shadow-[0_0_15px_rgba(0,240,255,0.25)]">
                  <img 
                    src={avatarUrl} 
                    alt={DEVELOPER_INFO.name} 
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-[center_20%]'}`}
                  />
                  <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 border border-slate-950 animate-pulse" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {DEVELOPER_INFO.name}
                  </h1>
                  <p className="text-cyan-400 font-mono text-sm mt-1">
                    {siteConfig.operatorTitle}
                  </p>
                </div>
              </div>

              <div className="font-mono text-xs text-slate-400 space-y-1 sm:text-right">
                <div className="flex sm:justify-end items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-cyan-400" />
                  <a href={`mailto:${siteConfig.contactEmail}`} className="text-slate-200 hover:underline">
                    {siteConfig.contactEmail}
                  </a>
                </div>
                <div className="flex sm:justify-end items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{siteConfig.location}</span>
                </div>
                <div className="text-emerald-400 font-bold">
                  {siteConfig.availability}
                </div>
              </div>
            </div>
          </div>

          {/* Executive Summary */}
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Executive Summary
            </h2>
            <p className="text-slate-300 leading-relaxed text-xs sm:text-sm bg-slate-950 p-4 rounded-xl border border-slate-800/80">
              {siteConfig.bio}
            </p>
          </div>

          {/* Technical Matrix */}
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4" /> Core Technical Stack & Matrix
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SKILL_CATEGORIES.map((cat) => (
                <div key={cat.categoryKey} className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <h3 className="font-mono text-xs font-bold text-white mb-2 text-cyan-300">
                    {cat.title}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {cat.skills.map((s) => (
                      <li key={s.name} className="flex justify-between items-center">
                        <span>{s.name}</span>
                        <span className="font-mono text-[10px] text-emerald-400 font-bold">
                          {s.proficiency}%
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
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Key Technical Projects
            </h2>
            <div className="space-y-4">
              {projects.map((proj) => (
                <div key={proj.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                    <h3 className="font-mono font-bold text-white text-sm">
                      {proj.title} <span className="text-cyan-400 text-xs font-normal">({proj.category})</span>
                    </h3>
                    <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                      {proj.statusBadge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">
                    {proj.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {proj.techStack.map((tech) => (
                      <span key={tech} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Credentials */}
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> Education & Security Specialization
            </h2>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-white">
                <span>Computer Science & Systems Engineering</span>
                <span className="text-slate-400 font-mono">Completed</span>
              </div>
              <p className="text-slate-400">
                Core coursework in Data Structures & Algorithms, Network Architectures, Cryptography, Database Systems, and Operating System Internals.
              </p>
              <div className="pt-2 border-t border-slate-900 text-[11px] text-emerald-400 font-mono">
                Active Continuous Learner: TryHackMe, HackTheBox, OWASP Security Audits.
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-500 hidden sm:inline">
            FINGERPRINT: {DEVELOPER_INFO.pgpFingerprint.substring(0, 19)}...
          </span>
          <div className="flex gap-3">
            <button
              onClick={handleDownloadPdf}
              className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 transition-colors"
            >
              Download CV Copy
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
        </div>
        </ElectricBorder>
      </motion.div>
    </div>
  );
};
