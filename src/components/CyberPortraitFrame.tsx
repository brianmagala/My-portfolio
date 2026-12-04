import React, { useEffect, useId, useRef, useState } from 'react';
import {
  BrainCircuit,
  Camera,
  Code2,
  Lock,
  Settings,
  Share2,
  Shield,
} from 'lucide-react';
import { PortraitStudioSettings, SiteThemeSettings } from '../types';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useSiteConfig } from '../context/SiteConfigContext';

interface CyberPortraitFrameProps {
  portraitOverride?: PortraitStudioSettings;
  themeOverride?: SiteThemeSettings;
  avatarOverride?: string;
  compactSizePx?: number;
  isAdminEditable?: boolean;
  onAdminClick?: () => void;
  className?: string;
}

interface CyberDrop {
  x: number;
  y: number;
  speed: number;
  char: string;
  alpha: number;
}

interface CyberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  useSecondary: boolean;
}

const MATRIX_GLYPHS = '01ABCDEF0123456789#$%*@+=<>[]{}';

const PERIMETER_ICONS = [
  { id: 'security', label: 'Cybersecurity', angleDeg: -50 },
  { id: 'code', label: 'Programming', angleDeg: 18 },
  { id: 'ai', label: 'AI & Intelligence', angleDeg: 90 },
  { id: 'network', label: 'Networking', angleDeg: 162 },
  { id: 'systems', label: 'Systems Engineering', angleDeg: -130 },
] as const;

