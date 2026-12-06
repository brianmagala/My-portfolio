import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Brush,
  Check,
  ChevronDown,
  ChevronUp,
  Eraser,
  Eye,
  Monitor,
  Move,
  RotateCcw,
  Scissors,
  Sliders,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  PortraitAlignMode,
  PortraitFrameShape,
  PortraitPresetId,
  PortraitSizeMode,
  PortraitStudioSettings,
} from '../types';
import {
  DEFAULT_PORTRAIT_STUDIO,
  useSiteConfig,
} from '../context/SiteConfigContext';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { CyberPortraitFrame } from './CyberPortraitFrame';
import { MatrixCyberBackground } from './MatrixCyberBackground';
import {
  compositeCutoutPreview,
  exportFramedPortraitDataUrl,
  loadImageElement,
  performExternalSegmentation,
  performLocalPortraitSegmentation,
  SegmentationResult,
} from '../utils/portraitSegmentation';

interface PortraitStudioTabProps {
  onFeedback: (feedback: { type: 'success' | 'error'; message: string }) => void;
}

interface PortraitPreset {
  id: PortraitPresetId;
  name: string;
  primaryNeonColor: string;
  secondaryAccentColor: string;
  bgColor: string;
  glowIntensity: number;
  rimLightIntensity: number;
}

const PORTRAIT_PRESETS: PortraitPreset[] = [
  {
    id: 'cyber-cyan',
    name: 'Cyber Cyan & Lime',
    primaryNeonColor: '#22D3EE',
    secondaryAccentColor: '#A3E635',
    bgColor: '#080E19',
    glowIntensity: 52,
    rimLightIntensity: 24,
  },
  {
    id: 'matrix-green',
    name: 'Matrix Green',
    primaryNeonColor: '#00FF41',
    secondaryAccentColor: '#00E5FF',
    bgColor: '#020604',
    glowIntensity: 64,
    rimLightIntensity: 48,
  },
  {
    id: 'htb-green',
    name: 'Hack The Box Green',
    primaryNeonColor: '#9FEF00',
    secondaryAccentColor: '#00FF9C',
    bgColor: '#070D0A',
    glowIntensity: 66,
    rimLightIntensity: 46,
  },
  {
    id: 'neon-blue',
    name: 'Neon Blue',
    primaryNeonColor: '#3B82F6',
    secondaryAccentColor: '#22D3EE',
    bgColor: '#050A18',
    glowIntensity: 64,
    rimLightIntensity: 42,
  },
  {
    id: 'dark-obsidian',
    name: 'Dark Obsidian',
    primaryNeonColor: '#A3E635',
    secondaryAccentColor: '#8B5CF6',
    bgColor: '#05070C',
    glowIntensity: 48,
    rimLightIntensity: 32,
  },
];

const SHAPE_OPTIONS: Array<{
  id: PortraitFrameShape;
  label: string;
  badge?: string;
  description: string;
}> = [
  {
    id: 'card',
    label: 'Card',
    badge: 'Default',
    description: '4:5 portrait card with corner brackets & nameplate',
  },
  {
    id: 'arch',
    label: 'Arch',
    description: 'Soft arched crown with crisp university pill strip',
  },
  {
    id: 'circle',
    label: 'Circle',
    description: 'Minimalist circular emblem with thin accent ring',
  },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ENDPOINT_STORAGE_KEY = 'portrait_bg_removal_endpoint_v1';

const ColorInput: React.FC<{
  label: string;
  value: string;
  onChange: (hex: string) => void;
}> = ({ label, value, onChange }) => {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);

  const handleText = (raw: string) => {
    setText(raw);
    const norm = raw.trim().startsWith('#') ? raw.trim() : `#${raw.trim()}`;
    if (HEX_COLOR_RE.test(norm)) {
      onChange(norm.toUpperCase());
    }
  };

  return (
    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
      <label className="block text-[11px] font-mono text-slate-300">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={HEX_COLOR_RE.test(value) ? value : '#22D3EE'}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            setText(next);
            onChange(next);
          }}
          className="w-9 h-8 rounded border border-slate-700 bg-transparent cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={text}
          maxLength={7}
          onChange={(e) => handleText(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
    </div>
  );
};

