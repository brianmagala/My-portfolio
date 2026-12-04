import React, { useEffect, useId, useRef } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SiteThemeSettings } from '../types';

export interface MatrixCyberBackgroundProps {
  /** Optional explicit overrides for isolated previews or standalone usage */
  themeOverride?: Partial<SiteThemeSettings>;
  /** Forces lighter mobile-friendly animation density (auto-detected if omitted) */
  compactMode?: boolean;
  /** Smoothly blends the bottom edge into the page background (#080E19) */
  blendBottom?: boolean;
  /** Optional extra container classes */
  className?: string;
}

const BINARY_SET = '0101010101100110';
const HEX_SET = '0123456789ABCDEF';
const ENCRYPTED_SET = '§∆∑λΩ≡≠⊕⊗¤※#$%&@*';
const MATRIX_KANA =
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ';
const COMBINED_GLYPHS = `${BINARY_SET}${BINARY_SET}${HEX_SET}${MATRIX_KANA}${ENCRYPTED_SET}`;

interface RainStream {
  x: number;
  y: number;
  speed: number;
  opacity: number;
  fontSize: number;
  depth: 0 | 1 | 2;
  trailLength: number;
  chars: string[];
  /** Fractional row accumulator for classic discrete glyph cascade without jerky fps */
  lastRowIndex: number;
  /** Subtle pause/stagger before re-entering from top */
  cooldown: number;
}

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return hexA;
  const w = Math.max(0, Math.min(1, weightB));
  return toHex(
    a[0] * (1 - w) + b[0] * w,
    a[1] * (1 - w) + b[1] * w,
    a[2] * (1 - w) + b[2] * w
  );
}

function derivePaletteFromTheme(theme: SiteThemeSettings) {
  const bg = parseHex(theme.heroBgColor) ? theme.heroBgColor.toUpperCase() : '#020503';
  const accent = parseHex(theme.heroAccentColor)
    ? theme.heroAccentColor.toUpperCase()
    : '#00FF41';
  const cyan = parseHex(theme.heroSecondaryColor)
    ? theme.heroSecondaryColor.toUpperCase()
    : '#00FFFF';

  const isDefaultMatrix = accent === '#00FF41';
  const electric = isDefaultMatrix ? '#008F11' : mixHex(accent, '#000000', 0.44);
  const highlight = isDefaultMatrix ? '#39FF14' : mixHex(accent, '#FFFFFF', 0.28);
  const phosphorHead = mixHex(highlight, '#FFFFFF', 0.72);
  const violet = '#8A2BE2';

  return { bg, accent, electric, highlight, phosphorHead, cyan, violet };
}