export const CyberPortraitFrame: React.FC<CyberPortraitFrameProps> = ({
  portraitOverride,
  themeOverride,
  avatarOverride,
  compactSizePx,
  isAdminEditable = false,
  onAdminClick,
  className = '',
}) => {
  const { portraitConfig: ctxPortrait, themeConfig: ctxTheme } = useSiteConfig();
  const { avatarUrl: ctxAvatar, isFullFit } = useProfilePicture();

  const cfg = portraitOverride ?? ctxPortrait;
  const theme = themeOverride ?? ctxTheme;
  const effectiveAvatar = avatarOverride ?? ctxAvatar;

  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const isAnimated = cfg.animationEnabled && !prefersReducedMotion;

  // Canvas animated cyber backdrop inside circular core (Matrix rain + digital particles)
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isInView = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let drops: CyberDrop[] = [];
    let particles: CyberParticle[] = [];

    const seedActors = (w: number, h: number) => {
      const colStep = 15;
      const cols = Math.max(8, Math.floor(w / colStep));
      drops = Array.from({ length: cols * 2 }, (_, idx) => ({
        x: (idx % cols) * colStep + 4,
        y: Math.random() * h,
        speed: 0.45 + Math.random() * 1.15,
        char: MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)],
        alpha: 0.16 + Math.random() * 0.48,
      }));

      const pCount = Math.max(14, Math.min(34, Math.round(w / 10)));
      particles = Array.from({ length: pCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.36,
        vy: -0.18 - Math.random() * 0.45,
        r: 0.9 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.55,
        useSecondary: Math.random() > 0.62,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedActors(width, height);
    };

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onVisChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisChange);

    let lastTime = performance.now();

    const renderFrame = (now: number, staticOnly: boolean) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      if (width <= 0 || height <= 0) {
        if (!staticOnly) rafId = window.requestAnimationFrame((t) => renderFrame(t, false));
        return;
      }

      // Base clear with deep backdrop color
      ctx.fillStyle = cfg.bgColor;
      ctx.fillRect(0, 0, width, height);

      const bgAlphaFactor = cfg.bgAnimationIntensity / 100;
      const particleFactor = cfg.particleSpeed / 100;

      // Localized subtle Matrix rain behind subject
      if (bgAlphaFactor > 0.02) {
        ctx.font = '600 10px "Fira Code", monospace';
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (!staticOnly) {
            d.y += d.speed * (24 + bgAlphaFactor * 52) * dt;
            if (Math.random() < 0.08) {
              d.char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
            }
            if (d.y > height + 12) {
              d.y = -10;
              d.char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
            }
          }
          ctx.globalAlpha = d.alpha * (0.28 + bgAlphaFactor * 0.55);
          ctx.fillStyle = i % 5 === 0 ? cfg.secondaryAccentColor : cfg.primaryNeonColor;
          ctx.fillText(d.char, d.x, d.y);
        }
      }

      // Subtle glowing particles
      if (particleFactor > 0.02 || staticOnly) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!staticOnly) {
            const speedMul = 0.25 + particleFactor * 1.65;
            p.x += p.vx * speedMul * 32 * dt;
            p.y += p.vy * speedMul * 32 * dt;
            if (p.y < -6) p.y = height + 6;
            if (p.x < -6) p.x = width + 6;
            if (p.x > width + 6) p.x = -6;
          }
          ctx.globalAlpha = p.alpha * (0.4 + (cfg.glowIntensity / 100) * 0.5);
          ctx.fillStyle = p.useSecondary ? cfg.secondaryAccentColor : cfg.primaryNeonColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (!staticOnly && isAnimated && isInView && isTabVisible) {
        rafId = window.requestAnimationFrame((t) => renderFrame(t, false));
      } else if (!staticOnly && isAnimated) {
        rafId = window.requestAnimationFrame((t) => renderFrame(t, false));
      }
    };

    if (isAnimated) {
      rafId = window.requestAnimationFrame((t) => renderFrame(t, false));
    } else {
      renderFrame(performance.now(), true);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [
    cfg.bgAnimationIntensity,
    cfg.bgColor,
    cfg.glowIntensity,
    cfg.particleSpeed,
    cfg.primaryNeonColor,
    cfg.secondaryAccentColor,
    isAnimated,
  ]);

  // Speed & directional math for concentric orbital rings
  const speedRatio = Math.max(0.15, cfg.ringSpeed / 100);
  const outerDir = cfg.ringDirection === 'clockwise' ? 1 : -1;
  const d1 = `${(26 / speedRatio).toFixed(2)}s`;
  const d2 = `${(20 / speedRatio).toFixed(2)}s`;
  const d3 = `${(15 / speedRatio).toFixed(2)}s`;
  const d4 = `${(32 / speedRatio).toFixed(2)}s`;
  const dOrbit = `${(11 / Math.max(0.2, cfg.particleSpeed / 100)).toFixed(2)}s`;

  const sizeClass = compactSizePx
    ? ''
    : cfg.portraitSize === 'compact'
    ? 'w-[240px] h-[240px] sm:w-[275px] sm:h-[275px] lg:w-[315px] lg:h-[315px]'
    : cfg.portraitSize === 'large'
    ? 'w-[285px] h-[285px] sm:w-[335px] sm:h-[335px] lg:w-[410px] lg:h-[410px] xl:w-[440px] xl:h-[440px]'
    : 'w-[264px] h-[264px] sm:w-[310px] sm:h-[310px] lg:w-[372px] lg:h-[372px] xl:w-[404px] xl:h-[404px]';

  const glowAlpha = (cfg.glowIntensity / 100) * 0.55;
  const rimAlpha = (cfg.rimLightIntensity / 100) * 0.8;
  const strokeBase = Math.max(1, cfg.ringThickness);
  const alignClass =
    cfg.portraitPosition === 'left'
      ? 'lg:mr-auto lg:ml-2'
      : cfg.portraitPosition === 'right'
      ? 'lg:ml-auto lg:mr-2'
      : 'mx-auto';

  // Transform applied to the real portrait photo
  const imageScale = (cfg.portraitZoom / 100) * (cfg.subjectScale / 100);
  const imageTransform = `translate(${cfg.portraitOffsetX}%, ${cfg.portraitOffsetY}%) scale(${imageScale.toFixed(3)})`;
  const rimDropShadow =
    cfg.rimLightIntensity > 5
      ? `drop-shadow(0 0 ${Math.round(6 + (cfg.rimLightIntensity / 100) * 14)}px ${cfg.primaryNeonColor}${Math.round(rimAlpha * 165)
          .toString(16)
          .padStart(2, '0')}) drop-shadow(0 10px 18px rgba(0,0,0,0.85))`
      : 'drop-shadow(0 10px 18px rgba(0,0,0,0.85))';

  const renderPerimeterIcon = (id: (typeof PERIMETER_ICONS)[number]['id']) => {
    switch (id) {
      case 'security':
        return (
          <span className="relative flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <Lock className="w-2 h-2 absolute bottom-0.5" />
          </span>
        );
      case 'code':
        return <Code2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
      case 'systems':
        return <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
      case 'ai':
        return <BrainCircuit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
      case 'network':
        return <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    }
  };

  return (
    <div
      ref={containerRef}
      style={
        compactSizePx
          ? { width: `${compactSizePx}px`, height: `${compactSizePx}px` }
          : undefined
      }
      className={`relative select-none flex items-center justify-center ${sizeClass} ${alignClass} ${className}`}
    >
      {/* Layer 1: Outer Atmospheric Backlight Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full pointer-events-none transition-all duration-300"
        style={{
          background: `radial-gradient(circle, ${cfg.primaryNeonColor}${Math.round(glowAlpha * 150)
            .toString(16)
            .padStart(2, '0')} 0%, ${cfg.secondaryAccentColor}${Math.round(glowAlpha * 80)
            .toString(16)
            .padStart(2, '0')} 44%, transparent 72%)`,
          filter: 'blur(26px)',
        }}
      />

      {/* Layer 2: Animated Concentric Ring System (SVG) */}
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        <defs>
          <filter id={`glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={`arc-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={cfg.primaryNeonColor} stopOpacity="1" />
            <stop offset="60%" stopColor={cfg.secondaryAccentColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={cfg.primaryNeonColor} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Outermost Ring 1: Slow Technical Markings & Dashed Orbit (Primary Direction) */}
        <g
          className={isAnimated ? 'portrait-orbit-spin' : ''}
          style={
            isAnimated
              ? ({
                  transformOrigin: '200px 200px',
                  animationDuration: d1,
                  animationDirection: outerDir === 1 ? 'normal' : 'reverse',
                } as React.CSSProperties)
              : undefined
          }
        >
          <circle
            cx="200"
            cy="200"
            r="186"
            fill="none"
            stroke={cfg.primaryNeonColor}
            strokeWidth={Math.max(1, strokeBase * 0.7)}
            strokeOpacity="0.34"
            strokeDasharray="6 10 2 10"
          />
          {/* Fine technical HUD ticks */}
          {Array.from({ length: 24 }).map((_, idx) => {
            const angle = (idx * 15 * Math.PI) / 180;
            const r1 = 183;
            const r2 = idx % 3 === 0 ? 191 : 187;
            return (
              <line
                key={`tick-${idx}`}
                x1={200 + Math.cos(angle) * r1}
                y1={200 + Math.sin(angle) * r1}
                x2={200 + Math.cos(angle) * r2}
                y2={200 + Math.sin(angle) * r2}
                stroke={idx % 6 === 0 ? cfg.secondaryAccentColor : cfg.primaryNeonColor}
                strokeWidth={idx % 3 === 0 ? 1.5 : 0.9}
                strokeOpacity={idx % 3 === 0 ? 0.72 : 0.38}
              />
            );
          })}
        </g>

        {/* Ring 2: Counter-Rotating Illuminated Energy Arcs (Opposing Direction) */}
        {cfg.ringCount >= 2 && (
          <g
            filter={`url(#glow-${uid})`}
            className={isAnimated ? 'portrait-orbit-spin' : ''}
            style={
              isAnimated
                ? ({
                    transformOrigin: '200px 200px',
                    animationDuration: d2,
                    animationDirection: outerDir === 1 ? 'reverse' : 'normal',
                  } as React.CSSProperties)
                : undefined
            }
          >
            <circle
              cx="200"
              cy="200"
              r="175"
              fill="none"
              stroke={cfg.primaryNeonColor}
              strokeWidth={strokeBase * 0.65}
              strokeOpacity="0.22"
            />
            <circle
              cx="200"
              cy="200"
              r="175"
              fill="none"
              stroke={`url(#arc-${uid})`}
              strokeWidth={strokeBase * 1.25}
              strokeDasharray="115 245 75 245"
              strokeLinecap="round"
            />
            {/* Glowing traveling nodes on Ring 2 */}
            <circle cx="200" cy="25" r={2.5 + strokeBase * 0.3} fill={cfg.primaryNeonColor} />
            <circle cx="200" cy="375" r={2.2 + strokeBase * 0.25} fill={cfg.secondaryAccentColor} />
          </g>
        )}

        {/* Ring 3: Continuous Precision Calibration Ring + Light Pulse */}
        {cfg.ringCount >= 3 && (
          <g
            className={isAnimated ? 'portrait-orbit-spin' : ''}
            style={
              isAnimated
                ? ({
                    transformOrigin: '200px 200px',
                    animationDuration: d3,
                    animationDirection: outerDir === 1 ? 'normal' : 'reverse',
                  } as React.CSSProperties)
                : undefined
            }
          >
            <circle
              cx="200"
              cy="200"
              r="164"
              fill="none"
              stroke={cfg.secondaryAccentColor}
              strokeWidth={Math.max(1, strokeBase * 0.6)}
              strokeOpacity="0.45"
              strokeDasharray="36 18 10 18 72 28"
            />
            {/* Light pulse traveling segment */}
            <circle
              cx="200"
              cy="200"
              r="164"
              fill="none"
              stroke={cfg.primaryNeonColor}
              strokeWidth={strokeBase * 1.4}
              strokeOpacity="0.9"
              strokeDasharray="24 999"
              strokeLinecap="round"
              filter={`url(#glow-${uid})`}
            />
          </g>
        )}

        {/* Ring 4: Inner Bezel Technical Frame */}
        {cfg.ringCount >= 4 && (
          <g
            className={isAnimated ? 'portrait-orbit-spin' : ''}
            style={
              isAnimated
                ? ({
                    transformOrigin: '200px 200px',
                    animationDuration: d4,
                    animationDirection: outerDir === 1 ? 'reverse' : 'normal',
                  } as React.CSSProperties)
                : undefined
            }
          >
            <circle
              cx="200"
              cy="200"
              r="154"
              fill="none"
              stroke={cfg.primaryNeonColor}
              strokeWidth={Math.max(1, strokeBase * 0.8)}
              strokeOpacity="0.6"
              strokeDasharray="180 28 8 28"
            />
          </g>
        )}

        {/* Ring 5: Outer Guide Hairline + Micro Orbiters */}
        {cfg.ringCount >= 5 && (
          <g
            className={isAnimated ? 'portrait-orbit-spin' : ''}
            style={
              isAnimated
                ? ({
                    transformOrigin: '200px 200px',
                    animationDuration: dOrbit,
                    animationDirection: outerDir === 1 ? 'normal' : 'reverse',
                  } as React.CSSProperties)
                : undefined
            }
          >
            <circle
              cx="200"
              cy="200"
              r="194"
              fill="none"
              stroke={cfg.secondaryAccentColor}
              strokeWidth={0.85}
              strokeOpacity="0.28"
              strokeDasharray="3 9"
            />
            <circle cx="394" cy="200" r="3" fill={cfg.secondaryAccentColor} filter={`url(#glow-${uid})`} />
            <circle cx="6" cy="200" r="2.5" fill={cfg.primaryNeonColor} />
          </g>
        )}
      </svg>

      {/* Layer 3–6: Inner Circular Core (Cyber Backdrop + Isolated Subject + Holo Shimmer) */}
      <div
        id="profile-picture-container"
        onClick={isAdminEditable ? onAdminClick : undefined}
        title={isAdminEditable ? 'Click to open Portrait Studio' : 'Brian Semakula Magala'}
        style={{
          backgroundColor: cfg.bgColor,
          borderColor: cfg.primaryNeonColor,
          borderWidth: `${Math.max(1.5, Math.min(4, cfg.ringThickness * 0.9))}px`,
          boxShadow: `0 0 ${Math.round(12 + (cfg.glowIntensity / 100) * 24)}px ${cfg.primaryNeonColor}44, inset 0 0 ${Math.round(16 + (cfg.rimLightIntensity / 100) * 28)}px ${cfg.primaryNeonColor}33`,
        }}
        className={`group relative w-[73%] h-[73%] rounded-full border overflow-hidden flex items-center justify-center z-10 ${
          isAdminEditable ? 'cursor-pointer' : ''
        }`}
      >
        {/* Canvas Animated Cyber Backdrop (Matrix rain + digital particles) */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />

        {/* Subtle Hexagonal & Symmetrical Circuit Overlay inside Core */}
        <svg
          viewBox="0 0 260 260"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
          style={{ opacity: 0.28 + (cfg.bgAnimationIntensity / 100) * 0.34 }}
        >
          <defs>
            <pattern
              id={`hex-${uid}`}
              width="28"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <polygon
                points="14,1 26,7 26,17 14,23 2,17 2,7"
                fill="none"
                stroke={cfg.primaryNeonColor}
                strokeWidth="0.65"
                strokeOpacity="0.45"
              />
            </pattern>
          </defs>
          <rect width="260" height="260" fill={`url(#hex-${uid})`} opacity="0.45" />

          {/* Symmetrical left/right circuit traces behind shoulders */}
          <g fill="none" strokeWidth="1.1">
            <path
              d="M 0,130 L 38,130 L 58,110 L 82,110"
              stroke={cfg.primaryNeonColor}
              strokeOpacity="0.68"
            />
            <path
              d="M 260,130 L 222,130 L 202,110 L 178,110"
              stroke={cfg.primaryNeonColor}
              strokeOpacity="0.68"
            />
            <path
              d="M 0,162 L 48,162 L 66,182 L 92,182"
              stroke={cfg.secondaryAccentColor}
              strokeOpacity="0.55"
            />
            <path
              d="M 260,162 L 212,162 L 194,182 L 168,182"
              stroke={cfg.secondaryAccentColor}
              strokeOpacity="0.55"
            />
            <circle cx="82" cy="110" r="2.6" fill={cfg.primaryNeonColor} />
            <circle cx="178" cy="110" r="2.6" fill={cfg.primaryNeonColor} />
            <circle cx="92" cy="182" r="2.4" fill={cfg.secondaryAccentColor} />
            <circle cx="168" cy="182" r="2.4" fill={cfg.secondaryAccentColor} />
          </g>

          {/* Faint HUD reticle ticks */}
          <circle
            cx="130"
            cy="130"
            r="116"
            fill="none"
            stroke={cfg.secondaryAccentColor}
            strokeWidth="0.8"
            strokeDasharray="4 10"
            strokeOpacity="0.4"
          />
        </svg>

        {/* Soft Radial Illumination Behind Head & Shoulders */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{
            background: `radial-gradient(circle at 50% 44%, ${cfg.primaryNeonColor}${Math.round(
              (0.14 + (cfg.rimLightIntensity / 100) * 0.28) * 255
            )
              .toString(16)
              .padStart(2, '0')} 0%, ${cfg.secondaryAccentColor}18 42%, transparent 74%)`,
          }}
        />

        {/* Real Portrait Photograph (with natural integration, rim shadow & transform) */}
        <div className="relative w-full h-full flex items-center justify-center z-[3] overflow-hidden rounded-full">
          <img
            src={effectiveAvatar}
            alt="Brian Semakula Magala, Computer Science student and cybersecurity enthusiast"
            referrerPolicy="no-referrer"
            style={{
              transform: imageTransform,
              transformOrigin: 'center center',
              filter: rimDropShadow,
            }}
            className={`w-full h-full ${
              isFullFit && !cfg.cutoutEnabled ? 'object-contain' : 'object-cover'
            } transition-transform duration-300 select-none`}
          />
        </div>

        {/* Subtle Inner Edge Rim Light + Shoulder Shadow Blending */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full pointer-events-none z-[4]"
          style={{
            background: `radial-gradient(circle at 50% 45%, transparent 56%, ${cfg.bgColor}99 90%, ${cfg.bgColor}E6 100%)`,
            boxShadow: `inset 0 0 ${Math.round(10 + (cfg.rimLightIntensity / 100) * 18)}px ${cfg.primaryNeonColor}${Math.round(
              (cfg.rimLightIntensity / 100) * 115
            )
              .toString(16)
              .padStart(2, '0')}`,
          }}
        />

        {/* Holographic Prismatic Film & Sweeping Shimmer (Honors Admin Theme FX) */}
        {theme.profileHoloShimmer && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none profile-holo-prism z-[5]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none overflow-hidden z-[5]"
            >
              <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
            </div>
          </>
        )}

        {/* Admin Hover Overlay */}
        {isAdminEditable && (
          <div className="absolute inset-0 z-20 bg-[#080E19]/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[#A3E635] transition-opacity gap-2 font-mono text-xs text-center px-4">
            <Camera className="w-6 h-6" />
            <span>Open Portrait Studio</span>
          </div>
        )}
      </div>

      {/* Layer 7: Illuminated Cybersecurity Icons Around Outer Perimeter (never overlapping face) */}
      {cfg.iconsVisible && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
        >
          {PERIMETER_ICONS.map((item, idx) => {
            const rad = ((item.angleDeg - 90) * Math.PI) / 180;
            const radiusPct = 47.2;
            const leftPct = 50 + Math.cos(rad) * radiusPct;
            const topPct = 50 + Math.sin(rad) * radiusPct;
            const isAlt = idx % 2 === 1;
            const iconColor = isAlt ? cfg.secondaryAccentColor : cfg.primaryNeonColor;
            const animateIcons = cfg.iconAnimationEnabled && isAnimated;

            return (
              <div
                key={item.id}
                title={item.label}
                style={{
                  left: `${leftPct.toFixed(2)}%`,
                  top: `${topPct.toFixed(2)}%`,
                  borderColor: `${iconColor}99`,
                  color: iconColor,
                  backgroundColor: `${cfg.bgColor}EE`,
                  boxShadow: `0 0 12px ${iconColor}44, inset 0 0 8px ${iconColor}22`,
                  animationDelay: `${idx * 0.45}s`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-full border flex items-center justify-center backdrop-blur-sm ${
                  animateIcons ? 'portrait-icon-pulse' : ''
                }`}
              >
                {renderPerimeterIcon(item.id)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
