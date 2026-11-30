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
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { ElectricBorder } from './ElectricBorder';

export const ProfileUploadModal: React.FC = () => {
  const { isAdmin } = useAuth();
  const {
    avatarUrl,
    isFullFit,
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

    // Limit to 15MB
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File size is larger than 15MB. Please choose a smaller photo.');
      return;
    }

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;

    setFileDetails({
      name: file.name,
      size: sizeFormatted,
    });

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreviewUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="max-w-xl w-full"
        >
          <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.12} borderRadius={16}>
            <div className="bg-[#0B132B] border border-cyan-500/40 rounded-2xl p-6 shadow-2xl text-slate-200 font-mono">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.2)]">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-wide">
                      PROFILE PICTURE MANAGER
                    </h2>
                    <span className="text-[11px] text-cyan-400 font-mono">
                      IDENTITY PROTOCOL // ZERO_EDIT_RAW_UPLOAD
                    </span>
                  </div>
                </div>
                <button
                  onClick={closeUploadModal}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Close"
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
                className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                  dragActive
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_20px_rgba(0,240,255,0.25)]'
                    : 'border-slate-700 hover:border-cyan-500/50 bg-slate-950/60 hover:bg-slate-900/60'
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
                  <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Upload className="w-6 h-6 animate-bounce" />
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">
                    Drag and drop your image file here
                  </p>
                  <p className="text-xs text-slate-400 font-sans">
                    or <span className="text-cyan-400 underline font-mono">browse from your computer</span>
                  </p>
                  <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">
                    PNG, JPG, JPEG, WEBP • Max 15MB • Preserved As-Is
                  </span>
                </div>
              </div>

              {/* Error Notification */}
              {errorMsg && (
                <div className="mt-3 p-2.5 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2 font-sans">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Preview & Current Comparison */}
              <div className="mt-5 grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex flex-col items-center text-center">
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider mb-2">
                    Current Active Picture
                  </span>
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-900 border border-cyan-500/40 overflow-hidden shadow-md flex items-center justify-center">
                    <img
                      src={avatarUrl}
                      alt="Current avatar"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-center'}`}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center text-center">
                  <span className="text-[11px] text-emerald-400 uppercase tracking-wider mb-2">
                    {previewUrl ? 'New Upload Preview' : 'New Photo Target'}
                  </span>
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-900 border border-emerald-500/40 overflow-hidden shadow-md flex items-center justify-center">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="New preview"
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-center'}`}
                      />
                    ) : (
                      <div className="text-slate-600 flex flex-col items-center gap-1">
                        <ImageIcon className="w-7 h-7" />
                        <span className="text-[10px] text-slate-500">Awaiting File</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Selected File Details */}
              {fileDetails && (
                <div className="mt-3 px-3 py-2 rounded bg-cyan-950/40 border border-cyan-500/30 text-xs flex items-center justify-between font-mono">
                  <span className="text-cyan-300 truncate max-w-[240px]">{fileDetails.name}</span>
                  <span className="text-slate-400 text-[11px]">{fileDetails.size}</span>
                </div>
              )}

              {/* Image Framing Mode Switch */}
              <div className="mt-4 flex items-center justify-between text-xs py-2 px-1 border-t border-slate-800 font-sans">
                <span className="text-slate-300 flex items-center gap-1.5 font-mono text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  Framing Mode:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFullFit(false)}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-all cursor-pointer ${
                      !isFullFit
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Fill (Cover)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullFit(true)}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-all cursor-pointer ${
                      isFullFit
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Fit Whole Image (Contain)
                  </button>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Revert to initial portfolio portrait"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Default</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeUploadModal}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!previewUrl || isSaving || saveSuccess}
                    onClick={handleSave}
                    className={`px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                      saveSuccess
                        ? 'bg-emerald-400 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                        : previewUrl
                        ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {saveSuccess ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>APPLIED SUCCESSFULLY!</span>
                      </>
                    ) : isSaving ? (
                      <span>SAVING PHOTO...</span>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>SET AS PROFILE PICTURE</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </ElectricBorder>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
