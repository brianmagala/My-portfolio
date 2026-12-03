import React, { useEffect, useState } from 'react';
import {
  Check,
  Palette,
  RotateCcw,
  Sparkles,
  Square,
  Sliders,
  Eye,
  Monitor,
  Smartphone,
  History,
  Cpu,
} from 'lucide-react';
import {
  BackgroundPatternStyle,
  BorderTransitionSpeed,
  BorderTransitionStyle,
  ProfileBorderGlow,
  ProfileFrameStyle,
  ShimmerSpeed,
  SiteThemeSettings,
} from '../types';
import { DEFAULT_SITE_THEME, useSiteConfig } from '../context/SiteConfigContext';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { MatrixCyberBackground } from './MatrixCyberBackground';

interface AppearanceStudioTabProps {
  onFeedback: (feedback: { type: 'success' | 'error'; message: string }) => void;
}

interface HeroColorPreset {
  id: string;
  name: string;
  accent: string;
  secondary: string;
  bg: string;
}

const HERO_COLOR_PRESETS: HeroColorPreset[] = [
  { id: 'classic-matrix', name: 'Classic Matrix', accent: '#00FF41', secondary: '#00FFFF', bg: '#020503' },
  { id: 'neon-green', name: 'Neon Green', accent: '#A3E635', secondary: '#22D3EE', bg: '#080E19' },
  { id: 'hack-green', name: 'Hack Green', accent: '#9FEF00', secondary: '#00E5FF', bg: '#070D14' },
  { id: 'electric-purple', name: 'Electric Purple', accent: '#A855F7', secondary: '#22D3EE', bg: '#0B0718' },
  { id: 'violet', name: 'Violet', accent: '#8B5CF6', secondary: '#38BDF8', bg: '#09081A' },
  { id: 'cyber-blue', name: 'Cyber Blue', accent: '#3B82F6', secondary: '#22D3EE', bg: '#060D1C' },
  { id: 'electric-cyan', name: 'Electric Cyan', accent: '#22D3EE', secondary: '#A3E635', bg: '#07111E' },
  { id: 'neon-red', name: 'Neon Red', accent: '#EF4444', secondary: '#F97316', bg: '#13080D' },
  { id: 'magenta', name: 'Magenta', accent: '#EC4899', secondary: '#A855F7', bg: '#120715' },
  { id: 'orange', name: 'Orange', accent: '#F97316', secondary: '#FBBF24', bg: '#120B07' },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const PREV_THEME_STORAGE_KEY = 'portfolio_prev_theme_snapshot_v1';

function applyThemeToRoot(theme: SiteThemeSettings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const borderDuration =
    theme.borderTransitionSpeed === 'fast'
      ? '150ms'
      : theme.borderTransitionSpeed === 'slow'
      ? '550ms'
      : '300ms';
  const shimmerDuration =
    theme.profileShimmerSpeed === 'fast'
      ? '2.1s'
      : theme.profileShimmerSpeed === 'slow'
      ? '5.4s'
      : '3.4s';

  root.style.setProperty('--accent-primary', theme.accentPrimaryColor);
  root.style.setProperty('--accent-cyan', theme.accentSecondaryColor);
  root.style.setProperty('--theme-card-border', theme.cardBorderColor);
  root.style.setProperty('--theme-hover-border', theme.hoverBorderColor);
  root.style.setProperty('--theme-border-duration', borderDuration);
  root.style.setProperty('--profile-border-color', theme.profileBorderColor);
  root.style.setProperty('--profile-shimmer-color', theme.profileShimmerColor);
  root.style.setProperty('--profile-shimmer-duration', shimmerDuration);

  const isDefaultMatrix = theme.heroAccentColor.toUpperCase() === '#00FF41';
  root.style.setProperty('--hero-bg', theme.heroBgColor);
  root.style.setProperty('--hero-accent', theme.heroAccentColor);
  root.style.setProperty(
    '--hero-electric',
    isDefaultMatrix
      ? '#008F11'
      : `color-mix(in srgb, ${theme.heroAccentColor} 58%, #000000)`
  );
  root.style.setProperty(
    '--hero-highlight',
    isDefaultMatrix
      ? '#39FF14'
      : `color-mix(in srgb, ${theme.heroAccentColor} 78%, #FFFFFF)`
  );
  root.style.setProperty('--hero-violet', '#8A2BE2');
  root.style.setProperty('--hero-cyan', theme.heroSecondaryColor);
  root.style.setProperty('--hero-secondary', theme.heroSecondaryColor);
  root.style.setProperty(
    '--hero-glow-ratio',
    (theme.heroGlowIntensity / 100).toFixed(2)
  );
  root.style.setProperty(
    '--hero-circuit-opacity',
    (theme.heroCircuitOpacity / 100).toFixed(2)
  );
  const animFactor = Math.max(0.25, theme.heroAnimationIntensity / 100);
  root.style.setProperty('--hero-node-duration', `${(5.2 - animFactor * 2.8).toFixed(2)}s`);

  root.dataset.borderFx = theme.borderTransitionStyle;
  root.dataset.hoverLift = String(theme.cardHoverLift);
  root.dataset.hoverShimmer = String(theme.sectionShimmerOnHover);
  root.dataset.bgPattern = theme.backgroundPattern;
}

const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (hex: string) => void;
}> = ({ label, value, onChange }) => {
  const [textVal, setTextVal] = useState(value);

  useEffect(() => {
    setTextVal(value);
  }, [value]);

  const handleTextChange = (raw: string) => {
    setTextVal(raw);
    const normalized = raw.trim().startsWith('#') ? raw.trim() : `#${raw.trim()}`;
    if (HEX_COLOR_RE.test(normalized)) {
      onChange(normalized.toUpperCase());
    }
  };

  return (
    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
      <label className="block text-[11px] font-mono text-slate-300">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={HEX_COLOR_RE.test(value) ? value : '#A3E635'}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            setTextVal(next);
            onChange(next);
          }}
          className="w-9 h-8 rounded border border-slate-700 bg-transparent cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={textVal}
          maxLength={7}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="#A3E635"
          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
    </div>
  );
};

