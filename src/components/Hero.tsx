import React, { useState } from 'react';
import { 
  Terminal as TerminalIcon, 
  ArrowRight, 
  FileDown, 
  ShieldCheck, 
  Code2, 
  Binary,
  Sparkles,
  Camera
} from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useTypewriter } from '../hooks/useTypewriter';
import { WebThreads } from './WebThreads';
import { WarpText } from './WarpText';
import DotGrid from './DotGrid';
import { ElectricBorder } from './ElectricBorder';

interface HeroProps {
  onOpenResume: () => void;
}

type ThreadTheme = 'cyan' | 'matrix' | 'neon';

const THEME_CONFIGS: Record<
  ThreadTheme,
  {
    name: string;
    color1: string;
    color2: string;
    color3: string;
    dotBase: string;
    dotActive: string;
    titleGradient: string;
    cursorClass: string;
  }
> = {
  cyan: {
    name: 'Cyber Cyan',
    color1: '#00F0FF',
    color2: '#10B981',
    color3: '#FFFFFF',
    dotBase: '#082F49',
    dotActive: '#00F0FF',
    titleGradient: 'from-cyan-300 via-cyan-400 to-emerald-400',
    cursorClass: 'bg-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.85)]'
  },
  matrix: {
    name: 'Matrix Green',
    color1: '#059669',
    color2: '#34D399',
    color3: '#ECFDF5',
    dotBase: '#064E3B',
    dotActive: '#10B981',
    titleGradient: 'from-emerald-300 via-emerald-400 to-teal-300',
    cursorClass: 'bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.85)]'
  },
  neon: {
    name: 'Neon Violet',
    color1: '#8B5CF6',
    color2: '#EC4899',
    color3: '#38BDF8',
    dotBase: '#312E81',
    dotActive: '#A855F7',
    titleGradient: 'from-violet-400 via-fuchsia-400 to-sky-400',
    cursorClass: 'bg-violet-400 shadow-[0_0_12px_rgba(168,85,247,0.85)]'
  }
};

