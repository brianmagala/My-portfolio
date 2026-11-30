import React from 'react';
import { 
  ShieldAlert, 
  Terminal, 
  Cpu, 
  Network, 
  KeyRound, 
  MapPin, 
  Mail, 
  CheckCircle2, 
  Layers, 
  Lock,
  Camera
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { ElectricBorder } from './ElectricBorder';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';

export const About: React.FC = () => {
  const { avatarUrl, isFullFit, openUploadModal } = useProfilePicture();
  const { isAdmin } = useAuth();
  const { siteConfig } = useSiteConfig();
  const pillars = [
    {
      title: 'Low-Level Networking',
      icon: Network,
      description: 'TCP/IP handshake analysis, Wireshark telemetry, and raw socket optimization.',
      accent: 'text-cyan-400',
      border: 'border-cyan-500/20',
      bgGlow: 'from-cyan-500/10 to-transparent',
    },
    {
      title: 'Concurrency Systems (Java)',
      icon: Cpu,
      description: 'Multi-threaded worker pools processing tens of thousands of packets per second.',
      accent: 'text-emerald-400',
      border: 'border-emerald-500/20',
      bgGlow: 'from-emerald-500/10 to-transparent',
    },
    {
      title: 'Security Tooling (Python)',
      icon: Terminal,
      description: 'Custom vulnerability scanners, port discovery, and packet heuristics with Scapy.',
      accent: 'text-teal-400',
      border: 'border-teal-500/20',
      bgGlow: 'from-teal-500/10 to-transparent',
    },
    {
      title: 'Secure Web Dev (PHP)',
      icon: Lock,
      description: 'OWASP Top 10 mitigation, Argon2id hashing, and OAuth 2.0 authentication.',
      accent: 'text-cyan-400',
      border: 'border-cyan-500/20',
      bgGlow: 'from-cyan-500/10 to-transparent',
    },
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden bg-[#0B0F17]">
      {/* Subtle Background divider lines */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>01 // BACKGROUND</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            About <span className="text-cyan-400">Brian Magala</span>
          </h2>
          <p className="text-slate-400 max-w-xl text-base">
            Software engineering built with defense-in-depth discipline.
          </p>
        </motion.div>

        {/* Two Column Layout: Story & Cyber Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-16">
          
          {/* Main Story & Technical Philosophy */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6 text-slate-300 leading-relaxed"
          >
            <div className="glass-panel p-6 sm:p-8 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-bl-full pointer-events-none" />
              
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2 font-mono">
                <span className="text-cyan-400">01.1</span> The Engineering Perspective
              </h3>
              
              <p className="mb-4 text-sm sm:text-base">
                I build digital infrastructure that balances high throughput with proactive defense against modern attack vectors.
              </p>

              <p className="mb-4 text-sm sm:text-base">
                My work spans low-level socket programming in <span className="text-cyan-300 font-medium">Java</span>, security automation in <span className="text-emerald-300 font-medium">Python</span>, and hardened web architectures in <span className="text-teal-300 font-medium">PHP</span> & <span className="text-slate-200 font-medium">MySQL</span>.
              </p>

              <blockquote className="my-5 p-4 rounded-lg bg-slate-900/80 border-l-4 border-cyan-400 text-sm font-mono text-cyan-200/90 italic">
                "{siteConfig.philosophy}"
              </blockquote>
            </div>
          </motion.div>

          {/* Cyber Spec Sheet & Terminal Telemetry */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 space-y-4 font-mono text-sm"
          >
            <ElectricBorder color="#10B981" speed={0.95} chaos={0.11} borderRadius={16}>
              <div className="glass-panel-emerald p-6 rounded-xl relative">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      onClick={isAdmin ? openUploadModal : undefined}
                      className={`group/avatar relative w-12 h-12 rounded-xl bg-slate-900 border border-emerald-500/40 overflow-hidden shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.2)] ${
                        isAdmin ? 'cursor-pointer' : ''
                      }`}
                      title={isAdmin ? 'Admin: Click to upload profile photo' : DEVELOPER_INFO.name}
                    >
                      <img 
                        src={avatarUrl} 
                        alt={DEVELOPER_INFO.name} 
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-[center_20%]'} group-hover/avatar:scale-110 transition-transform`}
                      />
                      <div className="absolute top-0.5 right-0.5 w-2 h-2 bg-emerald-400 rounded-full border border-slate-950 animate-pulse" />
                      {isAdmin && (
                        <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity">
                          <Camera className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" /> SPEC SHEET
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={openUploadModal}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono transition-colors cursor-pointer"
                      title="Admin: Upload or change profile picture"
                    >
                      <Camera className="w-3 h-3 text-emerald-400" />
                      <span className="hidden sm:inline">Photo</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">OPERATOR:</span>
                    <span className="text-white font-semibold">{DEVELOPER_INFO.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">STATUS:</span>
                    <span className="text-emerald-400 font-semibold">{siteConfig.systemStatus}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">LOCATION:</span>
                    <span className="text-slate-200 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cyan-400" /> {siteConfig.location}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">ROLE:</span>
                    <span className="text-cyan-300">Developer & Cyber Security</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">EMAIL:</span>
                    <a href={`mailto:${siteConfig.contactEmail}`} className="text-emerald-400 hover:underline">
                      {siteConfig.contactEmail}
                    </a>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <span className="text-slate-400">ENVIRONMENT:</span>
                    <span className="text-slate-300">Linux (Kali/Debian)</span>
                  </div>
                </div>
              </div>
            </ElectricBorder>
          </motion.div>

        </div>

        {/* 4 Architectural Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className={`p-6 rounded-xl bg-slate-900/60 border ${pillar.border} hover:border-cyan-400/50 hover:bg-slate-900/90 transition-all duration-300 group flex flex-col justify-between`}
              >
                <div>
                  <div className={`w-11 h-11 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center mb-4 ${pillar.accent} group-hover:scale-105 transition-transform shadow-inner`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2 font-mono group-hover:text-cyan-300 transition-colors">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