const RangeField: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (next: number) => void;
}> = ({ label, value, min = 0, max = 100, unit = '%', onChange }) => (
  <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
    <div className="flex items-center justify-between gap-2">
      <label className="text-[11px] font-mono text-slate-300">{label}</label>
      <span className="text-[11px] font-mono font-bold text-[#A3E635]">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#A3E635] cursor-pointer"
    />
  </div>
);

export const AppearanceStudioTab: React.FC<AppearanceStudioTabProps> = ({
  onFeedback,
}) => {
  const {
    themeConfig,
    hasRemoteTheme,
    lastThemeSyncedAt,
    updateThemeConfig,
    resetThemeConfig,
  } = useSiteConfig();
  const { avatarUrl, isFullFit, objectPosition } = useProfilePicture();

  const [draft, setDraft] = useState<SiteThemeSettings>(themeConfig);
  const [previousTheme, setPreviousTheme] = useState<SiteThemeSettings | null>(() => {
    try {
      const saved = localStorage.getItem(PREV_THEME_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SITE_THEME, ...JSON.parse(saved) } as SiteThemeSettings;
      }
    } catch {
      // ignore invalid storage payload
    }
    return null;
  });
  const [livePreviewOnPage, setLivePreviewOnPage] = useState(true);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [syncPresetSiteWide, setSyncPresetSiteWide] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(themeConfig);
  }, [themeConfig]);

  // Synchronize live preview while editing; revert to saved themeConfig on unmount or toggle off
  useEffect(() => {
    if (livePreviewOnPage) {
      applyThemeToRoot(draft);
    } else {
      applyThemeToRoot(themeConfig);
    }
    return () => {
      applyThemeToRoot(themeConfig);
    };
  }, [draft, livePreviewOnPage, themeConfig]);

  const rememberPreviousTheme = (snapshot: SiteThemeSettings) => {
    setPreviousTheme(snapshot);
    try {
      localStorage.setItem(PREV_THEME_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage quota errors
    }
  };

  const applyPreset = (preset: HeroColorPreset) => {
    rememberPreviousTheme(draft);
    setDraft((prev) => ({
      ...prev,
      heroAccentColor: preset.accent,
      heroSecondaryColor: preset.secondary,
      heroBgColor: preset.bg,
      ...(syncPresetSiteWide
        ? {
            accentPrimaryColor: preset.accent,
            accentSecondaryColor: preset.secondary,
            hoverBorderColor: preset.accent,
            profileBorderColor: preset.accent,
            profileShimmerColor: preset.accent,
          }
        : {}),
    }));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      rememberPreviousTheme(themeConfig);
      await updateThemeConfig(draft);
      onFeedback({
        type: 'success',
        message: 'Hero Visual Theme & Appearance settings saved to Firestore.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to publish appearance settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setIsSaving(true);
    try {
      rememberPreviousTheme(draft);
      await resetThemeConfig();
      setDraft(DEFAULT_SITE_THEME);
      onFeedback({
        type: 'success',
        message: 'Appearance & Hero Visual Theme reset to built-in defaults.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to reset appearance settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestorePrevious = () => {
    const fallbackPrev = previousTheme || themeConfig;
    const currentSnapshot = draft;
    setDraft(fallbackPrev);
    rememberPreviousTheme(currentSnapshot);
    onFeedback({
      type: 'success',
      message:
        'Previous theme restored into live preview. Click "Save Changes" to publish it.',
    });
  };

  const isChamfer = draft.profileFrameStyle === 'cyber-chamfer';
  const previewFrameClass =
    draft.profileFrameStyle === 'circle'
      ? 'rounded-full'
      : isChamfer
      ? 'profile-chamfer'
      : 'rounded-2xl';

  return (
    <form onSubmit={handlePublish} className="space-y-6 text-xs">
      {/* Studio Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/75 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-bold">
              Appearance, Matrix Hero & Border FX Studio
            </div>
            <div className="text-[11px] text-slate-400">
              {hasRemoteTheme
                ? `Firestore Live (/siteConfig/theme) • Synced ${lastThemeSyncedAt ?? ''}`
                : 'Using built-in theme defaults until published'}
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={livePreviewOnPage}
            onChange={(e) => setLivePreviewOnPage(e.target.checked)}
          />
          <Eye className="w-3.5 h-3.5 text-cyan-300" />
          <span>Live Preview on Site</span>
        </label>
      </div>

      {/* SECTION: HERO VISUAL THEME SETTINGS */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/65 border border-cyan-500/30 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-white tracking-wide">
            <Cpu className="w-4 h-4 text-[#22D3EE]" />
            <span>HERO VISUAL THEME SETTINGS</span>
          </div>

          {/* Preview Desktop / Preview Mobile Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] cursor-pointer transition-colors ${
                previewViewport === 'desktop'
                  ? 'bg-[#A3E635] text-[#080E19] font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Preview Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] cursor-pointer transition-colors ${
                previewViewport === 'mobile'
                  ? 'bg-[#22D3EE] text-[#080E19] font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Preview Mobile</span>
            </button>
          </div>
        </div>

        {/* Interactive Desktop / Mobile MatrixCyberBackground Live Preview Stage */}
        <div className="flex justify-center bg-slate-950/90 p-3 sm:p-4 rounded-xl border border-slate-800">
          <div
            className={`relative rounded-xl border border-slate-700/80 overflow-hidden transition-all duration-300 ${
              previewViewport === 'mobile'
                ? 'w-[310px] min-h-[340px] px-4 py-6'
                : 'w-full min-h-[250px] px-6 py-7'
            }`}
          >
            <MatrixCyberBackground
              themeOverride={draft}
              compactMode={previewViewport === 'mobile'}
            />

            <div
              className={`relative z-10 h-full flex ${
                previewViewport === 'mobile'
                  ? 'flex-col items-center text-center gap-4'
                  : 'flex-row items-center justify-between gap-6'
              }`}
            >
              <div className={previewViewport === 'mobile' ? 'order-2 space-y-1.5' : 'space-y-2 max-w-md'}>
                <span
                  className="text-[10px] font-mono uppercase tracking-[0.18em] block"
                  style={{ color: draft.heroSecondaryColor }}
                >
                  Kabale University · Computer Science
                </span>
                <div className="text-base sm:text-xl font-extrabold text-white tracking-tight leading-tight">
                  BRIAN SEMAKULA MAGALA
                </div>
                <div
                  className="text-xs sm:text-sm font-bold"
                  style={{ color: draft.heroAccentColor }}
                >
                  Learning. Building. Securing. Growing.
                </div>
                <div className="pt-1 flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span
                    className="px-3 py-1 rounded-md text-[10px] font-bold text-[#080E19]"
                    style={{ backgroundColor: draft.heroAccentColor }}
                  >
                    Explore Projects
                  </span>
                  <span
                    className="px-3 py-1 rounded-md text-[10px] font-mono border text-white bg-[#111F33]/80"
                    style={{ borderColor: draft.heroSecondaryColor }}
                  >
                    View Journey
                  </span>
                </div>
              </div>

              {/* Mini Portrait Preview with Holo Shimmer */}
              <div className={`relative shrink-0 ${previewViewport === 'mobile' ? 'order-1' : ''}`}>
                <div
                  className={
                    isChamfer ? 'profile-chamfer profile-chamfer-border' : ''
                  }
                >
                  <div
                    className={`relative ${
                      previewViewport === 'mobile' ? 'w-24 h-24' : 'w-32 h-32'
                    } ${previewFrameClass} bg-[#111F33] ${
                      isChamfer ? '' : 'profile-frame-border'
                    } overflow-hidden`}
                  >
                    <img
                      src={avatarUrl}
                      alt="Hero live preview portrait"
                      referrerPolicy="no-referrer"
                      style={!isFullFit ? { objectPosition } : undefined}
                      className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover'}`}
                    />
                    {draft.profileHoloShimmer && (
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
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preset Color Themes */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
              Preset Color Themes
            </span>
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={syncPresetSiteWide}
                onChange={(e) => setSyncPresetSiteWide(e.target.checked)}
              />
              <span>Also match site hover borders & portrait holo shimmer</span>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {HERO_COLOR_PRESETS.map((preset) => {
              const isSelected =
                draft.heroAccentColor.toUpperCase() === preset.accent.toUpperCase() &&
                draft.heroBgColor.toUpperCase() === preset.bg.toUpperCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-slate-800/90 border-[#A3E635]'
                      : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white text-[11px] truncate">
                      {preset.name}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {preset.accent}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: preset.accent }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: preset.secondary }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Color Pickers + HEX Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ColorField
            label="Accent Color (Matrix & Primary Nodes)"
            value={draft.heroAccentColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, heroAccentColor: hex }))
            }
          />
          <ColorField
            label="Secondary Color (Circuits & Highlights)"
            value={draft.heroSecondaryColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, heroSecondaryColor: hex }))
            }
          />
          <ColorField
            label="Background Color (Deep Hero Base)"
            value={draft.heroBgColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, heroBgColor: hex }))
            }
          />
        </div>

        {/* Intensity & Density Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <RangeField
            label="Glow Intensity"
            value={draft.heroGlowIntensity}
            min={0}
            max={100}
            onChange={(v) => setDraft((d) => ({ ...d, heroGlowIntensity: v }))}
          />
          <RangeField
            label="Matrix Rain Speed"
            value={draft.heroMatrixSpeed}
            min={10}
            max={100}
            onChange={(v) => setDraft((d) => ({ ...d, heroMatrixSpeed: v }))}
          />
          <RangeField
            label="Character Density"
            value={draft.heroCharDensity}
            min={10}
            max={100}
            onChange={(v) => setDraft((d) => ({ ...d, heroCharDensity: v }))}
          />
          <RangeField
            label="Circuit Opacity"
            value={draft.heroCircuitOpacity}
            min={0}
            max={100}
            onChange={(v) => setDraft((d) => ({ ...d, heroCircuitOpacity: v }))}
          />
          <RangeField
            label="Animation Intensity"
            value={draft.heroAnimationIntensity}
            min={0}
            max={100}
            onChange={(v) => setDraft((d) => ({ ...d, heroAnimationIntensity: v }))}
          />
        </div>

        {/* Layer Feature Toggles */}
        <div className="flex flex-wrap items-center gap-5 p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
          <label className="flex items-center gap-2 cursor-pointer text-slate-200">
            <input
              type="checkbox"
              checked={draft.heroMatrixEnabled}
              onChange={(e) =>
                setDraft((d) => ({ ...d, heroMatrixEnabled: e.target.checked }))
              }
            />
            <span>Enable Matrix Digital Rain</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-slate-200">
            <input
              type="checkbox"
              checked={draft.heroCircuitEnabled}
              onChange={(e) =>
                setDraft((d) => ({ ...d, heroCircuitEnabled: e.target.checked }))
              }
            />
            <span>Enable Symmetrical Circuit Patterns</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-slate-200">
            <input
              type="checkbox"
              checked={draft.heroNodesEnabled}
              onChange={(e) =>
                setDraft((d) => ({ ...d, heroNodesEnabled: e.target.checked }))
              }
            />
            <span>Enable Glowing Circuit Nodes</span>
          </label>
        </div>
      </div>

      {/* Group 1: Profile Portrait Holo Shimmer & Frame */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-white">
            <Sparkles className="w-4 h-4 text-[#A3E635]" />
            <span>PROFILE PICTURE HOLO SHIMMER & FRAME</span>
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 cursor-pointer text-emerald-300 font-semibold">
            <input
              type="checkbox"
              checked={draft.profileHoloShimmer}
              onChange={(e) =>
                setDraft((d) => ({ ...d, profileHoloShimmer: e.target.checked }))
              }
            />
            <span>Enable Holo Shimmer</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <ColorField
            label="Holo Shimmer Tint"
            value={draft.profileShimmerColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, profileShimmerColor: hex }))
            }
          />
          <ColorField
            label="Portrait Border Color"
            value={draft.profileBorderColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, profileBorderColor: hex }))
            }
          />

          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Shimmer Sweep Speed
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['slow', 'medium', 'fast'] as ShimmerSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, profileShimmerSpeed: spd }))
                  }
                  className={`py-1.5 rounded-lg capitalize font-mono cursor-pointer ${
                    draft.profileShimmerSpeed === spd
                      ? 'bg-[#A3E635] text-[#080E19] font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Portrait Frame Shape
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'rounded', label: 'Rounded' },
                  { id: 'circle', label: 'Circle' },
                  { id: 'cyber-chamfer', label: 'Chamfer' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      profileFrameStyle: opt.id as ProfileFrameStyle,
                    }))
                  }
                  className={`py-1.5 rounded-lg font-mono cursor-pointer ${
                    draft.profileFrameStyle === opt.id
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Portrait Ambient Glow
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['none', 'subtle', 'intense'] as ProfileBorderGlow[]).map((glow) => (
                <button
                  key={glow}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, profileBorderGlow: glow }))
                  }
                  className={`py-1.5 rounded-lg capitalize font-mono cursor-pointer ${
                    draft.profileBorderGlow === glow
                      ? 'bg-[#A3E635] text-[#080E19] font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {glow}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Group 2: Section & Card Borders, Hover Colors & Transitions */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 font-bold text-white border-b border-slate-800 pb-3">
          <Square className="w-4 h-4 text-cyan-400" />
          <span>HOVER SECTIONS, BORDER COLORS & TRANSITIONS</span>
        </div>

        {/* Hover Transition Live Test Card */}
        <div className="fx-card rounded-xl bg-[#111F33] border p-4 cursor-default">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-bold text-white">
              Interactive Hover Border & Transition Sample
            </span>
            <span className="text-[10px] font-mono text-cyan-300">
              {draft.borderTransitionStyle} ({draft.borderTransitionSpeed})
            </span>
          </div>
          <p className="text-xs font-sans text-slate-300">
            Hover over this box to test card resting border, hover border color, elevation lift, and diagonal shimmer sweep.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <ColorField
            label="Card Resting Border"
            value={draft.cardBorderColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, cardBorderColor: hex }))
            }
          />
          <ColorField
            label="Hover Section / Card Border"
            value={draft.hoverBorderColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, hoverBorderColor: hex }))
            }
          />
          <ColorField
            label="Site Primary Accent"
            value={draft.accentPrimaryColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, accentPrimaryColor: hex }))
            }
          />
          <ColorField
            label="Site Secondary Accent"
            value={draft.accentSecondaryColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, accentSecondaryColor: hex }))
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Border Hover Transition Style
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'smooth', label: 'Smooth' },
                  { id: 'glow-pulse', label: 'Glow Pulse' },
                  { id: 'shimmer-sweep', label: 'Shimmer Sweep' },
                  { id: 'lift-glow', label: 'Lift + Dual Glow' },
                  { id: 'instant', label: 'Instant Snap' },
                ] as const
              ).map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      borderTransitionStyle: fx.id as BorderTransitionStyle,
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg font-mono cursor-pointer ${
                    draft.borderTransitionStyle === fx.id
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {fx.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Transition Speed
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['fast', 'normal', 'slow'] as BorderTransitionSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, borderTransitionSpeed: spd }))
                  }
                  className={`py-1.5 rounded-lg capitalize font-mono cursor-pointer ${
                    draft.borderTransitionSpeed === spd
                      ? 'bg-[#A3E635] text-[#080E19] font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-center">
          <div className="lg:col-span-2 flex flex-wrap items-center gap-5 p-3 rounded-xl bg-slate-950/90 border border-slate-800">
            <label className="flex items-center gap-2 cursor-pointer text-slate-200">
              <input
                type="checkbox"
                checked={draft.cardHoverLift}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, cardHoverLift: e.target.checked }))
                }
              />
              <span>Subtle Card Elevation Lift on Hover</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-slate-200">
              <input
                type="checkbox"
                checked={draft.sectionShimmerOnHover}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    sectionShimmerOnHover: e.target.checked,
                  }))
                }
              />
              <span>Diagonal Light Sweep on Card Hover</span>
            </label>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Hero Grid / Dot Overlay</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['grid', 'dots', 'clean'] as BackgroundPatternStyle[]).map((pat) => (
                <button
                  key={pat}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, backgroundPattern: pat }))
                  }
                  className={`py-1.5 rounded-lg capitalize font-mono cursor-pointer ${
                    draft.backgroundPattern === pat
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {pat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions: Reset to Defaults, Restore Previous Theme, Save Changes */}
      <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleReset()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-rose-300 hover:border-rose-500/40 cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleRestorePrevious}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/60 cursor-pointer disabled:opacity-40"
          >
            <History className="w-3.5 h-3.5" />
            <span>Restore Previous Theme</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-bold cursor-pointer disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
};