function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return `rgba(0, 255, 65, ${Math.max(0, Math.min(1, alpha))})`;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha))})`;
}

function randomGlyph(biasBinary = false): string {
  const pool = biasBinary && Math.random() < 0.45 ? BINARY_SET : COMBINED_GLYPHS;
  return pool.charAt(Math.floor(Math.random() * pool.length));
}

export const MatrixCyberBackground: React.FC<MatrixCyberBackgroundProps> = ({
  themeOverride,
  compactMode,
  blendBottom = false,
  className = '',
}) => {
  const { themeConfig } = useSiteConfig();
  const uid = useId().replace(/:/g, '');
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const effective: SiteThemeSettings = {
    ...themeConfig,
    ...themeOverride,
  };

  const palette = derivePaletteFromTheme(effective);

  // Sync centralized CSS custom properties onto the host container
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    el.style.setProperty('--hero-bg', palette.bg);
    el.style.setProperty('--hero-accent', palette.accent);
    el.style.setProperty('--hero-electric', palette.electric);
    el.style.setProperty('--hero-highlight', palette.highlight);
    el.style.setProperty('--hero-violet', palette.violet);
    el.style.setProperty('--hero-cyan', palette.cyan);
    el.style.setProperty('--hero-secondary', palette.cyan);
    el.style.setProperty(
      '--hero-glow-ratio',
      (effective.heroGlowIntensity / 100).toFixed(2)
    );
    el.style.setProperty(
      '--hero-circuit-opacity',
      (effective.heroCircuitOpacity / 100).toFixed(2)
    );
    const animFactor = Math.max(0.25, effective.heroAnimationIntensity / 100);
    el.style.setProperty('--hero-node-duration', `${(5.0 - animFactor * 2.6).toFixed(2)}s`);
  }, [
    palette.bg,
    palette.accent,
    palette.electric,
    palette.highlight,
    palette.violet,
    palette.cyan,
    effective.heroGlowIntensity,
    effective.heroCircuitOpacity,
    effective.heroAnimationIntensity,
  ]);

  // Primary Visual Layer: Organic Matrix Digital Rain (HTML5 Canvas, single rAF loop)
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!effective.heroMatrixEnabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Always resolve colors from CSS custom properties on host
    const computed = getComputedStyle(host);
    const bgColor = computed.getPropertyValue('--hero-bg').trim() || palette.bg;
    const accentColor =
      computed.getPropertyValue('--hero-accent').trim() || palette.accent;
    const electricColor =
      computed.getPropertyValue('--hero-electric').trim() || palette.electric;
    const highlightColor =
      computed.getPropertyValue('--hero-highlight').trim() || palette.highlight;
    const cyanColor = computed.getPropertyValue('--hero-cyan').trim() || palette.cyan;
    const headTint = mixHex(highlightColor, '#FFFFFF', 0.72);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = mediaQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let streams: RainStream[] = [];
    let rafId = 0;
    let lastTimestamp = 0;

    const createStream = (x: number, isMobileViewport: boolean, initialFill = true): RainStream => {
      const roll = Math.random();
      // Depth planes: 42% distant faint, 43% mid vivid, 15% bright glowing foreground
      const depth: 0 | 1 | 2 = roll < 0.42 ? 0 : roll < 0.85 ? 1 : 2;

      const fontSize =
        depth === 0
          ? isMobileViewport
            ? 10
            : 11
          : depth === 1
          ? isMobileViewport
            ? 12
            : 14
          : isMobileViewport
          ? 14
          : 16;

      // Soft attenuation near central hero copy area so text & CTA buttons remain effortless to read
      const normX = x / Math.max(1, width);
      const centerProximity = Math.max(0, 1 - Math.abs(normX - 0.46) * 2.2);
      const centerAttenuation = 1 - centerProximity * 0.46;

      const speedNorm = 0.35 + (effective.heroMatrixSpeed / 100) * 1.65;
      const animNorm = 0.4 + (effective.heroAnimationIntensity / 100) * 0.8;
      const depthSpeed = depth === 0 ? 0.62 : depth === 1 ? 1.0 : 1.32;
      const randomSpeed = 0.72 + Math.random() * 0.68;

      const baseOpacity =
        depth === 0
          ? 0.16 + Math.random() * 0.18
          : depth === 1
          ? 0.42 + Math.random() * 0.34
          : 0.74 + Math.random() * 0.24;

      const trailLength =
        depth === 0
          ? Math.floor(12 + Math.random() * 10)
          : depth === 1
          ? Math.floor(14 + Math.random() * 12)
          : Math.floor(16 + Math.random() * 12);

      const startY = initialFill
        ? Math.random() * (height + trailLength * fontSize) - trailLength * fontSize * 0.4
        : -Math.random() * height * 0.45;

      return {
        x,
        y: startY,
        speed: depthSpeed * randomSpeed * speedNorm * animNorm * (isMobileViewport ? 0.82 : 1),
        opacity: baseOpacity * centerAttenuation,
        fontSize,
        depth,
        trailLength,
        chars: Array.from({ length: trailLength }, () => randomGlyph(depth === 0)),
        lastRowIndex: Math.floor(startY / (fontSize + 2)),
        cooldown: 0,
      };
    };

    const buildStreams = () => {
      const isMobileViewport = Boolean(compactMode) || width < 768;
      const densityNorm = Math.max(0.15, effective.heroCharDensity / 100);
      const mobileScale = isMobileViewport ? 0.62 : 1;
      const baseSpacing = isMobileViewport ? 22 : 17;
      const spacing = Math.max(
        11,
        Math.round(baseSpacing / Math.max(0.32, densityNorm * 1.2 * mobileScale))
      );

      const colCount = Math.max(8, Math.floor(width / spacing));
      const nextStreams: RainStream[] = [];

      for (let i = 0; i < colCount; i += 1) {
        const jitter = (Math.random() - 0.5) * spacing * 0.32;
        const x = Math.max(4, Math.min(width - 14, Math.round(i * spacing + spacing * 0.4 + jitter)));
        nextStreams.push(createStream(x, isMobileViewport, true));
      }

      // Add a small number of staggered secondary streams on wider screens for layered overlap
      if (!isMobileViewport && densityNorm > 0.45) {
        const extraCount = Math.floor(colCount * 0.18 * densityNorm);
        for (let j = 0; j < extraCount; j += 1) {
          const x = Math.round(Math.random() * Math.max(10, width - 16));
          nextStreams.push(createStream(x, false, true));
        }
      }

      // Draw faint depth streams first, foreground bright streams last
      nextStreams.sort((a, b) => a.depth - b.depth);
      streams = nextStreams;
    };

    const resizeCanvas = () => {
      const rect = host.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width));
      const nextHeight = Math.max(1, Math.floor(rect.height));
      const isMobileViewport = Boolean(compactMode) || nextWidth < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2);
      const pixelW = Math.floor(nextWidth * nextDpr);
      const pixelH = Math.floor(nextHeight * nextDpr);

      if (
        width === nextWidth &&
        height === nextHeight &&
        canvas.width === pixelW &&
        canvas.height === pixelH
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;

      canvas.width = pixelW;
      canvas.height = pixelH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStreams();
    };

    const renderStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = 'top';

      for (let i = 0; i < streams.length; i += 1) {
        const stream = streams[i];
        const lineHeight = stream.fontSize + 2;
        ctx.font = `${stream.depth === 2 ? 600 : 500} ${stream.fontSize}px "Fira Code", ui-monospace, monospace`;

        const steps = Math.min(stream.trailLength, 12);
        for (let t = 0; t < steps; t += 1) {
          const gy = stream.y - t * lineHeight;
          if (gy < -lineHeight || gy > height + lineHeight) continue;
          const fade = Math.pow(1 - t / steps, 1.35) * stream.opacity * 0.72;
          const color =
            t === 0
              ? stream.depth === 2
                ? headTint
                : highlightColor
              : t < 3
              ? accentColor
              : electricColor;
          ctx.fillStyle = hexToRgba(color, fade);
          ctx.fillText(stream.chars[t], stream.x, gy);
        }
      }
    };

    const renderFrame = (timestamp: number) => {
      if (prefersReducedMotion || effective.heroAnimationIntensity === 0) {
        renderStaticFrame();
        return;
      }

      const deltaMs = lastTimestamp ? Math.min(50, timestamp - lastTimestamp) : 16.67;
      lastTimestamp = timestamp;
      const dt = deltaMs / 16.67;

      // Clear canvas cleanly each frame so SVG circuit geometry underneath remains crisp
      ctx.clearRect(0, 0, width, height);

      ctx.textBaseline = 'top';
      const glowRatio = effective.heroGlowIntensity / 100;
      const isMobileViewport = Boolean(compactMode) || width < 768;
      const maxBlur = isMobileViewport ? 0 : Math.round(glowRatio * 14);

      for (let i = 0; i < streams.length; i += 1) {
        const stream = streams[i];
        if (stream.cooldown > 0) {
          stream.cooldown -= deltaMs;
          continue;
        }

        const lineHeight = stream.fontSize + 2;
        const currentRow = Math.floor(stream.y / lineHeight);

        // Advance glyphs smoothly down the stream array when crossing a character cell boundary
        if (currentRow !== stream.lastRowIndex) {
          stream.lastRowIndex = currentRow;
          for (let k = stream.trailLength - 1; k > 0; k -= 1) {
            stream.chars[k] = stream.chars[k - 1];
          }
          stream.chars[0] = randomGlyph(stream.depth === 0);
        }

        ctx.font = `${stream.depth === 2 ? 600 : 500} ${stream.fontSize}px "Fira Code", ui-monospace, monospace`;

        // Render trailing characters from tail -> near-head
        ctx.shadowBlur = 0;
        const visibleSteps = isMobileViewport
          ? Math.min(stream.trailLength, 10)
          : stream.trailLength;

        for (let t = visibleSteps - 1; t >= 1; t -= 1) {
          const gy = stream.y - t * lineHeight;
          if (gy < -lineHeight || gy > height + lineHeight) continue;

          // Subtle organic glyph flicker inside trailing digital stream
          if (Math.random() < (t < 4 ? 0.035 : 0.012)) {
            stream.chars[t] = randomGlyph(stream.depth === 0);
          }

          const progress = t / visibleSteps;
          const tailFade = Math.pow(1 - progress, 1.48);
          const alpha = stream.opacity * tailFade * (stream.depth === 0 ? 0.85 : 0.92);
          if (alpha < 0.025) continue;

          let glyphColor = electricColor;
          if (stream.depth === 2) {
            glyphColor = t <= 2 ? highlightColor : t <= 6 ? accentColor : electricColor;
          } else if (stream.depth === 1) {
            glyphColor = t <= 2 ? accentColor : progress < 0.55 ? accentColor : electricColor;
          }

          ctx.fillStyle = hexToRgba(glyphColor, alpha);
          ctx.fillText(stream.chars[t], stream.x, gy);
        }

        // Render luminous lead character
        if (stream.y >= -lineHeight && stream.y <= height + lineHeight) {
          const isCyanSpark = stream.depth === 2 && Math.random() < 0.04;
          const leadColor =
            stream.depth === 2
              ? isCyanSpark
                ? cyanColor
                : headTint
              : stream.depth === 1
              ? highlightColor
              : accentColor;

          if (maxBlur > 0 && stream.depth > 0) {
            ctx.shadowColor = stream.depth === 2 ? highlightColor : accentColor;
            ctx.shadowBlur = stream.depth === 2 ? maxBlur : Math.round(maxBlur * 0.5);
          } else {
            ctx.shadowBlur = 0;
          }

          const headAlpha = Math.min(
            0.98,
            stream.opacity * (stream.depth === 2 ? 1.25 : stream.depth === 1 ? 1.1 : 0.9)
          );
          ctx.fillStyle = hexToRgba(leadColor, headAlpha);
          ctx.fillText(stream.chars[0], stream.x, stream.y);
          ctx.shadowBlur = 0;
        }

        stream.y += stream.speed * 2.25 * dt;

        // Seamless organic wrap-around once entire tail clears bottom
        if (stream.y - visibleSteps * lineHeight > height + 18) {
          stream.y = -Math.random() * 140;
          stream.lastRowIndex = Math.floor(stream.y / lineHeight);
          stream.cooldown = Math.random() < 0.3 ? Math.random() * 480 : 0;
          stream.chars[0] = randomGlyph(stream.depth === 0);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    let isPageVisible = !document.hidden;
    let isInViewport = true;

    const startOrStopLoop = () => {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      if (prefersReducedMotion || effective.heroAnimationIntensity === 0) {
        renderStaticFrame();
        return;
      }
      if (isPageVisible && isInViewport) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleMotionChange = () => {
      prefersReducedMotion = mediaQuery.matches;
      startOrStopLoop();
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      startOrStopLoop();
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      if (prefersReducedMotion || effective.heroAnimationIntensity === 0) {
        renderStaticFrame();
      }
    });
    resizeObserver.observe(host);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewport = entry.isIntersecting;
          startOrStopLoop();
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(host);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMotionChange);
    }

    startOrStopLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleMotionChange);
      }
    };
  }, [
    compactMode,
    palette.bg,
    palette.accent,
    palette.electric,
    palette.highlight,
    palette.cyan,
    effective.heroGlowIntensity,
    effective.heroMatrixSpeed,
    effective.heroCharDensity,
    effective.heroAnimationIntensity,
    effective.heroMatrixEnabled,
  ]);

  const hexPatternId = `hex-mesh-${uid}`;
  const wingFadeMaskId = `wing-symmetry-mask-${uid}`;
  const hexMaskId = `hex-center-mask-${uid}`;

  // Perfectly mirrored left wing geometry (mirrored 1:1 to right wing via translate(1440, 0) scale(-1, 1))
  const renderCircuitWing = (side: 'left' | 'right') => (
    <g>
      {/* Primary angular PCB bus traces radiating from edge inward toward center */}
      <path
        d="M 0 112 L 104 112 L 148 156 L 278 156 L 324 110 L 420 110"
        stroke="var(--hero-accent, #00FF41)"
        strokeWidth="1.45"
        strokeOpacity="0.62"
        fill="none"
      />
      {/* Parallel twin bus trace */}
      <path
        d="M 0 124 L 98 124 L 142 168 L 284 168 L 330 122 L 402 122"
        stroke="var(--hero-electric, #008F11)"
        strokeWidth="0.95"
        strokeOpacity="0.58"
        fill="none"
      />

      {/* Cyan high-frequency telemetry bus */}
      <path
        d="M 0 232 L 138 232 L 194 288 L 328 288 L 378 238 L 468 238"
        stroke="var(--hero-cyan, #00FFFF)"
        strokeWidth="1.2"
        strokeOpacity="0.5"
        fill="none"
      />
      <path
        d="M 0 244 L 130 244 L 188 302 L 316 302"
        stroke="var(--hero-electric, #008F11)"
        strokeWidth="0.85"
        strokeOpacity="0.45"
        fill="none"
      />

      {/* Mid-axis primary trunk with chamfered junction */}
      <path
        d="M 0 400 L 72 400 L 116 356 L 234 356 L 278 400 L 408 400"
        stroke="var(--hero-accent, #00FF41)"
        strokeWidth="1.55"
        strokeOpacity="0.58"
        fill="none"
      />
      <path
        d="M 0 412 L 78 412 L 122 456 L 252 456 L 296 412 L 384 412"
        stroke="var(--hero-violet, #8A2BE2)"
        strokeWidth="1.15"
        strokeOpacity="0.48"
        fill="none"
      />

      {/* Lower symmetrical routing buses */}
      <path
        d="M 0 562 L 124 562 L 176 510 L 312 510 L 362 560 L 456 560"
        stroke="var(--hero-cyan, #00FFFF)"
        strokeWidth="1.15"
        strokeOpacity="0.46"
        fill="none"
      />
      <path
        d="M 0 668 L 106 668 L 154 620 L 286 620 L 336 670 L 424 670"
        stroke="var(--hero-accent, #00FF41)"
        strokeWidth="1.35"
        strokeOpacity="0.52"
        fill="none"
      />
      <path
        d="M 0 680 L 114 680 L 160 634 L 280 634 L 328 682 L 396 682"
        stroke="var(--hero-electric, #008F11)"
        strokeWidth="0.9"
        strokeOpacity="0.5"
        fill="none"
      />

      {/* Orthogonal & diagonal cross-branch interconnects */}
      <path
        d="M 194 288 L 194 356 M 278 156 L 278 232 L 240 270 L 240 356"
        stroke="var(--hero-electric, #008F11)"
        strokeWidth="0.95"
        strokeOpacity="0.46"
        fill="none"
      />
      <path
        d="M 176 510 L 176 456 M 312 510 L 312 430 L 348 394 L 348 288"
        stroke="var(--hero-violet, #8A2BE2)"
        strokeWidth="0.95"
        strokeOpacity="0.38"
        fill="none"
      />
      <path
        d="M 362 560 L 362 630 L 392 660"
        stroke="var(--hero-cyan, #00FFFF)"
        strokeWidth="0.9"
        strokeOpacity="0.34"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* Symmetrical hexagonal PCB anchor nodes */}
      <g>
        <polygon
          points="146,386 164,376 182,386 182,406 164,416 146,406"
          stroke="var(--hero-cyan, #00FFFF)"
          strokeWidth="1.05"
          strokeOpacity="0.46"
          fill="none"
        />
        <polygon
          points="154,391 164,385 174,391 174,401 164,407 154,401"
          stroke="var(--hero-accent, #00FF41)"
          strokeWidth="0.8"
          strokeOpacity="0.42"
          fill="none"
        />
        <polygon
          points="260,186 276,177 292,186 292,204 276,213 260,204"
          stroke="var(--hero-violet, #8A2BE2)"
          strokeWidth="1"
          strokeOpacity="0.44"
          fill="none"
        />
        <polygon
          points="244,548 260,539 276,548 276,566 260,575 244,566"
          stroke="var(--hero-accent, #00FF41)"
          strokeWidth="1"
          strokeOpacity="0.42"
          fill="none"
        />
      </g>

      {/* Futuristic HUD-inspired wing brackets, scale ticks & concentric arcs */}
      <g opacity="0.42">
        {/* Corner precision alignment brackets */}
        <path
          d="M 28 74 L 28 42 L 62 42"
          stroke="var(--hero-accent, #00FF41)"
          strokeWidth="1.2"
          fill="none"
        />
        <path
          d="M 28 726 L 28 758 L 62 758"
          stroke="var(--hero-accent, #00FF41)"
          strokeWidth="1.2"
          fill="none"
        />
        {/* Radial HUD sweep framing wing */}
        <path
          d="M 48 260 A 220 220 0 0 1 48 540"
          stroke="var(--hero-cyan, #00FFFF)"
          strokeWidth="0.85"
          strokeDasharray="3 7"
          fill="none"
        />
        {/* Precision telemetry ticks */}
        <line x1="76" y1="42" x2="148" y2="42" stroke="var(--hero-electric, #008F11)" strokeWidth="1" strokeDasharray="2 6" />
        <line x1="76" y1="758" x2="148" y2="758" stroke="var(--hero-electric, #008F11)" strokeWidth="1" strokeDasharray="2 6" />
      </g>

      {/* Occasional glowing PCB connection nodes along circuit pathways (lightweight concentric halos, GPU-safe) */}
      {effective.heroNodesEnabled && (
        <g>
          {[
            { cx: 420, cy: 110, r: 3.2, fill: 'var(--hero-highlight, #39FF14)', delay: false },
            { cx: 148, cy: 156, r: 2.8, fill: 'var(--hero-accent, #00FF41)', delay: true },
            { cx: 328, cy: 288, r: 3.1, fill: 'var(--hero-cyan, #00FFFF)', delay: false },
            { cx: 468, cy: 238, r: 3.0, fill: 'var(--hero-cyan, #00FFFF)', delay: true },
            { cx: 408, cy: 400, r: 3.6, fill: 'var(--hero-highlight, #39FF14)', delay: false },
            { cx: 252, cy: 456, r: 2.9, fill: 'var(--hero-violet, #8A2BE2)', delay: true },
            { cx: 456, cy: 560, r: 3.0, fill: 'var(--hero-cyan, #00FFFF)', delay: false },
            { cx: 154, cy: 620, r: 2.8, fill: 'var(--hero-accent, #00FF41)', delay: true },
            { cx: 424, cy: 670, r: 3.1, fill: 'var(--hero-accent, #00FF41)', delay: false },
          ].map((node, idx) => (
            <g
              key={`node-${side}-${idx}`}
              className={node.delay ? 'matrix-node-pulse-delay' : 'matrix-node-pulse'}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r={node.r * 2.7}
                fill={node.fill}
                fillOpacity="0.18"
              />
              <circle cx={node.cx} cy={node.cy} r={node.r} fill={node.fill} />
            </g>
          ))}
        </g>
      )}
      <title>{side} symmetrical circuit wing</title>
    </g>
  );

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`hero-matrix-host absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
    >
      {/* Layer 1: Deep black/obsidian base background + optional pattern */}
      <div className="absolute inset-0 hero-bg-pattern pointer-events-none" />

      {/* Layer 2 & 3 (Secondary & Decorative): Hexagonal Mesh + Symmetrical Mirrored Circuit & HUD SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={hexPatternId}
            width="52"
            height="45"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 26 0 L 52 13 L 52 32 L 26 45 L 0 32 L 0 13 Z"
              fill="none"
              stroke="var(--hero-electric, #008F11)"
              strokeWidth="0.65"
              strokeOpacity="0.34"
            />
          </pattern>

          {/* Soft center clearance mask so circuit geometry integrates cleanly into background */}
          <radialGradient id={`hex-grad-${uid}`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="white" stopOpacity="0.1" />
            <stop offset="52%" stopColor="white" stopOpacity="0.58" />
            <stop offset="100%" stopColor="white" stopOpacity="0.95" />
          </radialGradient>
          <mask id={hexMaskId}>
            <rect width="1440" height="800" fill={`url(#hex-grad-${uid})`} />
          </mask>

          <linearGradient id={`wing-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0.95" />
            <stop offset="28%" stopColor="white" stopOpacity="0.72" />
            <stop offset="46%" stopColor="white" stopOpacity="0.16" />
            <stop offset="54%" stopColor="white" stopOpacity="0.16" />
            <stop offset="72%" stopColor="white" stopOpacity="0.72" />
            <stop offset="100%" stopColor="white" stopOpacity="0.95" />
          </linearGradient>
          <mask id={wingFadeMaskId}>
            <rect width="1440" height="800" fill={`url(#wing-grad-${uid})`} />
          </mask>
        </defs>

        {/* Hexagonal Background Structure */}
        <rect
          width="1440"
          height="800"
          fill={`url(#${hexPatternId})`}
          mask={`url(#${hexMaskId})`}
          className="matrix-hex-layer"
        />

        {/* Symmetrical Circuit Geometry & HUD Details */}
        {effective.heroCircuitEnabled && (
          <g className="matrix-circuit-layer" mask={`url(#${wingFadeMaskId})`}>
            {/* Subtle symmetrical top & bottom horizon framing rails */}
            <line
              x1="460"
              y1="42"
              x2="980"
              y2="42"
              stroke="var(--hero-cyan, #00FFFF)"
              strokeWidth="0.75"
              strokeOpacity="0.24"
              strokeDasharray="6 10"
            />
            <line
              x1="460"
              y1="758"
              x2="980"
              y2="758"
              stroke="var(--hero-electric, #008F11)"
              strokeWidth="0.85"
              strokeOpacity="0.28"
              strokeDasharray="6 10"
            />

            {/* Left Symmetrical Wing */}
            {renderCircuitWing('left')}

            {/* Mirrored Right Symmetrical Wing */}
            <g transform="translate(1440, 0) scale(-1, 1)">
              {renderCircuitWing('right')}
            </g>
          </g>
        )}
      </svg>

      {/* Primary Visual Element: Organic Matrix Digital Rain (HTML5 Canvas) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Atmospheric Lighting & Glow Finishing Layer */}
      <div className="absolute inset-0 matrix-atmo-glow pointer-events-none" />

      {/* Central Readability Vignette so Hero Text & Portrait Stand Out Cleanly */}
      <div className="absolute inset-0 matrix-readability-vignette pointer-events-none" />

      {/* Optional Seamless Bottom Edge Transition into Dashboard Section */}
      {blendBottom && (
        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, #080E19 100%)',
          }}
        />
      )}
    </div>
  );
};
