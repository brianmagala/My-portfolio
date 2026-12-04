import React, { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  X,
  Check,
  RotateCcw,
  Image as ImageIcon,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfilePicture, PortraitPosition } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';

const POSITION_OPTIONS: { label: string; value: PortraitPosition }[] = [
  { label: 'Top / Face', value: '50% 12%' },
  { label: 'Upper Center', value: '50% 25%' },
  { label: 'Center', value: '50% 45%' },
  { label: 'Lower', value: '50% 65%' },
];

export const ProfileUploadModal: React.FC = () => {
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
    isUploadModalOpen,
    closeUploadModal,
  } = useProfilePicture();

  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isUploadModalOpen || !isAdmin) return null;

  const handleFileProcess = (file: File) => {
    setErrorMsg(null);
    setSaveSuccess(false);

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WEBP, etc.).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File size is larger than 15MB. Please choose a smaller photo.');
      return;
    }

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;

    setFileDetails({ name: file.name, size: sizeFormatted });

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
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
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!previewUrl) return;
    setIsSaving(true);
    setErrorMsg(null);

    const success = await uploadAvatar(previewUrl);
    setIsSaving(false);

    if (success) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        closeUploadModal();
      }, 900);
    } else {
      setErrorMsg('Could not apply image. Please try again.');
    }
  };

  const handleReset = () => {
    resetAvatar();
    setPreviewUrl(null);
    setFileDetails(null);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      closeUploadModal();
    }, 800);
  };

  return (
    <AnimatePresence>
      <div
        key="profile-upload-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="max-w-xl w-full"
        >
          <div className="bg-[#0D1728] border border-slate-700 rounded-2xl p-6 shadow-2xl text-[#F8FAFC]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#111F33] border border-[#A3E635]/40 flex items-center justify-center text-[#A3E635]">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#F8FAFC]">
                    Portrait & Framing Manager
                  </h2>
                  <span className="text-[11px] text-[#94A3B8] font-mono">
                    Upload photo & adjust object-position framing
                  </span>
                </div>
              </div>
              <button
                onClick={closeUploadModal}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Upload Dropzone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-[#A3E635] bg-[#111F33]'
                  : 'border-slate-700 hover:border-[#A3E635]/50 bg-[#080E19]/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div className="flex flex-col items-center justify-center gap-2">
                <div className="w-11 h-11 rounded-full bg-[#111F33] border border-[#A3E635]/30 flex items-center justify-center text-[#A3E635]">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  Drag and drop your image here, or browse
                </p>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  PNG, JPG, WEBP · Max 15MB
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-3 p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Live Previews */}
            <div className="mt-5 grid grid-cols-2 gap-4 bg-[#080E19] p-4 rounded-xl border border-slate-800">
              <div className="flex flex-col items-center text-center">
                <span className="text-[11px] font-mono text-[#94A3B8] uppercase mb-2">
                  Current Portrait
                </span>
                <div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 ${
                    themeConfig.profileFrameStyle === 'circle'
                      ? 'rounded-full'
                      : themeConfig.profileFrameStyle === 'cyber-chamfer'
                      ? 'profile-chamfer'
                      : 'rounded-2xl'
                  } bg-[#111F33] profile-frame-border overflow-hidden flex items-center justify-center`}
                >
                  <img
                    src={avatarUrl}
                    alt="Current avatar"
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
              </div>

              <div className="flex flex-col items-center text-center">
                <span className="text-[11px] font-mono text-[#22D3EE] uppercase mb-2">
                  {previewUrl ? 'New Upload Preview' : 'Staged Upload'}
                </span>
                <div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 ${
                    themeConfig.profileFrameStyle === 'circle'
                      ? 'rounded-full'
                      : themeConfig.profileFrameStyle === 'cyber-chamfer'
                      ? 'profile-chamfer'
                      : 'rounded-2xl'
                  } bg-[#111F33] border border-[#22D3EE]/40 overflow-hidden flex items-center justify-center`}
                >
                  {previewUrl ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="New preview"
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
                    </>
                  ) : (
                    <div className="text-slate-600 flex flex-col items-center gap-1">
                      <ImageIcon className="w-6 h-6" />
                      <span className="text-[10px] font-mono text-slate-500">No file</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {fileDetails && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-[#111F33] border border-slate-700 text-xs flex items-center justify-between font-mono">
                <span className="text-[#A3E635] truncate max-w-[240px]">{fileDetails.name}</span>
                <span className="text-[#94A3B8] text-[11px]">{fileDetails.size}</span>
              </div>
            )}

            {/* Framing Mode + Object Position Controls */}
            <div className="mt-4 space-y-3 pt-3 border-t border-slate-800 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#94A3B8] flex items-center gap-1.5 font-mono">
                  <ShieldCheck className="w-4 h-4 text-[#A3E635]" />
                  Fit Mode:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFullFit(false)}
                    className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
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
                    className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#94A3B8] font-mono">Portrait Focus:</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {POSITION_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setObjectPosition(opt.value)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                          objectPosition === opt.value
                            ? 'bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/50 font-semibold'
                            : 'bg-[#111F33] text-[#94A3B8] border border-slate-800 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Default</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeUploadModal();
                    openAdminPanel('portrait');
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111F33] border border-[#00FF41]/40 text-[11px] font-mono text-[#A3E635] hover:border-[#00FF41] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Full Portrait Studio (Cutout & Rings)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeUploadModal();
                    openAdminPanel('appearance');
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111F33] border border-[#22D3EE]/40 text-[11px] font-mono text-[#22D3EE] hover:border-[#22D3EE] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Holo Shimmer & FX</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  className="px-3.5 py-2 rounded-lg bg-[#111F33] hover:bg-slate-800 text-[#94A3B8] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!previewUrl || isSaving || saveSuccess}
                  onClick={handleSave}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    saveSuccess || previewUrl
                      ? 'bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {saveSuccess ? 'Saved' : isSaving ? 'Saving...' : 'Save Portrait'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
