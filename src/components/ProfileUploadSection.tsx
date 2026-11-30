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
import { motion } from 'motion/react';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { ElectricBorder } from './ElectricBorder';

export const ProfileUploadSection: React.FC = () => {
  const { isAdmin } = useAuth();
  const {
    avatarUrl,
    isFullFit,
    setIsFullFit,
    uploadAvatar,
    resetAvatar,
  } = useProfilePicture();

  if (!isAdmin) return null;

  const [dragActive, setDragActive] = useState(false);
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: string; dimensions?: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processSelectedFile = (file: File) => {
    setFeedbackError(null);
    setUploadSuccess(false);

    if (!file.type.startsWith('image/')) {
      setFeedbackError('Invalid file type. Please upload a standard image file (PNG, JPG, WEBP, etc.).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setFeedbackError('File is larger than 20MB. Please select an image under 20MB.');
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

      // Measure dimensions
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
    <section id="photo-upload" className="py-16 relative bg-[#090D14] border-t border-b border-cyan-500/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-xs font-mono text-cyan-300 mb-3">
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span>PROFILE PHOTO</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
            Profile Photo
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 font-sans">
            Upload or update your profile picture.
          </p>
        </div>

        {/* Main Console Box */}
        <ElectricBorder color="#00F0FF" speed={1.05} chaos={0.12} borderRadius={16}>
          <div className="bg-[#0D1527] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl font-mono">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Dropzone & File Selector */}
              <div className="lg:col-span-7 space-y-4">
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                    dragActive
                      ? 'border-cyan-400 bg-cyan-950/50 shadow-[0_0_25px_rgba(0,240,255,0.3)] scale-[1.01]'
                      : 'border-slate-700 hover:border-cyan-500/60 bg-slate-950/70 hover:bg-slate-900/80'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleInputChange}
                    className="hidden"
                  />

                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-white">
                        Click to browse or drop photo
                      </p>
                      <p className="text-xs text-slate-400 font-sans mt-1">
                        Select an image file from your device
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                      PNG, JPG, WEBP (Max 20MB)
                    </span>
                  </div>
                </div>

                {/* File Information strip if loaded */}
                {fileMeta && (
                  <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="text-white font-semibold truncate max-w-xs">{fileMeta.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{fileMeta.size}</span>
                      {fileMeta.dimensions && (
                        <span className="text-cyan-300">{fileMeta.dimensions}</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Error Banner */}
                {feedbackError && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2 font-sans">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{feedbackError}</span>
                  </div>
                )}

                {/* Success Banner */}
                {uploadSuccess && (
                  <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 font-mono">
                    <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>AVATAR SYNCHRONIZED: Successfully applied across all portfolio modules!</span>
                  </div>
                )}

                {/* Framing Mode Toggle */}
                <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-slate-950/60 border border-slate-800 font-sans">
                  <span className="text-slate-300 flex items-center gap-1.5 font-mono text-[11px]">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Display Framing:
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <button
                      type="button"
                      onClick={() => setIsFullFit(false)}
                      className={`px-3 py-1 rounded text-xs transition-all cursor-pointer ${
                        !isFullFit
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Fill Frame (Cover)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFullFit(true)}
                      className={`px-3 py-1 rounded text-xs transition-all cursor-pointer ${
                        isFullFit
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Show Whole Image (Contain)
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Default Image</span>
                  </button>

                  <button
                    type="button"
                    disabled={!selectedFileUrl || isUploading}
                    onClick={handleApplyPicture}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold font-mono flex items-center gap-2 transition-all cursor-pointer ${
                      selectedFileUrl
                        ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isUploading ? (
                      <span>SYNCHRONIZING...</span>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>APPLY AS PROFILE PICTURE</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Comparison Cards */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center bg-slate-950/80 p-6 rounded-xl border border-slate-800">
                <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold mb-4 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> LIVE PREVIEW TELEMETRY
                </span>

                <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(0,240,255,0.3)] overflow-hidden flex items-center justify-center">
                  <img
                    src={selectedFileUrl || avatarUrl}
                    alt="Profile Avatar"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full transition-all ${
                      isFullFit ? 'object-contain' : 'object-cover object-[center_20%]'
                    }`}
                  />
                  <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950 animate-pulse" />
                </div>

                <div className="mt-4 text-center">
                  <span className="text-xs text-slate-300 font-bold block">
                    SEMAKULA BRIAN MAGALA
                  </span>
                  <span className="text-[11px] text-emerald-400 block mt-0.5">
                    {selectedFileUrl ? 'UNSAVED STAGED PHOTO' : 'ACTIVE IN PORTFOLIO'}
                  </span>
                </div>
              </div>

            </div>

          </div>
        </ElectricBorder>

      </div>
    </section>
  );
};
