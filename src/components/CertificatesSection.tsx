import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  ExternalLink,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCertificates } from '../context/CertificatesContext';
import { CertificateItem } from '../types';
import { CertificateCardFrame } from './CertificateCardFrame';
import { CertificateAdminStudio } from './CertificateAdminStudio';
import { ElectricBorder } from './ElectricBorder';

const CORE_ISSUERS = ['HackTheBox', 'PortSwigger', 'TryHackMe', 'HackVerse'] as const;

function normalizeIssuerKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export const CertificatesSection: React.FC = () => {
  const { certificates, loading, deleteCertificate } = useCertificates();
  const { isAdmin } = useAuth();

  const [selectedIssuer, setSelectedIssuer] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [studioTarget, setStudioTarget] = useState<CertificateItem | null>(null);
  const [inspectingCert, setInspectingCert] = useState<CertificateItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const issuerFilters = useMemo(() => {
    const coreMap = new Map<string, string>();
    for (const label of CORE_ISSUERS) {
      coreMap.set(normalizeIssuerKey(label), label);
    }

    const extraIssuers: string[] = [];
    const seenExtra = new Set<string>();
    for (const cert of certificates) {
      const trimmed = cert.issuer.trim();
      if (!trimmed) continue;
      const key = normalizeIssuerKey(trimmed);
      if (!coreMap.has(key) && !seenExtra.has(key)) {
        seenExtra.add(key);
        extraIssuers.push(trimmed);
      }
    }

    const ordered = [...CORE_ISSUERS, ...extraIssuers];
    return [
      { label: 'All', count: certificates.length },
      ...ordered.map((label) => {
        const key = normalizeIssuerKey(label);
        const count = certificates.filter(
          (c) => normalizeIssuerKey(c.issuer) === key
        ).length;
        return { label, count };
      }),
    ];
  }, [certificates]);

  const filteredCertificates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedKey = normalizeIssuerKey(selectedIssuer);

    return certificates.filter((cert) => {
      if (
        selectedIssuer !== 'All' &&
        normalizeIssuerKey(cert.issuer) !== selectedKey
      ) {
        return false;
      }
      if (!q) return true;
      return (
        cert.title.toLowerCase().includes(q) ||
        cert.issuer.toLowerCase().includes(q) ||
        cert.notes.toLowerCase().includes(q) ||
        cert.credentialId.toLowerCase().includes(q)
      );
    });
  }, [certificates, searchQuery, selectedIssuer]);

  const handleToggleIssuer = (issuerLabel: string) => {
    if (issuerLabel === 'All') {
      setSelectedIssuer('All');
      return;
    }
    setSelectedIssuer((prev) =>
      normalizeIssuerKey(prev) === normalizeIssuerKey(issuerLabel)
        ? 'All'
        : issuerLabel
    );
  };

  const handleOpenEdit = (cert: CertificateItem) => {
    setStudioTarget(cert);
    setIsStudioOpen(true);
  };

  const handleConfirmDelete = async (id: string) => {
    await deleteCertificate(id);
    setConfirmDeleteId(null);
    if (inspectingCert?.id === id) setInspectingCert(null);
  };

  return (
    <section
      id="certificates"
      className="py-24 relative bg-[#080D16] border-y border-emerald-500/20 cyber-dots"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-400/40 text-xs font-mono text-amber-300 mb-3">
            <Award className="w-3.5 h-3.5 text-amber-300" />
            <span>04B // VERIFIED_CERTIFICATES & LIVE PROGRESS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Certifications &{' '}
            <span className="text-amber-300">Active Credentials</span>
          </h2>
          <p className="text-slate-400 max-w-2xl text-base">
            Uploaded credentials from HackTheBox, PortSwigger, TryHackMe, HackVerse, and more — featuring real-time progress notes and custom cyber-screen telemetry.
          </p>
        </motion.div>

        {/* Filter Bar + Admin Studio Button */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-4">
          <div
            role="group"
            aria-label="Filter certificates by issuer"
            className="flex flex-wrap items-center gap-2"
          >
            {issuerFilters.map(({ label, count }) => {
              const isSelected =
                label === 'All'
                  ? selectedIssuer === 'All'
                  : normalizeIssuerKey(selectedIssuer) === normalizeIssuerKey(label);

              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleIssuer(label)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/20 text-amber-200 border border-amber-400/70 shadow-[0_0_14px_rgba(250,204,21,0.25)] font-semibold'
                      : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] ${
                      isSelected
                        ? 'bg-amber-400/25 text-amber-100'
                        : 'bg-slate-950 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search certificates or notes..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950/90 border border-slate-800 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/60"
              />
            </div>

            {isAdmin ? (
              <button
                type="button"
                id="admin-toggle-cert-studio-btn"
                onClick={() => {
                  if (!isStudioOpen) setStudioTarget(null);
                  setIsStudioOpen((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono font-bold text-xs transition-all cursor-pointer ${
                  isStudioOpen
                    ? 'bg-slate-900 border border-amber-400/60 text-amber-300'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.3)]'
                }`}
              >
                {isStudioOpen ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Hide FX Studio</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Upload / Edit Certificates</span>
                  </>
                )}
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-500"
                title="Only the main admin can upload or style certificates"
              >
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Verified Showcase</span>
              </span>
            )}
          </div>
        </div>

        {/* Active Filter Telemetry Strip */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span>
            DISPLAYING{' '}
            <strong className="text-amber-300">{filteredCertificates.length}</strong>{' '}
            OF <strong className="text-white">{certificates.length}</strong>{' '}
            CREDENTIALS
            {selectedIssuer !== 'All' && (
              <span className="ml-2 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200">
                ISSUER: {selectedIssuer}
              </span>
            )}
          </span>
          {(selectedIssuer !== 'All' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                setSelectedIssuer('All');
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-amber-300 hover:border-amber-400/50 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Inline Admin Certificate Studio */}
        <AnimatePresence>
          {isAdmin && isStudioOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <CertificateAdminStudio
                initialEditingCert={studioTarget}
                onClearExternalEdit={() => setStudioTarget(null)}
                onCollapse={() => setIsStudioOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Certificates Grid */}
        {loading && certificates.length === 0 ? (
          <div className="text-center py-12 font-mono text-xs text-emerald-400">
            SYNCHRONIZING CREDENTIAL VAULT...
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl bg-slate-900/50 border border-slate-800 font-mono text-xs text-slate-400 space-y-3">
            <p>
              No certificates found
              {selectedIssuer !== 'All' ? ` for issuer "${selectedIssuer}"` : ''}.
            </p>
            {(selectedIssuer !== 'All' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedIssuer('All');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/50 text-amber-200 hover:bg-amber-400 hover:text-slate-950 font-semibold transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Show All Issuers</span>
              </button>
            )}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredCertificates.map((cert) => (
                <motion.div
                  key={cert.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="h-full"
                >
                  <CertificateCardFrame
                    certificate={cert}
                    isAdmin={isAdmin}
                    confirmDeleteId={confirmDeleteId}
                    onInspect={(c) => setInspectingCert(c)}
                    onEdit={handleOpenEdit}
                    onRequestDelete={(id) => setConfirmDeleteId(id)}
                    onConfirmDelete={(id) => void handleConfirmDelete(id)}
                    onCancelDelete={() => setConfirmDeleteId(null)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Certificate High-Resolution Inspection Modal */}
      <AnimatePresence>
        {inspectingCert && (
          <div
            className="fixed inset-0 z-[74] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
            onClick={() => setInspectingCert(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full my-6"
            >
              <ElectricBorder
                color={
                  inspectingCert.overlayType === 'lightning'
                    ? inspectingCert.lightningColor
                    : inspectingCert.borderColor
                }
                speed={1.2}
                chaos={0.12}
                borderRadius={16}
              >
                <div className="bg-[#041A10] border-2 border-amber-400/70 rounded-2xl p-5 sm:p-6 shadow-2xl font-mono text-slate-200 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-start justify-between gap-4 border-b border-emerald-500/30 pb-4 mb-5">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-amber-300 mb-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>
                          {inspectingCert.issuer.toUpperCase()} // CREDENTIAL_VIEW
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white">
                        {inspectingCert.title}
                      </h3>
                      <p className="text-xs text-emerald-300 mt-1">
                        {inspectingCert.issuedDate}
                        {inspectingCert.credentialId
                          ? ` • ID: ${inspectingCert.credentialId}`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectingCert(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-emerald-950/60 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Full Green Screen Certificate Preview */}
                  <div className="rounded-xl border border-emerald-400/50 bg-[#02120B] p-3 mb-5 shadow-[inset_0_0_40px_rgba(16,185,129,0.22)]">
                    {inspectingCert.imageDataUrl ? (
                      <img
                        src={inspectingCert.imageDataUrl}
                        alt={inspectingCert.title}
                        className="w-full max-h-[55vh] object-contain rounded-lg mx-auto"
                      />
                    ) : (
                      <div className="py-12 px-6 text-center flex flex-col items-center">
                        <Award className="w-12 h-12 text-amber-300 mb-3" />
                        <p className="text-sm font-bold text-white">
                          {inspectingCert.title}
                        </p>
                        <p className="text-xs text-emerald-300 mt-1">
                          Issued by {inspectingCert.issuer}
                        </p>
                      </div>
                    )}
                  </div>

                  {inspectingCert.notes && (
                    <div className="p-4 rounded-xl bg-[#03160D] border border-emerald-500/35 mb-5">
                      <span className="text-[11px] uppercase tracking-wider text-emerald-400 block mb-1.5">
                        Brian&apos;s Live Notes & Activities
                      </span>
                      <p className="font-sans text-sm text-emerald-50 leading-relaxed">
                        {inspectingCert.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-500/20">
                    <span className="text-[11px] text-slate-400">
                      Overlay: {inspectingCert.overlayType} • Screen:{' '}
                      {inspectingCert.screenTheme}
                    </span>

                    <div className="flex items-center gap-2">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = inspectingCert;
                            setInspectingCert(null);
                            handleOpenEdit(target);
                          }}
                          className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Edit Effects & Notes
                        </button>
                      )}
                      {inspectingCert.verifyUrl && (
                        <a
                          href={inspectingCert.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs"
                        >
                          <span>Verify Credential</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </ElectricBorder>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
