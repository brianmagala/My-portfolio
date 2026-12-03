import React from 'react';
import { motion } from 'motion/react';
import {
  Shield,
  Box,
  ExternalLink,
  CheckCircle2,
  Compass,
  Award,
  FlaskConical,
} from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useSiteConfig } from '../context/SiteConfigContext';

export const PlatformProfiles: React.FC = () => {
  const { siteConfig } = useSiteConfig();

  return (
    <section
      id="platforms"
      className="fx-section py-20 sm:py-24 bg-[#0D1728]/55 border-y border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-12"
        >
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#A3E635]">
            Hands-On Platforms
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            TryHackMe & Hack The Box
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Verified training profiles where rooms, boxes, and practical methodologies are practiced and documented honestly—no invented scores or completed machines.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* TryHackMe Card */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45 }}
            className="fx-card rounded-2xl bg-[#111F33] border border-slate-800 p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#080E19] border border-[#A3E635]/40 flex items-center justify-center text-[#A3E635] shrink-0">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#22D3EE]">
                      Guided Learning Platform
                    </span>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">TryHackMe</h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#A3E635]/15 border border-[#A3E635]/40 text-[#A3E635] text-[11px] font-mono font-medium shrink-0">
                  Phase 1 Active
                </span>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Learning Progress & Paths
                  </h4>
                  <p className="text-slate-200 leading-relaxed">
                    Starting <strong className="text-[#A3E635]">Pre Security</strong> and{' '}
                    <strong className="text-[#A3E635]">Cyber Security 101</strong> (Dec 2026) to cement Linux, networking, and web fundamentals before progressing to <strong className="text-[#F8FAFC]">Jr Penetration Tester</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800">
                    <div className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#A3E635]" />
                      <span>Completed Rooms</span>
                    </div>
                    <p className="text-xs text-[#F8FAFC]">
                      Logged here as Phase 1 rooms are completed (0 claimed ahead of proof).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800">
                    <div className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1.5 mb-1">
                      <Award className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>Badges & Achievements</span>
                    </div>
                    <p className="text-xs text-[#F8FAFC]">
                      Completion badges will link directly to the Certifications showcase.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={siteConfig.tryhackmeUrl || DEVELOPER_INFO.socials.tryhackme}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-[#080E19] text-xs font-semibold hover:bg-[#84CC16] transition-colors"
              >
                <span>Open TryHackMe Profile</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="#certificates"
                className="text-xs font-mono text-[#22D3EE] hover:underline"
              >
                View tracked paths
              </a>
            </div>
          </motion.article>

          {/* Hack The Box Card */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="fx-card rounded-2xl bg-[#111F33] border border-slate-800 p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#080E19] border border-[#A3E635]/40 flex items-center justify-center text-[#A3E635] shrink-0">
                    <Box className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#22D3EE]">
                      Practical Penetration Testing
                    </span>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">Hack The Box</h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#080E19] border border-slate-700 text-[#94A3B8] text-[11px] font-mono shrink-0">
                  Phase 2–3 Track
                </span>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Machines, Challenges & Target Path
                  </h4>
                  <p className="text-slate-200 leading-relaxed">
                    Structured progression starting with <strong className="text-[#A3E635]">HTB Starting Point</strong> and easy retired Linux/Web boxes in Phase 2, building toward <strong className="text-[#F8FAFC]">CPTS</strong> practical penetration testing readiness.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800">
                    <div className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1.5 mb-1">
                      <Compass className="w-3.5 h-3.5 text-[#A3E635]" />
                      <span>Completed Machines</span>
                    </div>
                    <p className="text-xs text-[#F8FAFC]">
                      Starting Point & first 10+ easy boxes targeted in Phase 2 (Mar–Jul 2027).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800">
                    <div className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1.5 mb-1">
                      <FlaskConical className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>Practical Skills Developed</span>
                    </div>
                    <p className="text-xs text-[#F8FAFC]">
                      Service enumeration, Nmap & Burp workflows, Linux PrivEsc, and clean write-ups.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={DEVELOPER_INFO.socials.hackthebox}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#080E19] border border-[#A3E635]/60 text-[#A3E635] text-xs font-semibold hover:bg-[#A3E635] hover:text-[#080E19] transition-colors"
              >
                <span>Open Hack The Box Profile</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="#labs"
                className="text-xs font-mono text-[#22D3EE] hover:underline"
              >
                Read lab write-ups
              </a>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
};
