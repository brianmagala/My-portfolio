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
import {
  PortraitFrameShape,
  PortraitStudioSettings,
  SiteThemeSettings,
} from '../types';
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

export const PortraitAvatarThumb: React.FC<{
  shapeOverride?: PortraitFrameShape;
  sizeClass?: string;
  onClick?: () => void;
  title?: string;
  showAdminHint?: boolean;
}> = ({
  shapeOverride,
  sizeClass = 'w-10 h-10',
  onClick,
  title = 'Brian Semakula Magala',
  showAdminHint = false,
}) => {
  const { portraitConfig, themeConfig } = useSiteConfig();
  const { avatarUrl, isFullFit } = useProfilePicture();

  const shape = shapeOverride ?? portraitConfig.frameShape;
  const radiusClass =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'arch'
      ? 'rounded-t-full rounded-b-lg'
      : 'rounded-xl';

  const borderGradient = `linear-gradient(135deg, ${portraitConfig.primaryNeonColor}, ${portraitConfig.secondaryAccentColor})`;

  return (
    <div
      onClick={onClick}
      title={title}
      style={{ background: borderGradient }}
      className={`group relative ${sizeClass} ${radiusClass} p-[1.5px] shrink-0 shadow-md transition-transform duration-300 ${
        onClick ? 'cursor-pointer hover:scale-[1.03]' : ''
      }`}
    >
      <div
        className={`relative w-full h-full ${radiusClass} overflow-hidden bg-[#0D1728]`}
      >
        <img
          src={avatarUrl}
          alt="Brian Semakula Magala"
          referrerPolicy="no-referrer"
          className={`w-full h-full ${
            isFullFit ? 'object-contain' : 'object-cover object-[50%_18%]'
          }`}
        />
        {themeConfig.profileHoloShimmer && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none profile-holo-prism opacity-45"
          />
        )}
        {showAdminHint && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Camera className="w-3.5 h-3.5 text-[#A3E635]" />
          </div>
        )}
      </div>
    </div>
  );
};