const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, unit = '', onChange }) => (
  <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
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

export const PortraitStudioTab: React.FC<PortraitStudioTabProps> = ({
  onFeedback,
}) => {
  const {
    themeConfig,
    portraitConfig,
    hasRemotePortrait,
    lastPortraitSyncedAt,
    updatePortraitConfig,
    updateThemeConfig,
    resetPortraitConfig,
  } = useSiteConfig();
  const { avatarUrl, uploadAvatar, resetAvatar } = useProfilePicture();

  const [draft, setDraft] = useState<PortraitStudioSettings>(portraitConfig);
  const [draftHoloShimmer, setDraftHoloShimmer] = useState<boolean>(
    themeConfig.profileHoloShimmer
  );
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Staged photo / optional cutout state
  const [stagedSourceUrl, setStagedSourceUrl] = useState<string | null>(null);
  const [stagedCutoutUrl, setStagedCutoutUrl] = useState<string | null>(null);
  const [maskCanvas, setMaskCanvas] = useState<HTMLCanvasElement | null>(null);
  const [sensitivity, setSensitivity] = useState<number>(48);
  const [segInfo, setSegInfo] = useState<Omit<
    SegmentationResult,
    'cutoutDataUrl' | 'maskCanvas'
  > | null>(null);
  const [isSegmenting, setIsSegmenting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Brush refinement state (Advanced)
  const [showBrushEditor, setShowBrushEditor] = useState(false);
  const [brushMode, setBrushMode] = useState<'erase' | 'restore'>('erase');
  const [brushSize, setBrushSize] = useState<number>(22);
  const brushCanvasRef = useRef<HTMLCanvasElement>(null);
  const isPaintingRef = useRef(false);

  // Drag-to-reposition crop pad
  const [isDraggingPan, setIsDraggingPan] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null>(null);

  // Optional external segmentation service URL
  const envEndpoint =
    (import.meta.env.VITE_BG_REMOVAL_ENDPOINT as string | undefined) || '';
  const [customEndpoint, setCustomEndpoint] = useState<string>(() => {
    try {
      return localStorage.getItem(ENDPOINT_STORAGE_KEY) || envEndpoint;
    } catch {
      return envEndpoint;
    }
  });
  const [showEndpointInput, setShowEndpointInput] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(portraitConfig);
  }, [portraitConfig]);

  useEffect(() => {
    setDraftHoloShimmer(themeConfig.profileHoloShimmer);
  }, [themeConfig.profileHoloShimmer]);

  const activeSourceForCutout = stagedSourceUrl || avatarUrl;
  const activePreviewAvatar =
    draft.cutoutEnabled && stagedCutoutUrl
      ? stagedCutoutUrl
      : stagedSourceUrl || avatarUrl;

  const handleSaveEndpoint = (nextUrl: string) => {
    setCustomEndpoint(nextUrl);
    try {
      localStorage.setItem(ENDPOINT_STORAGE_KEY, nextUrl);
    } catch {
      // ignore storage errors
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      onFeedback({
        type: 'error',
        message: 'Please select a PNG, JPG, or WEBP portrait photograph.',
      });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      onFeedback({
        type: 'error',
        message: 'Image exceeds 20MB limit. Choose a smaller file.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = String(e.target?.result || '');
      if (!dataUrl) return;
      setStagedSourceUrl(dataUrl);
      setStagedCutoutUrl(null);
      setMaskCanvas(null);
      setSegInfo(null);
      setDraft((d) => ({
        ...d,
        cutoutEnabled: false,
        portraitZoom: 100,
        portraitOffsetX: 0,
        portraitOffsetY: 0,
      }));
      onFeedback({
        type: 'success',
        message:
          'Photo loaded into live preview. Adjust framing or click Save Changes to publish.',
      });
    };
    reader.readAsDataURL(file);
  };

  const runBackgroundRemoval = async (mode: 'auto' | 'vignette' | 'external') => {
    setIsSegmenting(true);
    try {
      let result: SegmentationResult;

      if (mode === 'external') {
        if (!customEndpoint.trim()) {
          throw new Error(
            'No external segmentation endpoint URL configured. Configure one below or use Automatic Edge Cutout / Studio Vignette.'
          );
        }
        result = await performExternalSegmentation(
          activeSourceForCutout,
          customEndpoint
        );
      } else {
        result = await performLocalPortraitSegmentation(activeSourceForCutout, {
          sensitivity,
          featherPx: draft.edgeFeather,
          mode,
        });
      }

      setMaskCanvas(result.maskCanvas);
      setStagedCutoutUrl(result.cutoutDataUrl);
      setSegInfo({
        removedRatio: result.removedRatio,
        confidence: result.confidence,
        method: result.method,
        message: result.message,
      });
      setDraft((d) => ({ ...d, cutoutEnabled: true }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Background isolation failed.';
      setSegInfo({
        removedRatio: 0,
        confidence: 'low',
        method: 'auto-edge-flood',
        message: `${msg} Falling back cleanly without altering your face.`,
      });
      onFeedback({ type: 'error', message: msg });
    } finally {
      setIsSegmenting(false);
    }
  };

  useEffect(() => {
    if (!maskCanvas || !draft.cutoutEnabled) return;
    let cancelled = false;
    void compositeCutoutPreview(
      activeSourceForCutout,
      maskCanvas,
      draft.edgeFeather
    ).then((url) => {
      if (!cancelled) setStagedCutoutUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [activeSourceForCutout, draft.cutoutEnabled, draft.edgeFeather, maskCanvas]);

  const redrawBrushCanvas = async () => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previewSrc =
      draft.cutoutEnabled && stagedCutoutUrl
        ? stagedCutoutUrl
        : activeSourceForCutout;
    const img = await loadImageElement(previewSrc);
    canvas.width = 280;
    canvas.height = 280;

    for (let y = 0; y < 280; y += 14) {
      for (let x = 0; x < 280; x += 14) {
        ctx.fillStyle = ((x + y) / 14) % 2 === 0 ? '#0F172A' : '#1E293B';
        ctx.fillRect(x, y, 14, 14);
      }
    }
    ctx.drawImage(img, 0, 0, 280, 280);
  };

  useEffect(() => {
    if (showBrushEditor) {
      void redrawBrushCanvas();
    }
  }, [showBrushEditor, stagedCutoutUrl, stagedSourceUrl, draft.cutoutEnabled]);

  const applyBrushStroke = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return;

    let targetMask = maskCanvas;
    if (!targetMask) {
      targetMask = document.createElement('canvas');
      targetMask.width = 320;
      targetMask.height = 320;
      const tCtx = targetMask.getContext('2d');
      if (tCtx) {
        tCtx.fillStyle = '#FFFFFF';
        tCtx.fillRect(0, 0, 320, 320);
      }
      setMaskCanvas(targetMask);
    }

    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const mx = nx * targetMask.width;
    const my = ny * targetMask.height;
    const mr = (brushSize / 280) * targetMask.width;

    const mCtx = targetMask.getContext('2d');
    if (!mCtx) return;

    mCtx.save();
    mCtx.globalCompositeOperation =
      brushMode === 'erase' ? 'destination-out' : 'source-over';
    const grad = mCtx.createRadialGradient(mx, my, mr * 0.25, mx, my, mr);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    mCtx.fillStyle = grad;
    mCtx.beginPath();
    mCtx.arc(mx, my, mr, 0, Math.PI * 2);
    mCtx.fill();
    mCtx.restore();

    const updated = await compositeCutoutPreview(
      activeSourceForCutout,
      targetMask,
      draft.edgeFeather
    );
    setStagedCutoutUrl(updated);
    setDraft((d) => ({ ...d, cutoutEnabled: true }));
  };

  const applyPreset = (preset: PortraitPreset) => {
    setDraft((prev) => ({
      ...prev,
      primaryNeonColor: preset.primaryNeonColor,
      secondaryAccentColor: preset.secondaryAccentColor,
      bgColor: preset.bgColor,
      glowIntensity: preset.glowIntensity,
      rimLightIntensity: preset.rimLightIntensity,
    }));
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      if (stagedSourceUrl || (draft.cutoutEnabled && stagedCutoutUrl)) {
        const bakedUrl = await exportFramedPortraitDataUrl({
          sourceSrc: activeSourceForCutout,
          maskCanvas: draft.cutoutEnabled ? maskCanvas : null,
          zoom: 100,
          offsetX: 0,
          offsetY: 0,
          subjectScale: 100,
          edgeFeather: draft.edgeFeather,
        });
        const ok = await uploadAvatar(bakedUrl);
        if (!ok) throw new Error('Failed to save processed portrait image.');
        setStagedSourceUrl(null);
        setStagedCutoutUrl(null);
        setMaskCanvas(null);
      }

      await updatePortraitConfig(draft);

      if (draftHoloShimmer !== themeConfig.profileHoloShimmer) {
        await updateThemeConfig({
          ...themeConfig,
          profileHoloShimmer: draftHoloShimmer,
        });
      }

      onFeedback({
        type: 'success',
        message: 'Portrait Studio settings saved and published.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to save portrait studio.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setIsSaving(true);
    try {
      setDraft(DEFAULT_PORTRAIT_STUDIO);
      await resetPortraitConfig();
      onFeedback({
        type: 'success',
        message: 'Portrait Studio restored to calm 4:5 Card defaults.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to reset portrait studio.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemovePhoto = async () => {
    setIsSaving(true);
    try {
      await resetAvatar();
      setStagedSourceUrl(null);
      setStagedCutoutUrl(null);
      setMaskCanvas(null);
      setSegInfo(null);
      setDraft((d) => ({
        ...d,
        cutoutEnabled: false,
        portraitZoom: DEFAULT_PORTRAIT_STUDIO.portraitZoom,
        portraitOffsetX: DEFAULT_PORTRAIT_STUDIO.portraitOffsetX,
        portraitOffsetY: DEFAULT_PORTRAIT_STUDIO.portraitOffsetY,
      }));
      onFeedback({
        type: 'success',
        message: 'Custom photo removed and default portrait restored.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not reset photo.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const previewPadShapeClass =
    draft.frameShape === 'circle'
      ? 'w-36 h-36 rounded-full'
      : draft.frameShape === 'arch'
      ? 'w-32 aspect-[4/5] rounded-t-full rounded-b-lg'
      : 'w-32 aspect-[4/5] rounded-xl';

  return (
    <div className="space-y-6">
      {/* Studio Header & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#22D3EE]" />
            <h3 className="text-sm font-bold text-white">
              PORTRAIT STUDIO &amp; FRAME CUSTOMIZER
            </h3>
          </div>
          <p className="text-[11px] font-sans text-slate-400 mt-0.5">
            {hasRemotePortrait
              ? `Firestore Live (${lastPortraitSyncedAt || 'synced'})`
              : 'Using built-in 4:5 Portrait Card defaults'}{' '}
            · Choose Card, Arch, or Circle framing, adjust crop, border glow &amp; motion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleResetDefaults()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-slate-500 text-xs text-slate-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveChanges()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? 'Publishing...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* LIVE PREVIEW STAGE */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/85 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Live Hero Portrait Preview
            </span>
          </div>

          <div className="inline-flex items-center rounded-lg bg-slate-950 border border-slate-800 p-1">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                previewViewport === 'desktop'
                  ? 'bg-[#A3E635] text-[#080E19] font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                previewViewport === 'mobile'
                  ? 'bg-[#A3E635] text-[#080E19] font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div className="flex justify-center">
          <div
            className={`relative overflow-hidden rounded-xl border border-slate-700/80 transition-all duration-300 ${
              previewViewport === 'mobile'
                ? 'w-[310px] min-h-[410px] px-4 py-6'
                : 'w-full min-h-[300px] px-6 py-7'
            }`}
          >
            <MatrixCyberBackground
              themeOverride={themeConfig}
              compactMode={previewViewport === 'mobile'}
            />

            <div
              className={`relative z-10 h-full flex ${
                previewViewport === 'mobile'
                  ? 'flex-col items-center text-center gap-5'
                  : 'flex-row items-center justify-between gap-6'
              }`}
            >
              <div
                className={
                  previewViewport === 'mobile'
                    ? 'order-2 space-y-1.5'
                    : 'space-y-2 max-w-md'
                }
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#22D3EE] block">
                  Kabale University · Computer Science
                </span>
                <div className="text-base sm:text-xl font-extrabold text-white tracking-tight">
                  BRIAN SEMAKULA MAGALA
                </div>
                <div
                  className="text-xs font-bold"
                  style={{ color: draft.secondaryAccentColor }}
                >
                  Learning. Building. Securing. Growing.
                </div>
                <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                  Computer Science student passionate about cybersecurity, ethical hacking &amp; networking.
                </p>
              </div>

              <div
                className={
                  previewViewport === 'mobile' ? 'order-1' : 'shrink-0'
                }
              >
                <CyberPortraitFrame
                  portraitOverride={draft}
                  themeOverride={{
                    ...themeConfig,
                    profileHoloShimmer: draftHoloShimmer,
                  }}
                  avatarOverride={activePreviewAvatar}
                  compactSizePx={previewViewport === 'mobile' ? 185 : 220}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: SHAPE SWITCHER (Card / Arch / Circle) */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            1. Frame Shape
          </h4>
          <span className="text-[11px] font-sans text-slate-400">
            Applies to the Hero portrait as well as Navbar &amp; About thumbnails
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SHAPE_OPTIONS.map((opt) => {
            const selected = draft.frameShape === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setDraft((d) => ({ ...d, frameShape: opt.id }))
                }
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                  selected
                    ? 'bg-slate-800/95 border-[#22D3EE] shadow-[0_0_20px_-6px_rgba(34,211,238,0.4)]'
                    : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                }`}
              >
                {/* Mini geometric shape icon */}
                <div
                  style={{
                    borderColor: selected ? draft.primaryNeonColor : '#475569',
                  }}
                  className={`shrink-0 border-2 bg-slate-900 ${
                    opt.id === 'circle'
                      ? 'w-10 h-10 rounded-full'
                      : opt.id === 'arch'
                      ? 'w-9 h-11 rounded-t-full rounded-b-md'
                      : 'w-9 h-11 rounded-lg'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">
                      {opt.label}
                    </span>
                    {opt.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-[#A3E635]/15 text-[#A3E635] text-[9px] font-mono uppercase">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-sans text-slate-400 mt-0.5 leading-snug">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: PHOTO UPLOAD, ZOOM & POSITION */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            2. Photo &amp; Framing
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-[#A3E635]/60 text-[#A3E635] hover:bg-[#A3E635]/10 text-xs font-semibold cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {stagedSourceUrl ? 'Replace Staged Photo' : 'Upload / Replace Photo'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleRemovePhoto()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-rose-500/40 text-rose-300 hover:bg-rose-950/50 text-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Restore Default Photo</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Interactive Drag Pad */}
          <div className="md:col-span-4 p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span className="flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-cyan-400" />
                Drag to Reframe
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    portraitZoom: 100,
                    portraitOffsetX: 0,
                    portraitOffsetY: 0,
                    subjectScale: 100,
                  }))
                }
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Center
              </button>
            </div>

            <div
              onPointerDown={(e) => {
                setIsDraggingPan(true);
                dragStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  ox: draft.portraitOffsetX,
                  oy: draft.portraitOffsetY,
                };
              }}
              onPointerMove={(e) => {
                if (!isDraggingPan || !dragStartRef.current) return;
                const dx = ((e.clientX - dragStartRef.current.x) / 140) * 50;
                const dy = ((e.clientY - dragStartRef.current.y) / 140) * 50;
                setDraft((d) => ({
                  ...d,
                  portraitOffsetX: Math.max(
                    -50,
                    Math.min(50, Math.round(dragStartRef.current!.ox + dx))
                  ),
                  portraitOffsetY: Math.max(
                    -50,
                    Math.min(50, Math.round(dragStartRef.current!.oy + dy))
                  ),
                }));
              }}
              onPointerUp={() => {
                setIsDraggingPan(false);
                dragStartRef.current = null;
              }}
              onPointerLeave={() => {
                setIsDraggingPan(false);
                dragStartRef.current = null;
              }}
              className={`relative mx-auto ${previewPadShapeClass} border-2 border-dashed border-[#22D3EE]/60 overflow-hidden cursor-grab active:cursor-grabbing touch-none`}
              style={{ backgroundColor: draft.bgColor }}
            >
              <img
                src={activePreviewAvatar}
                alt="Crop position target"
                draggable={false}
                style={{
                  transform: `translate(${draft.portraitOffsetX}%, ${draft.portraitOffsetY}%) scale(${(
                    (draft.portraitZoom / 100) *
                    (draft.subjectScale / 100)
                  ).toFixed(2)})`,
                  transformOrigin: 'center 22%',
                }}
                className="w-full h-full object-cover object-[50%_16%] pointer-events-none select-none"
              />
            </div>
          </div>

          {/* Core Sliders: Zoom, Offset X, Offset Y */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              label="Zoom"
              value={draft.portraitZoom}
              min={100}
              max={240}
              unit="%"
              onChange={(v) => setDraft((d) => ({ ...d, portraitZoom: v }))}
            />
            <SliderControl
              label="Horizontal Offset"
              value={draft.portraitOffsetX}
              min={-50}
              max={50}
              unit="%"
              onChange={(v) => setDraft((d) => ({ ...d, portraitOffsetX: v }))}
            />
            <SliderControl
              label="Vertical Offset"
              value={draft.portraitOffsetY}
              min={-50}
              max={50}
              unit="%"
              onChange={(v) => setDraft((d) => ({ ...d, portraitOffsetY: v }))}
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: BORDER, GLOW, LIGHTING & CALM ANIMATION */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            3. Border, Glow &amp; Motion
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <ColorInput
            label="Primary Border Color"
            value={draft.primaryNeonColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, primaryNeonColor: hex }))
            }
          />
          <ColorInput
            label="Secondary Accent Color"
            value={draft.secondaryAccentColor}
            onChange={(hex) =>
              setDraft((d) => ({ ...d, secondaryAccentColor: hex }))
            }
          />
          <SliderControl
            label="Glow Intensity"
            value={draft.glowIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => setDraft((d) => ({ ...d, glowIntensity: v }))}
          />
          <SliderControl
            label="Border Thickness"
            value={draft.ringThickness}
            min={1}
            max={6}
            unit="px"
            onChange={(v) => setDraft((d) => ({ ...d, ringThickness: v }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch text-xs">
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <label className="block text-[11px] font-mono text-slate-300">
              Portrait Size
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['compact', 'standard', 'large'] as PortraitSizeMode[]).map(
                (size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, portraitSize: size }))
                    }
                    className={`py-1.5 rounded text-[11px] font-mono capitalize cursor-pointer ${
                      draft.portraitSize === size
                        ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-200 font-bold'
                        : 'bg-slate-900 border border-slate-700 text-slate-400'
                    }`}
                  >
                    {size}
                  </button>
                )
              )}
            </div>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800 cursor-pointer">
            <div>
              <div className="text-slate-200 font-semibold">
                Calm Glow &amp; Hover Lift
              </div>
              <div className="text-[10px] font-sans text-slate-400">
                Subtle breathing aura &amp; gentle lift
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.animationEnabled}
              onChange={(e) =>
                setDraft((d) => ({ ...d, animationEnabled: e.target.checked }))
              }
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800 cursor-pointer">
            <div>
              <div className="text-slate-200 font-semibold">
                Holo Shimmer Lighting
              </div>
              <div className="text-[10px] font-sans text-slate-400">
                Optional diagonal prism highlight
              </div>
            </div>
            <input
              type="checkbox"
              checked={draftHoloShimmer}
              onChange={(e) => setDraftHoloShimmer(e.target.checked)}
            />
          </label>
        </div>
      </div>

      {/* SECTION 4: COLLAPSIBLE ADVANCED DRAWER */}
      <div className="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-900/90 transition-colors cursor-pointer"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Advanced Controls
            </div>
            <div className="text-[11px] font-sans text-slate-400">
              Background cutout tools, color presets, backdrop color, hero column alignment &amp; Circle-mode rings
            </div>
          </div>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </button>

        {showAdvanced && (
          <div className="p-4 sm:p-5 pt-2 border-t border-slate-800 space-y-6">
            {/* Presets & Backdrop */}
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                Color Presets &amp; Backdrop
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {PORTRAIT_PRESETS.map((preset) => {
                  const active =
                    draft.primaryNeonColor.toUpperCase() ===
                      preset.primaryNeonColor &&
                    draft.bgColor.toUpperCase() === preset.bgColor;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-slate-800 border-[#A3E635]'
                          : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {preset.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {preset.primaryNeonColor}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-3 h-3 rounded-full border border-white/25"
                          style={{ backgroundColor: preset.primaryNeonColor }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-white/25"
                          style={{ backgroundColor: preset.secondaryAccentColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ColorInput
                  label="Backdrop Color"
                  value={draft.bgColor}
                  onChange={(hex) => setDraft((d) => ({ ...d, bgColor: hex }))}
                />
                <SliderControl
                  label="Subject Scale"
                  value={draft.subjectScale}
                  min={75}
                  max={135}
                  unit="%"
                  onChange={(v) => setDraft((d) => ({ ...d, subjectScale: v }))}
                />
                <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-mono text-slate-300">
                    Hero Column Alignment
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['left', 'center', 'right'] as PortraitAlignMode[]).map(
                      (pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({ ...d, portraitPosition: pos }))
                          }
                          className={`py-1.5 rounded text-[11px] font-mono capitalize cursor-pointer ${
                            draft.portraitPosition === pos
                              ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-200 font-bold'
                              : 'bg-slate-900 border border-slate-700 text-slate-400'
                          }`}
                        >
                          {pos}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Background Cutout / Segmentation Tools */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  <Scissors className="w-3.5 h-3.5 text-[#A3E635]" />
                  <span>Optional Subject Cutout &amp; Edge Refinement</span>
                </div>
                <span className="text-[11px] font-sans text-slate-500">
                  Original background works great in Card/Arch; use cutout only if isolating person
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isSegmenting}
                  onClick={() => void runBackgroundRemoval('auto')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>
                    {isSegmenting ? 'Isolating...' : 'Remove Background'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSegmenting}
                  onClick={() => void runBackgroundRemoval('vignette')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 text-xs cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Studio Vignette Fallback</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowBrushEditor((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                    showBrushEditor
                      ? 'bg-[#A3E635]/20 border-[#A3E635] text-[#A3E635]'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Brush className="w-3.5 h-3.5" />
                  <span>
                    {showBrushEditor
                      ? 'Hide Edge Brush'
                      : 'Refine Cutout Edges'}
                  </span>
                </button>

                {stagedCutoutUrl && (
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.cutoutEnabled}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          cutoutEnabled: e.target.checked,
                        }))
                      }
                    />
                    <span>Use Isolated Cutout</span>
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => setShowEndpointInput((v) => !v)}
                  className="text-[11px] font-mono text-cyan-400 hover:underline cursor-pointer ml-auto"
                >
                  {showEndpointInput
                    ? 'Hide External Endpoint'
                    : 'External Segmentation Endpoint'}
                </button>
              </div>

              {segInfo && (
                <div
                  className={`p-3 rounded-xl border text-xs font-sans flex items-start gap-2.5 ${
                    segInfo.confidence === 'high'
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                      : segInfo.confidence === 'moderate'
                      ? 'bg-cyan-950/50 border-cyan-500/40 text-cyan-200'
                      : 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] uppercase font-bold">
                      Cutout Confidence: {segInfo.confidence} · Method:{' '}
                      {segInfo.method} ({Math.round(segInfo.removedRatio * 100)}%
                      isolated)
                    </div>
                    <p>{segInfo.message}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SliderControl
                  label="Background Sensitivity"
                  value={sensitivity}
                  min={10}
                  max={95}
                  unit="%"
                  onChange={setSensitivity}
                />
                <SliderControl
                  label="Edge Feathering"
                  value={draft.edgeFeather}
                  min={0}
                  max={24}
                  unit="px"
                  onChange={(v) => setDraft((d) => ({ ...d, edgeFeather: v }))}
                />
                <SliderControl
                  label="Cutout Rim Light"
                  value={draft.rimLightIntensity}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) =>
                    setDraft((d) => ({ ...d, rimLightIntensity: v }))
                  }
                />
              </div>

              {showEndpointInput && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-mono text-slate-300">
                    Optional Proxy Segmentation Endpoint URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={customEndpoint}
                      onChange={(e) => handleSaveEndpoint(e.target.value)}
                      placeholder="https://your-proxy.example.com/remove-bg"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                    />
                    <button
                      type="button"
                      disabled={isSegmenting || !customEndpoint.trim()}
                      onClick={() => void runBackgroundRemoval('external')}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-xs font-mono cursor-pointer disabled:opacity-40"
                    >
                      Run Endpoint
                    </button>
                  </div>
                </div>
              )}

              {showBrushEditor && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-700 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBrushMode('erase')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                          brushMode === 'erase'
                            ? 'bg-rose-500/25 border border-rose-400 text-rose-200'
                            : 'bg-slate-900 border border-slate-700 text-slate-400'
                        }`}
                      >
                        <Eraser className="w-3.5 h-3.5" />
                        <span>Erase BG</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBrushMode('restore')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                          brushMode === 'restore'
                            ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border border-slate-700 text-slate-400'
                        }`}
                      >
                        <Brush className="w-3.5 h-3.5" />
                        <span>Restore Person</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">
                        Size: {brushSize}px
                      </span>
                      <input
                        type="range"
                        min={6}
                        max={48}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-24 accent-[#A3E635]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <canvas
                      ref={brushCanvasRef}
                      onPointerDown={(e) => {
                        isPaintingRef.current = true;
                        void applyBrushStroke(e);
                      }}
                      onPointerMove={(e) => {
                        if (isPaintingRef.current) void applyBrushStroke(e);
                      }}
                      onPointerUp={() => {
                        isPaintingRef.current = false;
                      }}
                      onPointerLeave={() => {
                        isPaintingRef.current = false;
                      }}
                      className="w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] rounded-xl border border-slate-700 cursor-crosshair touch-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Circle-only Legacy Ring & Cyber Effects */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  Circle Mode Ring &amp; Ambient Overlay Options
                </div>
                {draft.frameShape !== 'circle' && (
                  <span className="text-[11px] font-sans text-amber-300/90">
                    Active only when Frame Shape is set to Circle
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <SliderControl
                  label="Number of Rings"
                  value={draft.ringCount}
                  min={1}
                  max={5}
                  onChange={(v) => setDraft((d) => ({ ...d, ringCount: v }))}
                />
                <SliderControl
                  label="Ring Speed"
                  value={draft.ringSpeed}
                  min={10}
                  max={100}
                  unit="%"
                  onChange={(v) => setDraft((d) => ({ ...d, ringSpeed: v }))}
                />
                <SliderControl
                  label="Particle Speed"
                  value={draft.particleSpeed}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) =>
                    setDraft((d) => ({ ...d, particleSpeed: v }))
                  }
                />
                <SliderControl
                  label="Circle Matrix BG Rain"
                  value={draft.bgAnimationIntensity}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) =>
                    setDraft((d) => ({ ...d, bgAnimationIntensity: v }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <label className="block text-[11px] font-mono text-slate-300">
                    Primary Ring Direction
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['clockwise', 'counterclockwise'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({ ...d, ringDirection: dir }))
                        }
                        className={`px-2 py-1.5 rounded text-[11px] font-mono cursor-pointer ${
                          draft.ringDirection === dir
                            ? 'bg-[#A3E635] text-[#080E19] font-bold'
                            : 'bg-slate-900 border border-slate-700 text-slate-300'
                        }`}
                      >
                        {dir === 'clockwise' ? 'Clockwise' : 'Anticlockwise'}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800 cursor-pointer">
                  <span className="text-slate-200 font-semibold">
                    Show Security Perimeter Icons
                  </span>
                  <input
                    type="checkbox"
                    checked={draft.iconsVisible}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        iconsVisible: e.target.checked,
                      }))
                    }
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800 cursor-pointer">
                  <span className="text-slate-200 font-semibold">
                    Icon Glow Pulse Animation
                  </span>
                  <input
                    type="checkbox"
                    checked={draft.iconAnimationEnabled}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        iconAnimationEnabled: e.target.checked,
                      }))
                    }
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
