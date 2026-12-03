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

interface HeroProps {
  onOpenResume: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenResume }) => {
  const { avatarUrl, isFullFit, objectPosition, openUploadModal } = useProfilePicture();
  const { isAdmin } = useAuth();
  const { siteConfig, themeConfig } = useSiteConfig();
  const shouldReduceMotion = useReducedMotion();

  const isChamfer = themeConfig.profileFrameStyle === 'cyber-chamfer';
  const frameRadiusClass =
    themeConfig.profileFrameStyle === 'circle'
      ? 'rounded-full'
      : isChamfer
      ? 'profile-chamfer'
      : 'rounded-3xl';
  const offsetRingRadiusClass =
    themeConfig.profileFrameStyle === 'circle'
      ? 'rounded-full'
      : isChamfer
      ? 'profile-chamfer'
      : 'rounded-[26px]';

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

          {/* Right Column: Prominent Real Portrait with Holo Shimmer */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col items-center justify-center order-1 lg:order-2"
          >
            <div className="relative flex items-center justify-center">
              {/* Dynamic Glow Behind Portrait */}
              {themeConfig.profileBorderGlow !== 'none' && (
                <div
                  aria-hidden="true"
                  className={`absolute -inset-5 pointer-events-none ${frameRadiusClass} ${
                    themeConfig.profileBorderGlow === 'intense'
                      ? 'profile-glow-intense blur-3xl opacity-90'
                      : 'profile-glow-subtle blur-2xl opacity-85'
                  }`}
                />
              )}

              {/* Subtle Architectural Offset Border Frame */}
              {!isChamfer && (
                <div
                  aria-hidden="true"
                  className={`absolute -inset-2 ${offsetRingRadiusClass} profile-offset-ring pointer-events-none`}
                />
              )}

              {/* Main Portrait Container: 210–240px mobile, 320–350px desktop */}
              <div
                className={
                  isChamfer
                    ? 'profile-chamfer profile-chamfer-border shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]'
                    : ''
                }
              >
                <div
                  id="profile-picture-container"
                  onClick={isAdmin ? openUploadModal : undefined}
                  title={isAdmin ? 'Click to upload or adjust portrait framing' : 'Brian Semakula Magala'}
                  className={`group relative w-[210px] h-[210px] sm:w-[240px] sm:h-[240px] lg:w-[320px] lg:h-[320px] xl:w-[350px] xl:h-[350px] ${frameRadiusClass} bg-[#111F33] ${
                    isChamfer ? '' : 'profile-frame-border shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]'
                  } overflow-hidden ${isAdmin ? 'cursor-pointer' : ''}`}
                >
                  <img
                    src={avatarUrl}
                    alt="Brian Semakula Magala, Computer Science student and cybersecurity enthusiast"
                    referrerPolicy="no-referrer"
                    style={!isFullFit ? { objectPosition } : undefined}
                    className={`w-full h-full ${
                      isFullFit ? 'object-contain bg-[#0D1728]' : 'object-cover'
                    } transition-transform duration-500 group-hover:scale-[1.03]`}
                  />

                  {/* Holographic Prismatic Film & Sweeping Shimmer */}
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
                    <div className="absolute inset-0 z-20 bg-[#080E19]/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[#A3E635] transition-opacity gap-2 font-mono text-xs">
                      <Camera className="w-6 h-6" />
                      <span>Edit Portrait & Framing</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={openUploadModal}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111F33] border border-slate-700 hover:border-[#A3E635]/60 text-xs font-mono text-[#A3E635] transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Update Photo / Framing</span>
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
