import React, { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  Check,
  RotateCcw,
  Image as ImageIcon,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useProfilePicture, PortraitPosition } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';

const POSITION_OPTIONS: { label: string; value: PortraitPosition }[] = [
  { label: 'Top / Face', value: '50% 12%' },
  { label: 'Upper Center', value: '50% 25%' },
  { label: 'Center', value: '50% 45%' },
  { label: 'Lower', value: '50% 65%' },
];

export const ProfileUploadSection: React.FC = () => {
  const { isAdmin, openAdminPanel } = useAuth();
  const { themeConfig } = useSiteConfig();
  const {
    avatarUrl,
    isFullFit,
    objectPosition,
    setObjectPosition,
    setIsFullFit,
    uploadAvatar,
    resetAvatar,
  } = useProfilePicture();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: string; dimensions?: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isAdmin) return null;

  const processSelectedFile = (file: File) => {
    setFeedbackError(null);
    setUploadSuccess(false);

    if (!file.type.startsWith('image/')) {
      setFeedbackError('Invalid file type. Please upload PNG, JPG, or WEBP.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setFeedbackError('File is larger than 20MB.');
      return;
    }

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setSelectedFileUrl(dataUrl);

      const img = new Image();
      img.onload = () => {
        setFileMeta({
          name: file.name,
          size: sizeFormatted,
          dimensions: `${img.naturalWidth} × ${img.naturalHeight}px`,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const handleApplyPicture = async () => {
    if (!selectedFileUrl) return;
    setIsUploading(true);
    setFeedbackError(null);

    const success = await uploadAvatar(selectedFileUrl);
    setIsUploading(false);

    if (success) {
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3500);
    } else {
      setFeedbackError('Failed to apply image. Please try another file.');
    }
  };

  const handleResetToDefault = () => {
    resetAvatar();
    setSelectedFileUrl(null);
    setFileMeta(null);
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 2500);
  };

  return (
    <section id="photo-upload" className="py-14 bg-[#0D1728] border-y border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#A3E635] mb-2">
            <Camera className="w-3.5 h-3.5" />
            <span>Admin Portrait Studio</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            Profile Photo & Framing
          </h2>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Upload your real photograph and adjust object-position alignment across Hero, About, and CV views.
          </p>
        </div>

        <div className="fx-card bg-[#111F33] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-[#A3E635] bg-[#0D1728]'
                    : 'border-slate-700 hover:border-[#A3E635]/60 bg-[#080E19]/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleInputChange}
                  className="hidden"
                />

                <div className="flex flex-col items-center justify-center gap-2.5">
                  <div className="w-12 h-12 rounded-xl bg-[#0D1728] border border-[#A3E635]/30 flex items-center justify-center text-[#A3E635]">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">
                    Click to browse or drop portrait image
                  </p>
                  <span className="text-xs font-mono text-[#94A3B8]">
                    PNG, JPG, WEBP (Max 20MB)
                  </span>
                </div>
              </div>

              {fileMeta && (
                <div className="p-3 rounded-lg bg-[#080E19] border border-slate-700 text-xs flex flex-wrap items-center justify-between gap-2 font-mono">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#A3E635] shrink-0" />
                    <span className="text-[#F8FAFC] truncate max-w-xs">{fileMeta.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-[#94A3B8]">
                    <span>{fileMeta.size}</span>
                    {fileMeta.dimensions && <span className="text-[#22D3EE]">{fileMeta.dimensions}</span>}
                  </div>
                </div>
              )}

              {feedbackError && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{feedbackError}</span>
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3 rounded-lg bg-[#080E19] border border-[#A3E635]/40 text-[#A3E635] text-xs flex items-center gap-2 font-mono">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Portrait updated across the portfolio.</span>
                </div>
              )}

              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#080E19]/70 border border-slate-800 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#94A3B8] flex items-center gap-1.5 font-mono">
                    <ShieldCheck className="w-4 h-4 text-[#A3E635]" />
                    Display Framing:
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <button
                      type="button"
                      onClick={() => setIsFullFit(false)}
                      className={`px-3 py-1 rounded text-xs cursor-pointer ${
                        !isFullFit
                          ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                          : 'bg-[#111F33] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      Cover (Crop)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFullFit(true)}
                      className={`px-3 py-1 rounded text-xs cursor-pointer ${
                        isFullFit
                          ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                          : 'bg-[#111F33] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      Contain (Full)
                    </button>
                  </div>
                </div>

                {!isFullFit && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                    <span className="text-[#94A3B8] font-mono">Object Position:</span>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono">
                      {POSITION_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setObjectPosition(opt.value)}
                          className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                            objectPosition === opt.value
                              ? 'bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/50 font-semibold'
                              : 'bg-[#111F33] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Default</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedFileUrl || isUploading}
                  onClick={handleApplyPicture}
                  className={`px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    selectedFileUrl
                      ? 'bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{isUploading ? 'Saving...' : 'Apply Portrait'}</span>
                </button>
              </div>
            </div>

              <div className="flex flex-col items-center justify-center bg-[#080E19] p-6 rounded-xl border border-slate-800 lg:col-span-5">
              <span className="text-xs font-mono uppercase tracking-wider text-[#22D3EE] mb-4">
                Live Portrait Preview
              </span>
              <div
                className={`relative w-48 h-48 ${
                  themeConfig.profileFrameStyle === 'circle'
                    ? 'rounded-full'
                    : themeConfig.profileFrameStyle === 'cyber-chamfer'
                    ? 'profile-chamfer'
                    : 'rounded-2xl'
                } bg-[#111F33] profile-frame-border overflow-hidden flex items-center justify-center shadow-lg`}
              >
                <img
                  src={selectedFileUrl || avatarUrl}
                  alt="Brian Semakula Magala portrait preview"
                  referrerPolicy="no-referrer"
                  style={!isFullFit ? { objectPosition } : undefined}
                  className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover'}`}
                />
                {themeConfig.profileHoloShimmer && (
                  <>
                    <div aria-hidden="true" className="absolute inset-0 pointer-events-none profile-holo-prism z-10" />
                    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-10">
                      <div className="absolute inset-y-0 left-0 w-1/2 profile-holo-shimmer" />
                    </div>
                  </>
                )}
              </div>
              <p className="mt-4 text-xs font-semibold text-[#F8FAFC]">
                BRIAN SEMAKULA MAGALA
              </p>
              <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
                {selectedFileUrl ? 'Staged upload (unsaved)' : 'Active portfolio portrait'}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => openAdminPanel('portrait')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111F33] border border-[#00FF41]/40 text-[11px] font-mono text-[#A3E635] hover:border-[#00FF41] transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Open Portrait Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAdminPanel('appearance')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111F33] border border-[#22D3EE]/40 text-[11px] font-mono text-[#22D3EE] hover:border-[#22D3EE] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Holo Shimmer & Borders</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
