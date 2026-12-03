import React from 'react';
import {
  Award,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  CertificateEffect,
  CertificateItem,
  CertificateScreenTheme,
} from '../types';
import { ElectricBorder } from './ElectricBorder';
import { getDefaultScreenColorForTheme } from '../context/CertificatesContext';

interface CertificateCardFrameProps {
  certificate: CertificateItem;
  isAdmin?: boolean;
  isPreview?: boolean;
  confirmDeleteId?: string | null;
  onInspect?: (cert: CertificateItem) => void;
  onEdit?: (cert: CertificateItem) => void;
  onRequestDelete?: (id: string) => void;
  onConfirmDelete?: (id: string) => void;
  onCancelDelete?: () => void;
}

const SCREEN_THEME_MIX: Record<
  CertificateScreenTheme,
  { bgStrength: string; deepStrength: string; baseDark: string }
> = {
  'matrix-green': { bgStrength: '12%', deepStrength: '7%', baseDark: '#03080D' },
  'cyber-cyan': { bgStrength: '12%', deepStrength: '7%', baseDark: '#040A12' },
  'gold-obsidian': { bgStrength: '13%', deepStrength: '8%', baseDark: '#090704' },
  'stealth-dark': { bgStrength: '7%', deepStrength: '4%', baseDark: '#070A11' },
};

function hasEffect(effects: CertificateEffect[], target: CertificateEffect): boolean {
  return effects.includes(target);
}

function getLightningMetrics(speed: CertificateItem['lightningSpeed']) {
  switch (speed) {
    case 'subtle':
      return { ebSpeed: 0.7, ebChaos: 0.08 };
    case 'high-voltage':
      return { ebSpeed: 1.9, ebChaos: 0.2 };
    case 'medium':
    default:
      return { ebSpeed: 1.2, ebChaos: 0.13 };
  }
}

export function buildCertificateColorVars(certificate: CertificateItem): React.CSSProperties {
  const themeMix =
    SCREEN_THEME_MIX[certificate.screenTheme] || SCREEN_THEME_MIX['matrix-green'];
  const resolvedScreen =
    certificate.screenColor || getDefaultScreenColorForTheme(certificate.screenTheme);

  return {
    '--cert-border': certificate.borderColor || '#FACC15',
    '--cert-lightning': certificate.lightningColor || '#FFD700',
    '--cert-screen': resolvedScreen,
    '--cert-screen-bg': `color-mix(in srgb, ${resolvedScreen} ${themeMix.bgStrength}, ${themeMix.baseDark})`,
    '--cert-screen-deep': `color-mix(in srgb, ${resolvedScreen} ${themeMix.deepStrength}, #02050A)`,
    '--cert-screen-border': `color-mix(in srgb, ${resolvedScreen} 46%, transparent)`,
    '--cert-screen-border-soft': `color-mix(in srgb, ${resolvedScreen} 26%, transparent)`,
    '--cert-screen-glow': `color-mix(in srgb, ${resolvedScreen} 26%, transparent)`,
    '--cert-screen-tint': `color-mix(in srgb, ${resolvedScreen} 14%, transparent)`,
  } as React.CSSProperties;
}

