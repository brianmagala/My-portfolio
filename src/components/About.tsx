import React from 'react';
import {
  Network,
  Terminal,
  Cpu,
  Lock,
  MapPin,
  Mail,
  GraduationCap,
  ShieldCheck,
  Camera,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';

export const About: React.FC = () => {
  const { avatarUrl, isFullFit, objectPosition, openUploadModal } = useProfilePicture();
  const { isAdmin } = useAuth();
  const { siteConfig, themeConfig } = useSiteConfig();

  const focusPillars = [
    {
      title: 'Networking & Packet Analysis',
      icon: Network,
      description: 'TCP/IP handshakes, subnetting, Wireshark captures, and raw socket packet dissection.',
      accent: 'text-[#22D3EE]',
    },
    {
      title: 'Linux & Ethical Hacking',
      icon: Terminal,
      description: 'Kali & Ubuntu administration, reconnaissance, penetration testing foundations, and lab write-ups.',
      accent: 'text-[#A3E635]',
    },
    {
      title: 'Secure Systems & Automation',
      icon: Lock,
      description: 'Concurrent Java networking, Python security tooling, and hardened PHP authentication.',
      accent: 'text-[#A3E635]',
    },
    {
      title: 'Hardware & ICS Security',
      icon: Cpu,
      description: 'Long-term focus on embedded systems, IP camera security, and industrial control systems (PLC/ICS).',
      accent: 'text-[#22D3EE]',
    },
  ];

  const interestAreas = [
    'Cybersecurity',
    'Ethical Hacking',
    'Penetration Testing',
    'Networking',
    'Linux',
    'Hardware Security',
    'Embedded Systems',
    'IP Camera Security',
    'Industrial Control Systems Security',
  ];

  return (
    <section id="about" className="fx-section py-20 sm:py-24 bg-[#080E19] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-12"
        >
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#A3E635]">
            About Me
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Building Software & Studying How Technology Is Secured
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Computer Science student at Kabale University documenting a disciplined path from software fundamentals into offensive and hardware security.
          </p>
        </motion.div>

        {/* Two-Column Desktop / Single-Column Mobile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-14">
          {/* Narrative & Technical Interests */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45 }}
            className="fx-card lg:col-span-7 bg-[#111F33] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center gap-2.5 text-sm font-mono font-semibold text-[#22D3EE]">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Kabale University · BSc Computer Science</span>
            </div>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              I am a Computer Science student at <strong className="text-[#F8FAFC]">Kabale University</strong> with a strong drive to understand systems from the packet and kernel layer upward. Rather than treating security as an afterthought, I practice writing defensive and diagnostic software in <strong className="text-[#A3E635]">Java</strong>, <strong className="text-[#A3E635]">Python</strong>, and <strong className="text-[#A3E635]">PHP</strong> alongside hands-on Linux laboratories.
            </p>

            <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
              My curiosity spans foundational network defense and web application security through to the physical edge—exploring how embedded firmware, networked IP cameras, and industrial control systems (PLCs) operate and how they can be rigorously hardened.
            </p>

            <div className="pt-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-3">
                Core Areas of Interest
              </h3>
              <p className="text-sm text-[#F8FAFC] leading-relaxed font-medium">
                {interestAreas.join(' · ')}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0D1728] border border-slate-800 text-sm font-mono text-[#22D3EE]">
              “{siteConfig.philosophy}”
            </div>
          </motion.div>

          {/* Identity Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="fx-card lg:col-span-5 bg-[#111F33] border border-slate-800 rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center gap-3.5">
                <div
                  onClick={isAdmin ? openUploadModal : undefined}
                  title={isAdmin ? 'Edit profile photo' : DEVELOPER_INFO.name}
                  className={`group relative w-14 h-14 ${
                    themeConfig.profileFrameStyle === 'circle' ? 'rounded-full' : 'rounded-xl'
                  } bg-[#0D1728] profile-frame-border overflow-hidden shrink-0 ${
                    isAdmin ? 'cursor-pointer' : ''
                  }`}
                >
                  <img
                    src={avatarUrl}
                    alt={DEVELOPER_INFO.name}
                    referrerPolicy="no-referrer"
                    style={!isFullFit ? { objectPosition } : undefined}
                    className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover'}`}
                  />
                  {themeConfig.profileHoloShimmer && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none profile-holo-prism z-10"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none overflow-hidden z-10"
                      >
                        <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
                      </div>
                    </>
                  )}
                  {isAdmin && (
                    <div className="absolute inset-0 z-20 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Camera className="w-4 h-4 text-[#A3E635]" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-mono text-[#A3E635] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Profile Summary</span>
                  </div>
                  <h3 className="text-base font-bold text-[#F8FAFC] mt-0.5">
                    {DEVELOPER_INFO.shortName}
                  </h3>
                </div>
              </div>
            </div>

            <dl className="space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-2 border-b border-slate-800/80 gap-4">
                <dt className="text-[#94A3B8] font-mono">Full Name</dt>
                <dd className="text-[#F8FAFC] font-medium text-right">Brian Semakula Magala</dd>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800/80 gap-4">
                <dt className="text-[#94A3B8] font-mono">Education</dt>
                <dd className="text-[#F8FAFC] text-right">Kabale University (CS)</dd>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800/80 gap-4">
                <dt className="text-[#94A3B8] font-mono">Status</dt>
                <dd className="text-[#A3E635] font-medium text-right">{siteConfig.systemStatus}</dd>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800/80 gap-4">
                <dt className="text-[#94A3B8] font-mono">Location</dt>
                <dd className="text-[#F8FAFC] flex items-center gap-1 justify-end text-right">
                  <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
                  <span>{siteConfig.location}</span>
                </dd>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800/80 gap-4">
                <dt className="text-[#94A3B8] font-mono">Environment</dt>
                <dd className="text-[#F8FAFC] text-right">Kali Linux & Ubuntu</dd>
              </div>
              <div className="flex justify-between items-center py-2 gap-4">
                <dt className="text-[#94A3B8] font-mono">Email</dt>
                <dd className="text-right truncate">
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="text-[#22D3EE] hover:underline inline-flex items-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{siteConfig.contactEmail}</span>
                  </a>
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>

        {/* 4 Core Focus Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {focusPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="fx-card p-5 rounded-xl bg-[#0D1728] border border-slate-800"
              >
                <div className={`w-10 h-10 rounded-lg bg-[#111F33] border border-slate-700/80 flex items-center justify-center mb-4 ${pillar.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-[#F8FAFC] mb-2">
                  {pillar.title}
                </h4>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