export const CyberPortraitFrame: React.FC<CyberPortraitFrameProps> = ({
  portraitOverride,
  themeOverride,
  avatarOverride,
  compactSizePx,
  isAdminEditable = false,
  onAdminClick,
  className = '',
}) => {
  const { portraitConfig: ctxPortrait, themeConfig: ctxTheme } =
    useSiteConfig();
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
  const shape = cfg.frameShape || 'card';

  const glowRatio = cfg.glowIntensity / 100;
  const glowHexAlpha = Math.round(glowRatio * 115)
    .toString(16)
    .padStart(2, '0');
  const secondaryGlowHexAlpha = Math.round(glowRatio * 75)
    .toString(16)
    .padStart(2, '0');

  const imageScale = (cfg.portraitZoom / 100) * (cfg.subjectScale / 100);
  const imageTransform = `translate(${cfg.portraitOffsetX}%, ${cfg.portraitOffsetY}%) scale(${imageScale.toFixed(3)})`;
  const borderWidthPx = Math.max(1.5, Math.min(4, cfg.ringThickness * 0.9));

  const alignClass =
    cfg.portraitPosition === 'left'
      ? 'lg:mr-auto lg:ml-2'
      : cfg.portraitPosition === 'right'
      ? 'lg:ml-auto lg:mr-2'
      : 'mx-auto';

  // Canvas animation runs ONLY when Circle mode explicitly enables Matrix rain or particles in Advanced
  const needsLegacyCanvas =
    shape === 'circle' &&
    (cfg.bgAnimationIntensity > 0 || (cfg.cutoutEnabled && cfg.particleSpeed > 0));

  useEffect(() => {
    if (!needsLegacyCanvas) return;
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
      const colStep = 16;
      const cols = Math.max(8, Math.floor(w / colStep));
      drops = Array.from({ length: cols * 2 }, (_, idx) => ({
        x: (idx % cols) * colStep + 4,
        y: Math.random() * h,
        speed: 0.45 + Math.random() * 1.15,
        char: MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)],
        alpha: 0.16 + Math.random() * 0.45,
      }));

      const pCount = Math.max(12, Math.min(28, Math.round(w / 12)));
      particles = Array.from({ length: pCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.34,
        vy: -0.16 - Math.random() * 0.42,
        r: 0.9 + Math.random() * 1.5,
        alpha: 0.25 + Math.random() * 0.5,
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

      if (width > 0 && height > 0) {
        ctx.fillStyle = cfg.bgColor;
        ctx.fillRect(0, 0, width, height);

        const bgAlphaFactor = cfg.bgAnimationIntensity / 100;
        const particleFactor = cfg.particleSpeed / 100;

        if (bgAlphaFactor > 0.02) {
          ctx.font = '600 10px "Fira Code", monospace';
          for (let i = 0; i < drops.length; i++) {
            const d = drops[i];
            if (!staticOnly) {
              d.y += d.speed * (24 + bgAlphaFactor * 48) * dt;
              if (Math.random() < 0.08) {
                d.char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
              }
              if (d.y > height + 12) d.y = -10;
            }
            ctx.globalAlpha = d.alpha * (0.28 + bgAlphaFactor * 0.5);
            ctx.fillStyle = i % 5 === 0 ? cfg.secondaryAccentColor : cfg.primaryNeonColor;
            ctx.fillText(d.char, d.x, d.y);
          }
        }

        if (particleFactor > 0.02 || staticOnly) {
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (!staticOnly) {
              const speedMul = 0.25 + particleFactor * 1.4;
              p.x += p.vx * speedMul * 30 * dt;
              p.y += p.vy * speedMul * 30 * dt;
              if (p.y < -6) p.y = height + 6;
              if (p.x < -6) p.x = width + 6;
              if (p.x > width + 6) p.x = -6;
            }
            ctx.globalAlpha = p.alpha * (0.4 + glowRatio * 0.5);
            ctx.fillStyle = p.useSecondary ? cfg.secondaryAccentColor : cfg.primaryNeonColor;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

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
    cfg.particleSpeed,
    cfg.primaryNeonColor,
    cfg.secondaryAccentColor,
    glowRatio,
    isAnimated,
    needsLegacyCanvas,
  ]);

  // ============================================================================
  // OPTION B (DEFAULT): PREMIUM 4:5 PORTRAIT CARD
  // ============================================================================
  if (shape === 'card') {
    const cardWidthClass = compactSizePx
      ? ''
      : cfg.portraitSize === 'compact'
      ? 'w-[248px] sm:w-[276px] lg:w-[300px]'
      : cfg.portraitSize === 'large'
      ? 'w-[288px] sm:w-[330px] lg:w-[390px] xl:w-[420px]'
      : 'w-[268px] sm:w-[308px] lg:w-[356px] xl:w-[388px]';

    const compactW = compactSizePx ? Math.round(compactSizePx * 0.84) : undefined;

    return (
      <div
        ref={containerRef}
        style={compactW ? { width: `${compactW}px` } : undefined}
        className={`relative select-none ${cardWidthClass} ${alignClass} ${className}`}
      >
        {/* Calm ambient backlight glow */}
        {cfg.glowIntensity > 0 && (
          <div
            aria-hidden="true"
            className={`absolute -inset-4 rounded-3xl pointer-events-none blur-2xl ${
              isAnimated ? 'portrait-calm-glow' : ''
            }`}
            style={{
              background: `radial-gradient(circle at 50% 45%, ${cfg.primaryNeonColor}${glowHexAlpha} 0%, ${cfg.secondaryAccentColor}${secondaryGlowHexAlpha} 50%, transparent 78%)`,
            }}
          />
        )}

        {/* Top-left & Top-right Editorial Corner Brackets */}
        <div
          aria-hidden="true"
          style={{ borderColor: cfg.primaryNeonColor }}
          className="absolute -top-2.5 -left-2.5 w-6 h-6 border-t-2 border-l-2 rounded-tl-sm pointer-events-none z-20 opacity-85"
        />
        <div
          aria-hidden="true"
          style={{ borderColor: cfg.secondaryAccentColor }}
          className="absolute -top-2.5 -right-2.5 w-6 h-6 border-t-2 border-r-2 rounded-tr-sm pointer-events-none z-20 opacity-85"
        />

        {/* 4:5 Gradient-Bordered Card */}
        <div
          id="profile-picture-container"
          onClick={isAdminEditable ? onAdminClick : undefined}
          title={isAdminEditable ? 'Click to open Portrait Studio' : 'Brian Semakula Magala'}
          style={{
            padding: `${borderWidthPx}px`,
            background: `linear-gradient(145deg, ${cfg.primaryNeonColor}, ${cfg.secondaryAccentColor})`,
            boxShadow: `0 22px 48px -18px rgba(0, 0, 0, 0.85), 0 0 ${Math.round(
              14 + glowRatio * 24
            )}px ${cfg.primaryNeonColor}${glowHexAlpha}`,
          }}
          className={`group relative w-full aspect-[4/5] rounded-2xl transition-all duration-500 ${
            isAnimated ? 'hover:-translate-y-1' : ''
          } ${isAdminEditable ? 'cursor-pointer' : ''}`}
        >
          <div
            style={{ backgroundColor: cfg.bgColor }}
            className="relative w-full h-full rounded-[14px] overflow-hidden"
          >
            {/* Face-focused Portrait Photograph */}
            <img
              src={effectiveAvatar}
              alt="Brian Semakula Magala, Computer Science student and cybersecurity enthusiast"
              referrerPolicy="no-referrer"
              style={{
                transform: imageTransform,
                transformOrigin: 'center 22%',
              }}
              className={`w-full h-full ${
                isFullFit && !cfg.cutoutEnabled
                  ? 'object-contain'
                  : 'object-cover object-[50%_16%]'
              } transition-transform duration-700 ${
                isAnimated ? 'group-hover:scale-[1.02]' : ''
              } select-none`}
            />

            {/* Subtle Bottom Dark Gradient Overlay for Nameplate Legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050B14]/92 via-[#050B14]/20 to-transparent"
            />

            {/* Optional Holo Shimmer */}
            {theme.profileHoloShimmer && (
              <>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none profile-holo-prism z-[3]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none overflow-hidden z-[3]"
                >
                  <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
                </div>
              </>
            )}

            {/* Glass Name Plate */}
            {(!compactSizePx || compactSizePx >= 155) && (
              <div
                className={`absolute z-10 rounded-xl bg-[#07101C]/82 backdrop-blur-md border border-slate-500/30 shadow-lg ${
                  compactSizePx
                    ? 'inset-x-2 bottom-2 px-2.5 py-1.5'
                    : 'inset-x-3 bottom-3 px-3.5 py-2.5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: cfg.secondaryAccentColor,
                      boxShadow: `0 0 8px ${cfg.secondaryAccentColor}`,
                    }}
                  />
                  <span
                    className={`${
                      compactSizePx ? 'text-[11px]' : 'text-xs sm:text-sm'
                    } font-bold text-white tracking-tight truncate`}
                  >
                    Brian Semakula Magala
                  </span>
                </div>
                <div
                  className={`mt-0.5 ${
                    compactSizePx ? 'text-[8px]' : 'text-[10px]'
                  } font-mono uppercase tracking-[0.14em] truncate`}
                  style={{ color: cfg.primaryNeonColor }}
                >
                  CS Student · Security Learner
                </div>
              </div>
            )}

            {/* Admin Hover Overlay */}
            {isAdminEditable && (
              <div className="absolute inset-0 z-20 bg-[#080E19]/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[#A3E635] transition-opacity gap-2 font-mono text-xs text-center px-4">
                <Camera className="w-6 h-6" />
                <span>Open Portrait Studio</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // OPTION C: ARCH + STAT STRIP
  // ============================================================================
  if (shape === 'arch') {
    const archWidthClass = compactSizePx
      ? ''
      : cfg.portraitSize === 'compact'
      ? 'w-[244px] sm:w-[272px] lg:w-[296px]'
      : cfg.portraitSize === 'large'
      ? 'w-[284px] sm:w-[325px] lg:w-[385px] xl:w-[415px]'
      : 'w-[264px] sm:w-[302px] lg:w-[350px] xl:w-[382px]';

    const compactW = compactSizePx ? Math.round(compactSizePx * 0.84) : undefined;

    return (
      <div
        ref={containerRef}
        style={compactW ? { width: `${compactW}px` } : undefined}
        className={`relative select-none pb-3 ${archWidthClass} ${alignClass} ${className}`}
      >
        {/* Calm Ambient Arch Glow */}
        {cfg.glowIntensity > 0 && (
          <div
            aria-hidden="true"
            className={`absolute -inset-4 rounded-t-full rounded-b-3xl pointer-events-none blur-2xl ${
              isAnimated ? 'portrait-calm-glow' : ''
            }`}
            style={{
              background: `radial-gradient(circle at 50% 44%, ${cfg.primaryNeonColor}${glowHexAlpha} 0%, ${cfg.secondaryAccentColor}${secondaryGlowHexAlpha} 52%, transparent 78%)`,
            }}
          />
        )}

        {/* Arch Gradient Border Frame */}
        <div
          id="profile-picture-container"
          onClick={isAdminEditable ? onAdminClick : undefined}
          title={isAdminEditable ? 'Click to open Portrait Studio' : 'Brian Semakula Magala'}
          style={{
            padding: `${borderWidthPx}px`,
            background: `linear-gradient(155deg, ${cfg.primaryNeonColor}, ${cfg.secondaryAccentColor})`,
            boxShadow: `0 22px 48px -18px rgba(0, 0, 0, 0.85), 0 0 ${Math.round(
              14 + glowRatio * 24
            )}px ${cfg.primaryNeonColor}${glowHexAlpha}`,
          }}
          className={`group relative w-full aspect-[4/5] rounded-t-full rounded-b-2xl transition-all duration-500 ${
            isAnimated ? 'hover:-translate-y-1' : ''
          } ${isAdminEditable ? 'cursor-pointer' : ''}`}
        >
          <div
            style={{ backgroundColor: cfg.bgColor }}
            className="relative w-full h-full rounded-t-full rounded-b-[14px] overflow-hidden"
          >
            <img
              src={effectiveAvatar}
              alt="Brian Semakula Magala, Computer Science student and cybersecurity enthusiast"
              referrerPolicy="no-referrer"
              style={{
                transform: imageTransform,
                transformOrigin: 'center 22%',
              }}
              className={`w-full h-full ${
                isFullFit && !cfg.cutoutEnabled
                  ? 'object-contain'
                  : 'object-cover object-[50%_16%]'
              } transition-transform duration-700 ${
                isAnimated ? 'group-hover:scale-[1.02]' : ''
              } select-none`}
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050B14]/70 via-transparent to-transparent"
            />

            {theme.profileHoloShimmer && (
              <>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none profile-holo-prism z-[3]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none overflow-hidden z-[3]"
                >
                  <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
                </div>
              </>
            )}

            {isAdminEditable && (
              <div className="absolute inset-0 z-20 bg-[#080E19]/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[#A3E635] transition-opacity gap-2 font-mono text-xs text-center px-4">
                <Camera className="w-6 h-6" />
                <span>Open Portrait Studio</span>
              </div>
            )}
          </div>
        </div>

        {/* Stat Strip Badge Straddling Bottom Edge */}
        {(!compactSizePx || compactSizePx >= 150) && (
          <div className="relative z-20 -mt-4 flex justify-center pointer-events-none">
            <div
              style={{ borderColor: `${cfg.secondaryAccentColor}66` }}
              className="px-4 py-1.5 rounded-lg bg-[#08101C]/95 backdrop-blur-md border text-[10px] font-mono uppercase tracking-[0.16em] text-slate-200 shadow-lg whitespace-nowrap"
            >
              KABALE UNIVERSITY · 2026
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // OPTION A (REFINED CIRCLE + LEGACY ADVANCED SETTINGS COMPATIBILITY)
  // ============================================================================
  const speedRatio = Math.max(0.15, cfg.ringSpeed / 100);
  const outerDir = cfg.ringDirection === 'clockwise' ? 1 : -1;
  const d1 = `${(26 / speedRatio).toFixed(2)}s`;
  const d2 = `${(20 / speedRatio).toFixed(2)}s`;
  const d3 = `${(15 / speedRatio).toFixed(2)}s`;
  const d4 = `${(32 / speedRatio).toFixed(2)}s`;
  const dOrbit = `${(11 / Math.max(0.2, cfg.particleSpeed / 100)).toFixed(2)}s`;
  const strokeBase = Math.max(1, cfg.ringThickness);
  const isSimplifiedCircle =
    cfg.ringCount <= 1 && cfg.bgAnimationIntensity === 0 && !cfg.iconsVisible;

  const circleSizeClass = compactSizePx
    ? ''
    : cfg.portraitSize === 'compact'
    ? 'w-[244px] h-[244px] sm:w-[275px] sm:h-[275px] lg:w-[310px] lg:h-[310px]'
    : cfg.portraitSize === 'large'
    ? 'w-[285px] h-[285px] sm:w-[335px] sm:h-[335px] lg:w-[400px] lg:h-[400px] xl:w-[430px] xl:h-[430px]'
    : 'w-[264px] h-[264px] sm:w-[305px] sm:h-[305px] lg:w-[360px] lg:h-[360px] xl:w-[392px] xl:h-[392px]';

  const rimDropShadow =
    cfg.cutoutEnabled && cfg.rimLightIntensity > 5
      ? `drop-shadow(0 0 ${Math.round(6 + (cfg.rimLightIntensity / 100) * 14)}px ${cfg.primaryNeonColor}${Math.round(
          (cfg.rimLightIntensity / 100) * 140
        )
          .toString(16)
          .padStart(2, '0')})`
      : undefined;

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
      className={`relative select-none flex items-center justify-center ${circleSizeClass} ${alignClass} ${className}`}
    >
      {/* Soft Ambient Backlight Glow */}
      {cfg.glowIntensity > 0 && (
        <div
          aria-hidden="true"
          className={`absolute inset-4 rounded-full pointer-events-none blur-2xl ${
            isAnimated ? 'portrait-calm-glow' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${cfg.primaryNeonColor}${glowHexAlpha} 0%, ${cfg.secondaryAccentColor}${secondaryGlowHexAlpha} 48%, transparent 74%)`,
          }}
        />
      )}

      {/* Refined Single Thin Ring (default for Circle) OR Legacy Multi-Ring System if enabled in Advanced */}
      {isSimplifiedCircle ? (
        <div
          aria-hidden="true"
          style={{
            borderColor: `${cfg.primaryNeonColor}66`,
            borderWidth: '1px',
          }}
          className="absolute inset-[7%] rounded-full border pointer-events-none"
        />
      ) : (
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        >
          <defs>
            <filter id={`glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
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
          </g>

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
                stroke={`url(#arc-${uid})`}
                strokeWidth={strokeBase * 1.1}
                strokeDasharray="115 245 75 245"
                strokeLinecap="round"
              />
            </g>
          )}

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
            </g>
          )}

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
                strokeOpacity="0.55"
                strokeDasharray="180 28 8 28"
              />
            </g>
          )}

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
            </g>
          )}
        </svg>
      )}

      {/* Circular Portrait Core */}
      <div
        id="profile-picture-container"
        onClick={isAdminEditable ? onAdminClick : undefined}
        title={isAdminEditable ? 'Click to open Portrait Studio' : 'Brian Semakula Magala'}
        style={{
          padding: `${borderWidthPx}px`,
          background: `linear-gradient(145deg, ${cfg.primaryNeonColor}, ${cfg.secondaryAccentColor})`,
          boxShadow: `0 18px 42px -15px rgba(0, 0, 0, 0.8), 0 0 ${Math.round(
            10 + glowRatio * 20
          )}px ${cfg.primaryNeonColor}${glowHexAlpha}`,
        }}
        className={`group relative ${
          isSimplifiedCircle ? 'w-[80%] h-[80%]' : 'w-[74%] h-[74%]'
        } rounded-full transition-transform duration-500 ${
          isAnimated ? 'hover:scale-[1.015]' : ''
        } z-10 ${isAdminEditable ? 'cursor-pointer' : ''}`}
      >
        <div
          style={{ backgroundColor: cfg.bgColor }}
          className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center"
        >
          {needsLegacyCanvas && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none z-0"
            />
          )}

          <img
            src={effectiveAvatar}
            alt="Brian Semakula Magala, Computer Science student and cybersecurity enthusiast"
            referrerPolicy="no-referrer"
            style={{
              transform: imageTransform,
              transformOrigin: 'center 22%',
              filter: rimDropShadow,
            }}
            className={`relative z-[2] w-full h-full ${
              isFullFit && !cfg.cutoutEnabled
                ? 'object-contain'
                : 'object-cover object-[50%_16%]'
            } transition-transform duration-500 select-none`}
          />

          {theme.profileHoloShimmer && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none profile-holo-prism z-[3]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none overflow-hidden z-[3]"
              >
                <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
              </div>
            </>
          )}

          {isAdminEditable && (
            <div className="absolute inset-0 z-20 bg-[#080E19]/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[#A3E635] transition-opacity gap-2 font-mono text-xs text-center px-4">
              <Camera className="w-6 h-6" />
              <span>Open Portrait Studio</span>
            </div>
          )}
        </div>
      </div>

      {/* Legacy Security Perimeter Icons (off by default; toggleable in Advanced) */}
      {cfg.iconsVisible && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-20">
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
                  boxShadow: `0 0 12px ${iconColor}44`,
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