const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.06,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const pillContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const pillItemVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const Hero: React.FC<HeroProps> = ({ onOpenResume }) => {
  const [threadTheme, setThreadTheme] = useState<ThreadTheme>('cyan');
  const [bgEffect, setBgEffect] = useState<'dotgrid' | 'threads'>('dotgrid');
  const [warpPhrase, setWarpPhrase] = useState('SEMAKULA BRIAN');
  const { avatarUrl, isFullFit, openUploadModal } = useProfilePicture();
  const { isAdmin } = useAuth();
  const { siteConfig } = useSiteConfig();
  const shouldReduceMotion = useReducedMotion();

  const { text: specText, isPaused: specIsPaused } = useTypewriter({
    words: siteConfig.specializations,
    typeSpeed: 75,
    deleteSpeed: 38,
    pauseDuration: 2000,
    nextWordDelay: 250,
  });

  const { text: displayText, isPaused: roleIsPaused } = useTypewriter({
    words: siteConfig.roles,
    typeSpeed: 90,
    deleteSpeed: 45,
    pauseDuration: 1800,
    nextWordDelay: 280,
  });

  return (
    <section 
      id="home" 
      className="relative min-h-[90vh] pt-32 pb-20 flex items-center justify-center cyber-grid overflow-hidden"
    >
      {/* Dynamic Interactive Background FX: DotGrid (React Bits) or WebThreads */}
      {bgEffect === 'dotgrid' ? (
        <div className="absolute inset-0 z-0 opacity-80 pointer-events-auto">
          <DotGrid
            dotSize={8}
            gap={18}
            baseColor={THEME_CONFIGS[threadTheme].dotBase}
            activeColor={THEME_CONFIGS[threadTheme].dotActive}
            proximity={130}
            shockRadius={260}
            shockStrength={6}
            resistance={750}
            returnDuration={1.5}
          />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 opacity-60 pointer-events-auto">
          <WebThreads
            color1={THEME_CONFIGS[threadTheme].color1}
            color2={THEME_CONFIGS[threadTheme].color2}
            color3={THEME_CONFIGS[threadTheme].color3}
            speed={0.18}
            threadCount={7}
            frequency={4.5}
            spread={0.22}
            taper={1.1}
            position={0.52}
            fanMode="center"
            glow={0.025}
            falloff={0.65}
            thickness={1.15}
            brightness={0.75}
            opacity={0.85}
            mirror={true}
            shimmer={false}
            grain={true}
            grainIntensity={0.04}
            mouseInteraction={true}
            mouseStrength={0.35}
          />
        </div>
      )}

      {/* Background Cyber Ambient Glows */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1, scale: 1 }
            : {
                opacity: [0.7, 1, 0.7],
                scale: [0.96, 1.05, 0.96],
              }
        }
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1, scale: 1 }
            : {
                opacity: [0.6, 0.95, 0.6],
                y: [0, -14, 0],
              }
        }
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Developer Overview & Dynamic Typing */}
          <motion.div 
            variants={shouldReduceMotion ? undefined : heroContainerVariants}
            initial={shouldReduceMotion ? { opacity: 0 } : 'hidden'}
            animate={shouldReduceMotion ? { opacity: 1 } : 'visible'}
            className="lg:col-span-7 flex flex-col items-start text-left"
          >
            {/* Terminal Security Badge */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-emerald-500/30 text-xs font-mono text-emerald-400 mb-6 backdrop-blur-sm shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>DEFENSE MATRIX: ONLINE</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-400">SEC-SPEC v4.2</span>
            </motion.div>

            {/* Developer Title & Name with Interactive WarpText */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="w-full mb-4"
            >
              <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-300 block mb-1">
                Hello, I'm
              </span>
              
              <div 
                className="w-full relative h-[100px] sm:h-[125px] rounded-xl overflow-hidden border border-cyan-500/30 bg-slate-950/60 backdrop-blur-md shadow-[0_0_25px_rgba(0,240,255,0.08)] group cursor-crosshair"
                title="Interactive WebGL Refraction: Hover and move your cursor to bend, lens, and distort the text"
              >
                <WarpText
                  text={warpPhrase}
                  color={THEME_CONFIGS[threadTheme].color1}
                  warpStrength={0.08}
                  warpScale={1.7}
                  speed={0.5}
                  pointerInfluence={0.42}
                  pointerStrength={0.38}
                  refraction={0.02}
                  ripple={true}
                  fontSize="clamp(2rem, 4.8vw, 4.2rem)"
                  fontWeight={900}
                  letterSpacing="-0.03em"
                  style={{ height: '100%', minHeight: '100%' }}
                />

                {/* Subtle Lens Telemetry Indicator */}
                <div className="absolute top-2 right-2.5 flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900/80 border border-cyan-500/30 text-[10px] font-mono text-cyan-400 pointer-events-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="hidden sm:inline">WARP LENS // ACTIVE</span>
                  <span className="sm:hidden">WARP</span>
                </div>
              </div>

              {/* Interactive Warp Phrase Preset Selector */}
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-mono text-slate-400">
                <span className="text-slate-500 flex items-center gap-1">
                  <span>Refract:</span>
                </span>
                {(['SEMAKULA BRIAN', 'ETHICAL HACKER IN TRAINING', 'CS STUDENT'] as const).map((phrase) => (
                  <button
                    key={phrase}
                    onClick={() => setWarpPhrase(phrase)}
                    className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                      warpPhrase === phrase
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Hero Section Title with Dynamic Specialization Typewriter */}
            <motion.h1
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="w-full mb-4"
            >
              <span className="text-xl sm:text-2xl lg:text-[1.7rem] font-bold tracking-tight text-white flex items-center gap-2.5 leading-snug">
                <ShieldCheck className="w-6 h-6 text-cyan-400 shrink-0" />
                <span>{siteConfig.operatorTitle}</span>
              </span>
              <span
                className="mt-1.5 flex flex-wrap items-center gap-x-2 text-base sm:text-xl lg:text-2xl font-semibold text-slate-300 min-h-[1.85rem] sm:min-h-[2.15rem]"
                aria-live="polite"
              >
                <span className="text-slate-400 font-medium">Specializing in</span>
                <span className="inline-flex items-center whitespace-nowrap font-mono font-bold">
                  <span
                    className={`text-transparent bg-clip-text bg-gradient-to-r ${THEME_CONFIGS[threadTheme].titleGradient}`}
                  >
                    {specText}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-block w-[3px] h-[1.1em] ml-1 rounded-xs ${THEME_CONFIGS[threadTheme].cursorClass} ${
                      specIsPaused ? 'animate-pulse' : ''
                    }`}
                  />
                </span>
              </span>
            </motion.h1>

            {/* Dynamic Typing Role */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="h-10 flex items-center gap-2 font-mono text-base sm:text-xl text-cyan-300 bg-slate-950/60 px-4 py-2 rounded-lg border border-cyan-500/30 mb-6 shadow-inner w-full max-w-xl"
            >
              <span className="text-emerald-400 font-bold">&gt;</span>
              <span className="text-slate-400">role:</span>
              <span className="font-semibold text-white tracking-wide">
                {displayText}
              </span>
              <span
                aria-hidden="true"
                className={`w-2.5 h-5 bg-cyan-400 inline-block ml-1 ${
                  roleIsPaused ? 'animate-pulse' : ''
                }`}
              />
            </motion.div>

            {/* Bio paragraph */}
            <motion.p
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="text-base text-slate-300 max-w-2xl mb-8 leading-relaxed"
            >
              Computer Science student building software in{' '}
              <strong className="text-cyan-300 font-semibold">Java</strong>,{' '}
              <strong className="text-emerald-300 font-semibold">Python</strong>, and{' '}
              <strong className="text-teal-300 font-semibold">PHP</strong>, and learning ethical hacking in public.
            </motion.p>

            {/* Core Stacks Pill Strip */}
            <motion.div
              variants={shouldReduceMotion ? undefined : pillContainerVariants}
              className="flex flex-wrap items-center gap-2 mb-8"
            >
              {['Java Concurrency', 'Python / Scapy', 'Secure PHP', 'TCP/IP Sockets', 'Linux Hardening'].map((tag) => (
                <motion.span 
                  key={tag}
                  variants={shouldReduceMotion ? undefined : pillItemVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -2, borderColor: 'rgba(0, 240, 255, 0.5)' }}
                  className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-700/60 text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  {tag}
                </motion.span>
              ))}
            </motion.div>

            {/* Quick Action CTA Buttons with Hover Animations */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex flex-wrap items-center gap-4 w-full sm:w-auto"
            >
              <motion.a
                href="#projects"
                id="hero-cta-projects"
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="group flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-cyan-400 text-slate-950 font-mono font-semibold text-sm hover:bg-cyan-300 hover:shadow-[0_0_25px_rgba(0,240,255,0.45)] transition-all cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                <span>Explore Projects</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.a>

              <motion.a
                href="#terminal"
                id="hero-cta-terminal"
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-cyan-300 font-mono text-sm hover:bg-slate-800 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)] transition-all cursor-pointer"
              >
                <TerminalIcon className="w-4 h-4 text-cyan-400" />
                <span>Launch CLI Terminal</span>
              </motion.a>

              <motion.button
                onClick={onOpenResume}
                id="hero-cta-resume"
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 font-mono text-sm hover:bg-slate-800 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-emerald-400" />
                <span>Download CV</span>
              </motion.button>
            </motion.div>

            {/* Interactive FX Engine & Palette Switcher */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="mt-8 pt-4 border-t border-slate-800/60 flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-mono"
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-400">Background:</span>
                <div className="inline-flex rounded-lg bg-slate-950/80 p-1 border border-slate-800">
                  <button
                    onClick={() => setBgEffect('dotgrid')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                      bgEffect === 'dotgrid'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    DotGrid (React Bits)
                  </button>
                  <button
                    onClick={() => setBgEffect('threads')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                      bgEffect === 'threads'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    WebThreads
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Theme:</span>
                <div className="inline-flex rounded-lg bg-slate-950/80 p-1 border border-slate-800">
                  {(['cyan', 'matrix', 'neon'] as ThreadTheme[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setThreadTheme(key)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer ${
                        threadTheme === key
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {THEME_CONFIGS[key].name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Profile Picture Container with Subtle Pulsing Glowing Border */}
          <motion.div 
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.94, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center items-center relative"
          >
            {/* Outer Glowing Rings & Subtle Zero-Gravity Levitation */}
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-72 h-72 sm:w-88 sm:h-88 flex items-center justify-center"
            >
              {/* Pulsing Glow Animation */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/20 via-emerald-500/15 to-transparent blur-xl animate-pulse" />
              <div className="absolute -inset-1.5 rounded-full border border-cyan-500/30 animate-[spin_25s_linear_infinite]" />
              <div className="absolute -inset-4 rounded-full border border-emerald-500/20 border-dashed animate-[spin_40s_linear_infinite_reverse]" />

              {/* Profile Card Container with Electric Border */}
              <ElectricBorder 
                color={THEME_CONFIGS[threadTheme].dotActive} 
                speed={1.1} 
                chaos={0.12} 
                borderRadius={16}
                className="transition-all duration-300"
              >
                <div 
                  id="profile-picture-container"
                  className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-2xl bg-[#0F172A] border border-cyan-400/40 shadow-[0_0_35px_rgba(0,240,255,0.25)] overflow-hidden flex flex-col items-center justify-between p-6 transition-all duration-300 hover:border-cyan-300"
                >
                  {/* Tech scanline decoration */}
                  <div className="absolute inset-0 pointer-events-none cyber-dots opacity-40" />
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />

                  {/* Top status bar inside container */}
                  <div className="w-full flex items-center justify-between text-[11px] font-mono text-cyan-400/80 z-10 border-b border-cyan-500/20 pb-2">
                    <span className="flex items-center gap-1">
                      <Binary className="w-3 h-3 text-emerald-400" />
                      SEC_AGENT_ID: #4092
                    </span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-ping" />
                      LIVE
                    </span>
                  </div>

                  {/* Central Profile Photo */}
                  <div className="relative my-auto flex flex-col items-center justify-center">
                    <div 
                      onClick={isAdmin ? openUploadModal : undefined}
                      className={`group/avatar relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(0,240,255,0.25)] overflow-hidden ${
                        isAdmin ? 'cursor-pointer' : ''
                      }`}
                      title={isAdmin ? 'Admin: Click to upload or change profile photo' : DEVELOPER_INFO.name}
                    >
                      <img 
                        src={avatarUrl} 
                        alt={DEVELOPER_INFO.name} 
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-[center_20%]'} transition-transform duration-300 group-hover/avatar:scale-105`}
                      />
                      {isAdmin && (
                        <div className="absolute inset-0 bg-cyan-950/75 opacity-0 group-hover/avatar:opacity-100 flex flex-col items-center justify-center text-cyan-300 transition-opacity gap-1 font-mono text-[10px]">
                          <Camera className="w-5 h-5 text-cyan-400" />
                          <span>UPLOAD PHOTO</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 text-center">
                      <h3 className="text-white font-mono font-bold text-sm tracking-wider flex items-center justify-center gap-1.5">
                        <span>{DEVELOPER_INFO.name}</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 inline" />
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        CS Student · Aspiring Ethical Hacker
                      </p>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={openUploadModal}
                          className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono transition-colors cursor-pointer"
                        >
                          <Camera className="w-3 h-3 text-cyan-400" />
                          <span>Upload / Change Photo</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Bottom telemetry indicators */}
                  <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 z-10 text-center font-mono text-[10px]">
                    <div className="bg-slate-900/80 py-1 rounded border border-slate-800">
                      <span className="text-slate-400 block">ENCR</span>
                      <span className="text-emerald-400 font-bold">AES-256</span>
                    </div>
                    <div className="bg-slate-900/80 py-1 rounded border border-slate-800">
                      <span className="text-slate-400 block">NET</span>
                      <span className="text-cyan-400 font-bold">1 Gbps</span>
                    </div>
                    <div className="bg-slate-900/80 py-1 rounded border border-slate-800">
                      <span className="text-slate-400 block">DEF</span>
                      <span className="text-teal-400 font-bold">0-DROP</span>
                    </div>
                  </div>
                </div>
              </ElectricBorder>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
