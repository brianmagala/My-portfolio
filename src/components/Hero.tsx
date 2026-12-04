import React from 'react';
import {
  ArrowRight,
  Compass,
  Github,
  Linkedin,
  FileText,
  Camera,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { MatrixCyberBackground } from './MatrixCyberBackground';
import { CyberPortraitFrame } from './CyberPortraitFrame';

interface HeroProps {
  onOpenResume: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenResume }) => {
  const { isAdmin, openAdminPanel } = useAuth();
  const { siteConfig } = useSiteConfig();
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="hero-matrix-host relative min-h-[86vh] pt-28 pb-16 sm:pt-32 sm:pb-20 flex items-center overflow-hidden"
    >
      {/* Layers 1–5: Reusable Matrix & Symmetrical Circuit Background */}
      <MatrixCyberBackground blendBottom />

      {/* Layer 6: Existing Hero Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Identity, Headline, Statement & Actions */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col items-start text-left order-2 lg:order-1"
          >
            <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.18em] text-[#22D3EE] mb-3">
              Kabale University · Computer Science
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#F8FAFC] leading-[1.08]">
              BRIAN SEMAKULA MAGALA
            </h1>

            <p className="mt-3 text-sm sm:text-base font-mono font-semibold tracking-wider text-[#94A3B8] uppercase">
              CYBERSECURITY ENTHUSIAST | FUTURE SECURITY PROFESSIONAL
            </p>

            <p className="mt-5 text-xl sm:text-2xl font-bold text-[#A3E635] tracking-tight">
              Learning. Building. Securing. Growing.
            </p>

            <p className="mt-4 text-base sm:text-lg text-[#94A3B8] max-w-2xl leading-relaxed">
              I am a Computer Science student passionate about cybersecurity, ethical hacking, networking and exploring how technology can be secured. I document my learning journey through practical projects, cybersecurity laboratories and continuous experimentation.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
              <a
                href="#projects"
                id="hero-cta-projects"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#A3E635] text-[#080E19] font-semibold text-sm hover:bg-[#84CC16] transition-colors shadow-sm whitespace-nowrap"
              >
                <span>Explore My Projects</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#journey"
                id="hero-cta-journey"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#111F33] border border-slate-700 text-[#F8FAFC] font-medium text-sm hover:border-[#22D3EE]/60 hover:text-[#22D3EE] transition-colors whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-[#22D3EE]" />
                <span>View My Journey</span>
              </a>
            </div>

            {/* Social Links & Resume */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1728] border border-slate-800 text-xs sm:text-sm font-medium text-[#F8FAFC] hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition-colors whitespace-nowrap"
              >
                <Linkedin className="w-4 h-4 text-[#22D3EE]" />
                <span>LinkedIn</span>
              </a>

              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1728] border border-slate-800 text-xs sm:text-sm font-medium text-[#F8FAFC] hover:border-[#A3E635]/50 hover:text-[#A3E635] transition-colors whitespace-nowrap"
              >
                <Github className="w-4 h-4 text-[#A3E635]" />
                <span>GitHub</span>
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                id="hero-cta-resume"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1728] border border-slate-800 text-xs sm:text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-[#94A3B8]" />
                <span>Curriculum Vitae</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Live Animated Cybersecurity Profile Portrait */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col items-center justify-center order-1 lg:order-2 py-2 sm:py-3"
          >
            <CyberPortraitFrame
              isAdminEditable={isAdmin}
              onAdminClick={() => openAdminPanel('portrait')}
            />

            {isAdmin && (
              <button
                type="button"
                onClick={() => openAdminPanel('portrait')}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111F33] border border-slate-700 hover:border-[#00FF41]/60 text-xs font-mono text-[#A3E635] transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Open Portrait Studio</span>
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
