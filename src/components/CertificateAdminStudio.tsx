import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  CertificateInput,
  getDefaultScreenColorForTheme,
  useCertificates,
} from '../context/CertificatesContext';
import {
  CertificateEffect,
  CertificateItem,
  CertificateLightningSpeed,
  CertificateLightningStyle,
  CertificateOverlayType,
  CertificateScreenTheme,
  CertificateStatus,
} from '../types';
import { CertificateCardFrame } from './CertificateCardFrame';
import {
  ParsedCertificatePdfResult,
  parseAndRenderCertificatePdf,
} from '../utils/certificateParser';

interface CertificateAdminStudioProps {
  initialEditingCert?: CertificateItem | null;
  onClearExternalEdit?: () => void;
  onCollapse?: () => void;
}

const ISSUER_PRESETS = [
  'Hack The Box',
  'PortSwigger',
  'TryHackMe',
  'HackVerse',
  'OffSec',
  'CompTIA',
  'Cisco',
];

const BORDER_COLOR_SWATCHES = [
  { label: 'Gold', hex: '#FACC15', dotClass: 'bg-yellow-400' },
  { label: 'Amber Gold', hex: '#F59E0B', dotClass: 'bg-amber-500' },
  { label: 'Matrix Green', hex: '#22C55E', dotClass: 'bg-green-500' },
  { label: 'Cyber Cyan', hex: '#00F0FF', dotClass: 'bg-cyan-400' },
  { label: 'Crimson', hex: '#F43F5E', dotClass: 'bg-rose-500' },
  { label: 'Violet', hex: '#A855F7', dotClass: 'bg-purple-500' },
  { label: 'Platinum', hex: '#E2E8F0', dotClass: 'bg-slate-200' },
];

const LIGHTNING_COLOR_SWATCHES = [
  { label: 'Gold Bolt', hex: '#FFD700', dotClass: 'bg-yellow-400' },
  { label: 'Green Surge', hex: '#22C55E', dotClass: 'bg-green-500' },
  { label: 'Cyan Arc', hex: '#00F0FF', dotClass: 'bg-cyan-400' },
  { label: 'Pure White', hex: '#F8FAFC', dotClass: 'bg-slate-50' },
  { label: 'Violet Plasma', hex: '#C084FC', dotClass: 'bg-purple-400' },
  { label: 'Crimson Bolt', hex: '#FB7185', dotClass: 'bg-rose-400' },
];

const SCREEN_COLOR_SWATCHES = [
  { label: 'Matrix Green', hex: '#10B981', dotClass: 'bg-emerald-500' },
  { label: 'Cyber Cyan', hex: '#00F0FF', dotClass: 'bg-cyan-400' },
  { label: 'Gold', hex: '#FACC15', dotClass: 'bg-yellow-400' },
  { label: 'Amber', hex: '#F59E0B', dotClass: 'bg-amber-500' },
  { label: 'Violet', hex: '#A855F7', dotClass: 'bg-purple-500' },
  { label: 'Crimson', hex: '#F43F5E', dotClass: 'bg-rose-500' },
  { label: 'Slate', hex: '#94A3B8', dotClass: 'bg-slate-400' },
];

const EFFECT_OPTIONS: { id: CertificateEffect; label: string }[] = [
  { id: 'green-scanlines', label: 'Screen Scanlines' },
  { id: 'phosphor-glow', label: 'Phosphor Glow' },
  { id: 'hud-brackets', label: 'HUD Brackets' },
  { id: 'holo-seal', label: 'Holo Seal' },
  { id: 'hover-levitate', label: 'Hover Levitate' },
  { id: 'spark-corners', label: 'Spark Corners' },
];

const DEFAULT_DRAFT: CertificateInput = {
  title: '',
  issuer: 'Hack The Box',
  credentialId: '',
  issuedDate: '2025',
  verifyUrl: '',
  notes: '',
  imageDataUrl: '',
  borderColor: '#FACC15',
  overlayType: 'lightning',
  lightningColor: '#FFD700',
  lightningStyle: 'storm-bolts',
  lightningSpeed: 'medium',
  screenTheme: 'matrix-green',
  screenColor: '#10B981',
  effects: ['green-scanlines', 'phosphor-glow', 'hud-brackets', 'holo-seal', 'hover-levitate'],
  status: 'Published',
  featured: false,
};