export const CertificateCardFrame: React.FC<CertificateCardFrameProps> = ({
  certificate,
  isAdmin = false,
  isPreview = false,
  confirmDeleteId = null,
  onInspect,
  onEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) => {
  const { ebSpeed, ebChaos } = getLightningMetrics(certificate.lightningSpeed);
  const effects = certificate.effects || [];
  const useElectricBorder =
    certificate.overlayType === 'lightning' &&
    (certificate.lightningStyle === 'perimeter' ||
      certificate.lightningStyle === 'storm-bolts');

  const cardVars = buildCertificateColorVars(certificate);

  const hoverLevitateClass = hasEffect(effects, 'hover-levitate')
    ? 'hover:-translate-y-1.5 transition-transform duration-300'
    : 'transition-all duration-300';

  const borderShadowClass =
    certificate.overlayType === 'border-shadow'
      ? 'shadow-[0_0_28px_var(--cert-border),0_0_60px_-14px_var(--cert-border)] hover:shadow-[0_0_40px_var(--cert-border)]'
      : 'shadow-[0_0_18px_-4px_var(--cert-border)] hover:shadow-[0_0_32px_var(--cert-border)]';

  const cardInner = (
    <div
      style={cardVars}
      className={`relative rounded-2xl border-2 border-[var(--cert-border)] overflow-hidden bg-[linear-gradient(135deg,var(--cert-screen-bg),var(--cert-screen-deep))] ${borderShadowClass} ${hoverLevitateClass} flex flex-col justify-between h-full group`}
    >
      {/* Holographic Shimmer Overlay */}
      {certificate.overlayType === 'holo-shimmer' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          <div className="cert-holo-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute inset-0 border border-[var(--cert-border)]/40 rounded-2xl" />
        </div>
      )}

      {/* Lightning Overlay: Storm Bolts or Corner Arcs */}
      {certificate.overlayType === 'lightning' &&
        (certificate.lightningStyle === 'storm-bolts' ||
          certificate.lightningStyle === 'corner-arcs') && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            {/* Top-Left Electric Arc */}
            <svg
              viewBox="0 0 80 80"
              className="cert-lightning-bolt absolute top-1 left-1 w-14 h-14 opacity-85"
              fill="none"
            >
              <path
                d="M4 34 L18 22 L14 14 L32 4 M6 18 L24 12"
                stroke={certificate.lightningColor}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Top-Right Lightning Bolt */}
            <svg
              viewBox="0 0 80 80"
              className="cert-lightning-bolt absolute top-1 right-1 w-14 h-14 opacity-90"
              fill="none"
            >
              <path
                d="M46 6 L34 28 L46 28 L30 56"
                stroke={certificate.lightningColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M64 12 L52 24 L60 30 L48 44"
                stroke={certificate.lightningColor}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Extra Storm Bolts across edges for storm-bolts mode */}
            {certificate.lightningStyle === 'storm-bolts' && (
              <>
                <svg
                  viewBox="0 0 120 40"
                  className="cert-lightning-bolt absolute bottom-2 left-3 w-24 h-8 opacity-75"
                  fill="none"
                >
                  <path
                    d="M2 24 L26 14 L34 26 L62 10 L76 22 L112 8"
                    stroke={certificate.lightningColor}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <svg
                  viewBox="0 0 60 60"
                  className="cert-lightning-bolt absolute bottom-1 right-2 w-12 h-12 opacity-80"
                  fill="none"
                >
                  <path
                    d="M52 14 L34 28 L44 34 L22 52"
                    stroke={certificate.lightningColor}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>
            )}
          </div>
        )}

      {/* Spark Corners Effect */}
      {hasEffect(effects, 'spark-corners') && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          <span className="absolute top-2 left-2 w-2 h-2 rounded-full bg-[var(--cert-lightning)] animate-ping" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--cert-border)] animate-pulse" />
          <span className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-[var(--cert-border)] animate-pulse" />
          <span className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-[var(--cert-lightning)] animate-ping" />
        </div>
      )}

      {/* Screen CRT Scanlines */}
      {hasEffect(effects, 'green-scanlines') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 cert-green-scanlines opacity-75"
        />
      )}

      {/* Top Certificate Screen Header Bar */}
      <div className="relative z-10 px-4 py-2.5 border-b border-[var(--cert-screen-border-soft)] bg-[var(--cert-screen-deep)]/90 text-[var(--cert-screen)] flex items-center justify-between gap-2 font-mono text-[11px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[var(--cert-screen)] animate-pulse shrink-0" />
          <span className="truncate font-bold uppercase tracking-wider">
            {certificate.issuer}
          </span>
          {certificate.featured && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[9px]">
              FEATURED
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {certificate.overlayType === 'lightning' && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/40 border border-[var(--cert-lightning)]/50 text-[9px] text-[var(--cert-lightning)]">
              <Zap className="w-2.5 h-2.5" />
              <span>HV</span>
            </span>
          )}
          {certificate.status !== 'Published' && (
            <span className="px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-500/40 text-amber-300 text-[9px]">
              {certificate.status.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* Certificate Display Screen Body */}
      <div className="relative z-10 p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        {/* Customizable Inner Certificate Screen Div */}
        <div
          onClick={() => !isPreview && onInspect?.(certificate)}
          className={`relative rounded-xl overflow-hidden border border-[var(--cert-screen-border)] bg-[var(--cert-screen-deep)] ${
            hasEffect(effects, 'phosphor-glow')
              ? 'shadow-[inset_0_0_32px_var(--cert-screen-glow),0_0_20px_var(--cert-screen-glow)]'
              : ''
          } ${!isPreview && onInspect ? 'cursor-pointer' : ''}`}
        >
          {/* HUD Corner Targeting Brackets */}
          {hasEffect(effects, 'hud-brackets') && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-2 z-20">
              <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[var(--cert-screen)] opacity-85" />
              <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[var(--cert-screen)] opacity-85" />
              <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[var(--cert-screen)] opacity-85" />
              <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[var(--cert-screen)] opacity-85" />
            </div>
          )}

          {/* Holographic Verification Seal */}
          {hasEffect(effects, 'holo-seal') && (
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--cert-screen-deep)]/95 border border-[var(--cert-screen-border)] text-[10px] font-mono text-[var(--cert-screen)] shadow-lg">
              <ShieldCheck className="w-3 h-3 text-[var(--cert-border)]" />
              <span>VERIFIED</span>
            </div>
          )}

          {certificate.imageDataUrl ? (
            <div className="relative aspect-[16/10] w-full bg-[var(--cert-screen-deep)] flex items-center justify-center p-2">
              <img
                src={certificate.imageDataUrl}
                alt={`${certificate.title} certificate from ${certificate.issuer}`}
                className="w-full h-full object-contain rounded-lg"
              />
              {/* Subtle custom color tint sheen over screen edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--cert-screen-tint),transparent_55%)]"
              />
            </div>
          ) : (
            <div className="aspect-[16/10] w-full p-5 flex flex-col items-center justify-center text-center bg-[linear-gradient(135deg,var(--cert-screen-bg),var(--cert-screen-deep))]">
              <div className="w-12 h-12 rounded-xl bg-[var(--cert-screen-tint)] border border-[var(--cert-border)] flex items-center justify-center text-[var(--cert-border)] mb-3 shadow-[0_0_18px_var(--cert-screen-glow)]">
                <Award className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--cert-screen)] opacity-90 mb-1">
                {certificate.issuer} // CREDENTIAL
              </span>
              <h4 className="text-sm sm:text-base font-bold text-white max-w-xs leading-snug">
                {certificate.title}
              </h4>
              {certificate.credentialId && (
                <span className="mt-2 px-2.5 py-0.5 rounded bg-black/40 border border-[var(--cert-screen-border)] text-[10px] font-mono text-[var(--cert-screen)]">
                  ID: {certificate.credentialId}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Certificate Metadata & Brian's Live Notes */}
        <div className="space-y-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-mono font-semibold text-[var(--cert-screen)]">
                {certificate.issuedDate || 'Active Certification Track'}
              </span>
              {certificate.credentialId && (
                <span className="text-[10px] font-mono text-slate-400">
                  #{certificate.credentialId}
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              {certificate.title}
            </h3>
          </div>

          {certificate.notes && (
            <div className="p-3 rounded-xl border border-[var(--cert-screen-border-soft)] bg-[var(--cert-screen-deep)]/90 text-slate-100 text-xs leading-relaxed">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--cert-screen)] mb-1">
                <FileText className="w-3 h-3" />
                <span>Admin Progress Notes</span>
              </div>
              <p className="font-sans text-xs sm:text-[13px] opacity-95">
                {certificate.notes}
              </p>
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        {!isPreview && (
          <div className="pt-3 border-t border-[var(--cert-screen-border-soft)] flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex items-center gap-2">
              {onInspect && (
                <button
                  type="button"
                  onClick={() => onInspect(certificate)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cert-screen-tint)] hover:bg-[var(--cert-screen)] text-slate-100 hover:text-slate-950 border border-[var(--cert-screen-border)] font-semibold transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              )}

              {certificate.verifyUrl && (
                <a
                  href={certificate.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black/40 border border-[var(--cert-border)]/50 text-[var(--cert-border)] hover:bg-[var(--cert-border)] hover:text-slate-950 transition-all"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Verify</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {isAdmin && (
              <div className="flex items-center gap-1.5">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(certificate)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/50 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}

                {!certificate.isBuiltIn && onRequestDelete && onConfirmDelete && onCancelDelete && (
                  confirmDeleteId === certificate.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onConfirmDelete(certificate.id)}
                        className="px-2 py-1 rounded bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={onCancelDelete}
                        className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestDelete(certificate.id)}
                      title="Delete certificate"
                      className="p-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-rose-400 hover:border-rose-500/60 hover:bg-rose-950/60 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (useElectricBorder) {
    return (
      <ElectricBorder
        color={certificate.lightningColor || '#FFD700'}
        speed={ebSpeed}
        chaos={ebChaos}
        borderRadius={16}
        className="h-full"
      >
        {cardInner}
      </ElectricBorder>
    );
  }

  return cardInner;
};