export const CertificateAdminStudio: React.FC<CertificateAdminStudioProps> = ({
  initialEditingCert = null,
  onClearExternalEdit,
  onCollapse,
}) => {
  const { user, authReady, isAdmin } = useAuth();
  const {
    certificates,
    saveCertificate,
    deleteCertificate,
    compressCertificateImage,
  } = useCertificates();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const studioTopRef = useRef<HTMLDivElement>(null);

  const [editingCert, setEditingCert] = useState<CertificateItem | null>(
    initialEditingCert
  );
  const [draft, setDraft] = useState<CertificateInput>(DEFAULT_DRAFT);
  const [dragActive, setDragActive] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfMeta, setPdfMeta] = useState<ParsedCertificatePdfResult | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialEditingCert) {
      loadCertIntoEditor(initialEditingCert);
    }
  }, [initialEditingCert]);

  if (!authReady || !isAdmin) {
    return null;
  }

  const loadCertIntoEditor = (cert: CertificateItem) => {
    setEditingCert(cert);
    setPdfFile(null);
    setPdfMeta(null);
    setDraft({
      title: cert.title,
      issuer: cert.issuer,
      credentialId: cert.credentialId,
      issuedDate: cert.issuedDate,
      verifyUrl: cert.verifyUrl,
      notes: cert.notes,
      imageDataUrl: cert.imageDataUrl,
      borderColor: cert.borderColor,
      overlayType: cert.overlayType,
      lightningColor: cert.lightningColor,
      lightningStyle: cert.lightningStyle,
      lightningSpeed: cert.lightningSpeed,
      screenTheme: cert.screenTheme,
      screenColor:
        cert.screenColor || getDefaultScreenColorForTheme(cert.screenTheme),
      effects: cert.effects,
      status: cert.status,
      featured: cert.featured,
    });
    setErrorMsg(null);
    studioTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const resetStudio = () => {
    setEditingCert(null);
    setPdfFile(null);
    setPdfMeta(null);
    setDraft(DEFAULT_DRAFT);
    setErrorMsg(null);
    onClearExternalEdit?.();
  };

  const showNotice = (msg: string) => {
    setNoticeMsg(msg);
    setTimeout(() => {
      setNoticeMsg((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const processPdfUpload = async (file: File, pageNumber = 1, preserveTextFields = false) => {
    setErrorMsg(null);
    setIsProcessingFile(true);
    try {
      const parsed = await parseAndRenderCertificatePdf(file, pageNumber);
      const compressed = await compressCertificateImage(parsed.rawDataUrl);
      setPdfFile(file);
      setPdfMeta(parsed);

      setDraft((prev) => ({
        ...prev,
        imageDataUrl: compressed,
        title:
          preserveTextFields && prev.title.trim()
            ? prev.title
            : parsed.detectedTitle || prev.title,
        issuer:
          parsed.detectedIssuer && (!preserveTextFields || !prev.issuer.trim())
            ? parsed.detectedIssuer
            : prev.issuer,
        credentialId:
          preserveTextFields && prev.credentialId.trim()
            ? prev.credentialId
            : parsed.detectedCredentialId || prev.credentialId,
        issuedDate:
          preserveTextFields && prev.issuedDate.trim() && prev.issuedDate !== '2025'
            ? prev.issuedDate
            : parsed.detectedIssuedDate || prev.issuedDate,
        verifyUrl:
          preserveTextFields && prev.verifyUrl.trim()
            ? prev.verifyUrl
            : parsed.detectedVerifyUrl || prev.verifyUrl,
        notes:
          preserveTextFields && prev.notes.trim()
            ? prev.notes
            : parsed.detectedSummaryNote || prev.notes,
        screenTheme: parsed.suggestedScreenTheme,
        screenColor: getDefaultScreenColorForTheme(parsed.suggestedScreenTheme),
        borderColor: parsed.suggestedBorderColor,
        overlayType: parsed.suggestedOverlayType,
        lightningColor: parsed.suggestedLightningColor,
        lightningStyle: parsed.suggestedLightningStyle,
        effects: parsed.suggestedEffects,
      }));

      showNotice(
        `PDF parsed (page ${parsed.currentPage}/${parsed.pageCount}) and customized to the green certificate screen.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Could not read PDF: ${err.message}`
          : 'Failed to read PDF certificate. Please verify the file is not password-protected.'
      );
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleCertificateFile = (file: File) => {
    setErrorMsg(null);
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      file.type === 'image/webp' ||
      /\.(png|jpe?g|webp)$/i.test(file.name);

    if (!isPdf && !isImage) {
      setErrorMsg('Please upload a PNG, JPG, WEBP, or PDF certificate file.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('Certificate file must be under 20MB.');
      return;
    }

    if (isPdf) {
      void processPdfUpload(file, 1, Boolean(editingCert));
      return;
    }

    setPdfFile(null);
    setPdfMeta(null);
    setIsProcessingFile(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const raw = String(ev.target?.result || '');
        const compressed = await compressCertificateImage(raw);
        setDraft((prev) => ({ ...prev, imageDataUrl: compressed }));
      } finally {
        setIsProcessingFile(false);
      }
    };
    reader.onerror = () => {
      setIsProcessingFile(false);
      setErrorMsg('Failed to read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const toggleEffect = (effectId: CertificateEffect) => {
    setDraft((prev) => {
      const exists = prev.effects.includes(effectId);
      if (exists) {
        return { ...prev, effects: prev.effects.filter((e) => e !== effectId) };
      }
      if (prev.effects.length >= 6) {
        return prev;
      }
      return { ...prev, effects: [...prev.effects, effectId] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);
    try {
      await saveCertificate(draft, editingCert?.id);
      showNotice(
        editingCert
          ? `Updated "${draft.title}" in Firestore.`
          : `Published "${draft.title}" to Firestore.`
      );
      resetStudio();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save certificate.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setErrorMsg(null);
    try {
      await deleteCertificate(id);
      if (editingCert?.id === id) resetStudio();
      setConfirmDeleteId(null);
      showNotice('Certificate deleted from Firestore.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete certificate.'
      );
    }
  };

  const previewCert: CertificateItem = {
    id: editingCert?.id || 'live-preview',
    title: draft.title || 'Certified Penetration Testing Specialist',
    issuer: draft.issuer || 'Hack The Box',
    credentialId: draft.credentialId || 'HTB-PREVIEW-01',
    issuedDate: draft.issuedDate || '2025',
    verifyUrl: draft.verifyUrl,
    notes:
      draft.notes ||
      'Live admin progress notes appear here so visitors can follow your active certifications and labs.',
    imageDataUrl: draft.imageDataUrl,
    borderColor: draft.borderColor,
    overlayType: draft.overlayType,
    lightningColor: draft.lightningColor,
    lightningStyle: draft.lightningStyle,
    lightningSpeed: draft.lightningSpeed,
    screenTheme: draft.screenTheme,
    screenColor: draft.screenColor,
    effects: draft.effects,
    status: draft.status,
    featured: draft.featured,
  };

  return (
    <div
      ref={studioTopRef}
      id="certificate-admin-studio"
      className="mb-12 rounded-2xl bg-[#070D14]/95 border border-amber-400/45 shadow-[0_0_40px_rgba(250,204,21,0.12)] overflow-hidden font-mono"
    >
      {/* Studio Top Bar */}
      <div className="px-5 py-4 bg-slate-950/90 border-b border-amber-400/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                CERTIFICATE FX STUDIO & UPLOADER
              </h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] text-emerald-300">
                ADMIN ONLY
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-[10px] text-amber-300">
                <Database className="w-3 h-3" />
                <span>FIRESTORE SYNC</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Operator <span className="text-emerald-300">{user?.email}</span> • Upload certificates, add live notes & customize gold/lightning/green screen effects
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetStudio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Certificate</span>
          </button>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Close studio"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {(noticeMsg || errorMsg) && (
        <div className="px-5 pt-4 space-y-2">
          {noticeMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{noticeMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setNoticeMsg(null)}
                className="text-emerald-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-rose-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Studio Grid: Editor Controls + Real-Time Live Preview */}
      <div className="p-5 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Form & Effects Controls */}
        <form onSubmit={handleSave} className="xl:col-span-7 space-y-4 text-xs">
          {editingCert && (
            <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-400/40 flex items-center justify-between gap-2 text-[11px] text-amber-200">
              <span>
                Editing: <strong>{editingCert.title}</strong>
                {editingCert.isBuiltIn ? ' (Saving saves your custom Firestore copy)' : ''}
              </span>
              <button
                type="button"
                onClick={resetStudio}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          )}

          {/* Certificate Image / PDF Upload Dropzone */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                <span>1. Certificate Upload (PDF, PNG, or JPG)</span>
              </span>
              {draft.imageDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setPdfFile(null);
                    setPdfMeta(null);
                    setDraft((p) => ({ ...p, imageDataUrl: '' }));
                  }}
                  className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                >
                  Remove File
                </button>
              )}
            </div>

            <div
              onDragEnter={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragActive(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files?.[0]) {
                  handleCertificateFile(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => !isProcessingFile && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-amber-400 bg-amber-950/30'
                  : 'border-slate-700 hover:border-emerald-400/60 bg-slate-950/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleCertificateFile(e.target.files[0]);
                    e.target.value = '';
                  }
                }}
                className="hidden"
              />
              <div className="flex flex-col items-center gap-1.5">
                {isProcessingFile ? (
                  <>
                    <Loader2 className="w-5 h-5 text-amber-300 animate-spin" />
                    <span className="text-amber-200 font-semibold">
                      Reading certificate &amp; customizing screen...
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Extracting metadata and rendering high-DPI screen preview
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-emerald-400" />
                    <span className="text-white font-semibold">
                      {draft.imageDataUrl
                        ? 'Certificate loaded — click or drop PDF / PNG / JPG to replace'
                        : 'Drop certificate PDF, PNG, or JPG here or click to upload'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      PDF (auto-reads text &amp; fits to green screen), PNG, JPG, WEBP • Auto-compressed for Firestore
                    </span>
                  </>
                )}
              </div>
            </div>

            {pdfMeta && pdfFile && (
              <div className="px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-200">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    PDF Read: <strong>{pdfFile.name}</strong>
                    {pdfMeta.detectedIssuer ? ` • ${pdfMeta.detectedIssuer}` : ''}
                    {pdfMeta.detectedCredentialId ? ` • #${pdfMeta.detectedCredentialId}` : ''}
                  </span>
                </span>

                {pdfMeta.pageCount > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isProcessingFile || pdfMeta.currentPage <= 1}
                      onClick={() =>
                        void processPdfUpload(pdfFile, pdfMeta.currentPage - 1, true)
                      }
                      className="p-1 rounded bg-slate-900 border border-emerald-500/30 text-emerald-300 disabled:opacity-40 cursor-pointer"
                      title="Previous PDF page"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <span className="px-1.5 text-[10px]">
                      Page {pdfMeta.currentPage}/{pdfMeta.pageCount}
                    </span>
                    <button
                      type="button"
                      disabled={
                        isProcessingFile || pdfMeta.currentPage >= pdfMeta.pageCount
                      }
                      onClick={() =>
                        void processPdfUpload(pdfFile, pdfMeta.currentPage + 1, true)
                      }
                      className="p-1 rounded bg-slate-900 border border-emerald-500/30 text-emerald-300 disabled:opacity-40 cursor-pointer"
                      title="Next PDF page"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Core Details & Live Notes */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>2. Certificate Details & What You Are Doing (Notes)</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Certificate Title *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Hack The Box CPTS Certification"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Platform / Issuer *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={draft.issuer}
                  onChange={(e) => setDraft((p) => ({ ...p, issuer: e.target.value }))}
                  placeholder="Hack The Box, PortSwigger, TryHackMe, HackVerse..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300 focus:outline-none focus:border-amber-400"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {ISSUER_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, issuer: preset }))}
                      className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                        draft.issuer === preset
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Credential ID</label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.credentialId}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, credentialId: e.target.value }))
                  }
                  placeholder="HTB-CPTS-2025"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Issued / Status Date</label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.issuedDate}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, issuedDate: e.target.value }))
                  }
                  placeholder="2025 • Verified"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Visibility Status</label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      status: e.target.value as CertificateStatus,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Published">Published (Public)</option>
                  <option value="Draft">Draft (Admin Only)</option>
                  <option value="Archived">Archived (Hidden)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-slate-400 mb-1">Verification Link (Optional)</label>
                <input
                  type="text"
                  maxLength={300}
                  value={draft.verifyUrl}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, verifyUrl: e.target.value }))
                  }
                  placeholder="https://academy.hackthebox.com/..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 focus:outline-none focus:border-amber-400"
                />
              </div>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, featured: e.target.checked }))
                  }
                  className="accent-amber-400"
                />
                <span>Feature at top of Certificates</span>
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-400">
                  Progress Notes (Visitors see what you are doing)
                </label>
                <span className="text-[10px] text-slate-500">
                  {draft.notes.length}/1500
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={1500}
                value={draft.notes}
                onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Share what you learned, labs solved, tools mastered, or what you're actively working on..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-sans focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Visual Effects & Border Studio */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-amber-300" />
              <span>3. Border, Lightning Overlay & Green Screen FX</span>
            </span>

            {/* Border Color Picker */}
            <div>
              <label className="block text-slate-400 mb-1.5">
                Hover & Frame Border Color (Default: Gold)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {BORDER_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, borderColor: sw.hex }))}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer ${
                      draft.borderColor.toUpperCase() === sw.hex
                        ? 'border-white bg-slate-800 text-white font-bold'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full border border-white/30 ${sw.dotClass}`}
                    />
                    <span>{sw.label}</span>
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 cursor-pointer">
                  <span>Custom:</span>
                  <input
                    type="color"
                    value={draft.borderColor}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        borderColor: e.target.value.toUpperCase(),
                      }))
                    }
                    className="w-6 h-5 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Overlay Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1.5">
                  Overlay Effect Type
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'lightning', label: 'Lightning Overlay' },
                      { id: 'border-shadow', label: 'Border Shadow' },
                      { id: 'holo-shimmer', label: 'Holo Shimmer' },
                      { id: 'none', label: 'Clean Border' },
                    ] as { id: CertificateOverlayType; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, overlayType: opt.id }))
                      }
                      className={`px-2.5 py-2 rounded-lg border text-[11px] text-left cursor-pointer transition-all ${
                        draft.overlayType === opt.id
                          ? 'bg-amber-400/20 border-amber-400 text-amber-200 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">
                  Certificate Screen Theme
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'matrix-green', label: 'Green Screen' },
                      { id: 'cyber-cyan', label: 'Cyber Cyan' },
                      { id: 'gold-obsidian', label: 'Gold Obsidian' },
                      { id: 'stealth-dark', label: 'Stealth Dark' },
                    ] as { id: CertificateScreenTheme; label: string }[]
                  ).map((themeOpt) => (
                    <button
                      key={themeOpt.id}
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          screenTheme: themeOpt.id,
                          screenColor: getDefaultScreenColorForTheme(themeOpt.id),
                        }))
                      }
                      className={`px-2.5 py-2 rounded-lg border text-[11px] text-left cursor-pointer transition-all ${
                        draft.screenTheme === themeOpt.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {themeOpt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Inner Screen & Div Custom Color Picker */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-slate-300 font-semibold">
                  Inner Screen &amp; Div Color (Borders, Glow &amp; HUD)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({ ...p, screenColor: p.borderColor }))
                    }
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-amber-300 hover:border-amber-400 cursor-pointer"
                  >
                    Match Border
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({ ...p, screenColor: p.lightningColor }))
                    }
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-cyan-300 hover:border-cyan-400 cursor-pointer"
                  >
                    Match Lightning
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SCREEN_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, screenColor: sw.hex }))}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer ${
                      draft.screenColor.toUpperCase() === sw.hex
                        ? 'border-white bg-slate-800 text-white font-bold'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full border border-white/30 ${sw.dotClass}`}
                    />
                    <span>{sw.label}</span>
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 cursor-pointer">
                  <span>Custom:</span>
                  <input
                    type="color"
                    value={draft.screenColor}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        screenColor: e.target.value.toUpperCase(),
                      }))
                    }
                    className="w-6 h-5 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Lightning Customization (when lightning overlay is active) */}
            {draft.overlayType === 'lightning' && (
              <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-400/35 space-y-3">
                <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <Zap className="w-4 h-4" />
                  <span>Lightning Overlay Designer</span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5">
                    Lightning Color
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {LIGHTNING_COLOR_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, lightningColor: sw.hex }))
                        }
                        className={`px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer ${
                          draft.lightningColor.toUpperCase() === sw.hex
                            ? 'border-white bg-slate-800 text-white font-bold'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${sw.dotClass}`}
                        />
                        <span>{sw.label}</span>
                      </button>
                    ))}
                    <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 cursor-pointer">
                      <span>Pick:</span>
                      <input
                        type="color"
                        value={draft.lightningColor}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            lightningColor: e.target.value.toUpperCase(),
                          }))
                        }
                        className="w-5 h-4 bg-transparent cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">
                      Lightning Design
                    </label>
                    <select
                      value={draft.lightningStyle}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          lightningStyle: e.target.value as CertificateLightningStyle,
                        }))
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="storm-bolts">Storm Bolts + Perimeter</option>
                      <option value="perimeter">Electric Perimeter Arc</option>
                      <option value="corner-arcs">Corner Lightning Bolts</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">
                      Voltage / Speed
                    </label>
                    <select
                      value={draft.lightningSpeed}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          lightningSpeed: e.target.value as CertificateLightningSpeed,
                        }))
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="subtle">Subtle Glow</option>
                      <option value="medium">Medium Surge</option>
                      <option value="high-voltage">High Voltage</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Cool Screen Effects Checkboxes */}
            <div>
              <label className="block text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Cool Screen Effects ({draft.effects.length}/6 active)</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EFFECT_OPTIONS.map((eff) => {
                  const active = draft.effects.includes(eff.id);
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => toggleEffect(eff.id)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {eff.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Save Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {editingCert && (
              <button
                type="button"
                onClick={resetStudio}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={isSaving || isProcessingFile}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>
                {isProcessingFile
                  ? 'READING PDF...'
                  : isSaving
                  ? 'SYNCING TO FIRESTORE...'
                  : editingCert
                  ? 'SAVE CERTIFICATE CHANGES'
                  : 'PUBLISH CERTIFICATE'}
              </span>
            </button>
          </div>
        </form>

        {/* Right: Real-Time Live Preview + Quick Saved List */}
        <div className="xl:col-span-5 space-y-5">
          <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-500/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                LIVE CERTIFICATE SCREEN PREVIEW
              </span>
              <span className="text-[10px] text-slate-500">
                Updates instantly as you edit
              </span>
            </div>
            <CertificateCardFrame certificate={previewCert} isPreview />
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
              STORED CERTIFICATES ({certificates.length})
            </span>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{cert.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {cert.issuer} • {cert.overlayType} • {cert.status}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadCertIntoEditor(cert)}
                      className="p-1.5 rounded bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400 cursor-pointer"
                      title="Edit in studio"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    {!cert.isBuiltIn && (
                      confirmDeleteId === cert.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleConfirmDelete(cert.id)}
                            className="px-2 py-1 rounded bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(cert.id)}
                          className="p-1.5 rounded bg-slate-900 border border-slate-700 text-rose-400 hover:border-rose-400 cursor-pointer"
                          title="Delete certificate"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
