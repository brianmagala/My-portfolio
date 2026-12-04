import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  ExternalLink,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCertificates } from '../context/CertificatesContext';
import { CertificateItem } from '../types';
import {
  CertificateCardFrame,
  buildCertificateColorVars,
} from './CertificateCardFrame';
import { CertificateAdminStudio } from './CertificateAdminStudio';
import { ElectricBorder } from './ElectricBorder';

const CORE_ISSUERS = ['TryHackMe', 'PortSwigger', 'Hack The Box', 'HackVerse'] as const;

function normalizeIssuerKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isEarnedCertificate(cert: CertificateItem): boolean {
  const combined = `${cert.title} ${cert.issuedDate} ${cert.notes}`.toLowerCase();
  if (combined.includes('planned') || combined.includes('not earned yet')) {
    return false;
  }
  return Boolean(cert.credentialId.trim() || cert.imageDataUrl.trim());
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
    const seenExtra = new Set<string>(['all']);
    for (const cert of certificates) {
      const trimmed = cert.issuer.trim();
      if (!trimmed) continue;
      const key = normalizeIssuerKey(trimmed);
      if (key && !coreMap.has(key) && !seenExtra.has(key)) {
        seenExtra.add(key);
        extraIssuers.push(trimmed);
      }
    }

    const ordered = [...CORE_ISSUERS, ...extraIssuers];
    return [
      { label: 'All', count: certificates.length },
      ...ordered.map((label) => {
        const key = normalizeIssuerKey(label);
        const count = certificates.filter((c) => normalizeIssuerKey(c.issuer) === key).length;
        return { label, count };
      }),
    ];
  }, [certificates]);

  const filteredCertificates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedKey = normalizeIssuerKey(selectedIssuer);

    return certificates.filter((cert) => {
      if (selectedIssuer !== 'All' && normalizeIssuerKey(cert.issuer) !== selectedKey) {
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

  const earnedList = useMemo(
    () => filteredCertificates.filter(isEarnedCertificate),
    [filteredCertificates]
  );
  const plannedList = useMemo(
    () => filteredCertificates.filter((c) => !isEarnedCertificate(c)),
    [filteredCertificates]
  );

  const handleToggleIssuer = (issuerLabel: string) => {
    if (issuerLabel === 'All') {
      setSelectedIssuer('All');
      return;
    }
    setSelectedIssuer((prev) =>
      normalizeIssuerKey(prev) === normalizeIssuerKey(issuerLabel) ? 'All' : issuerLabel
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

  const renderGrid = (items: CertificateItem[]) => (
    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <AnimatePresence mode="popLayout">
        {items.map((cert) => (
          <motion.div
            key={cert.id}
            layout
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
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
  );

  return (
    <section
      id="certificates"
      className="fx-section py-20 sm:py-24 bg-[#0D1728]/55 border-y border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-10"
        >
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#A3E635]">
            Certifications & Learning Goals
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Earned Credentials & Planned Objectives
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Clearly separating completed, verifiable certificates from active and upcoming roadmap targets—never claiming unattained credentials.
          </p>
        </motion.div>

        {/* Filter Bar + Admin Studio Toggle */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6">
          <div
            role="group"
            aria-label="Filter certificates by issuer"
            className="flex flex-wrap items-center gap-2"
          >
            {issuerFilters.map(({ label, count }, idx) => {
              const isSelected =
                label === 'All'
                  ? selectedIssuer === 'All'
                  : normalizeIssuerKey(selectedIssuer) === normalizeIssuerKey(label);

              return (
                <button
                  key={`${normalizeIssuerKey(label) || 'issuer'}-${idx}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleIssuer(label)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                      : 'bg-[#111F33] text-[#94A3B8] border border-slate-800 hover:text-[#F8FAFC]'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      isSelected ? 'text-[#080E19]/80' : 'text-slate-500'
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
                placeholder="Search certificates or goals..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#080E19] border border-slate-800 text-xs font-mono text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#A3E635]/60"
              />
            </div>

            {isAdmin && (
              <button
                type="button"
                id="admin-toggle-cert-studio-btn"
                onClick={() => {
                  if (!isStudioOpen) setStudioTarget(null);
                  setIsStudioOpen((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  isStudioOpen
                    ? 'bg-[#111F33] border border-[#22D3EE]/50 text-[#22D3EE]'
                    : 'bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19]'
                }`}
              >
                {isStudioOpen ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Hide Certificate Studio</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Upload / Edit Certificates</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Inline Admin Certificate Studio */}
        <AnimatePresence>
          {isAdmin && isStudioOpen && (
            <motion.div
              key="cert-admin-studio"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-10"
            >
              <CertificateAdminStudio
                initialEditingCert={studioTarget}
                onClearExternalEdit={() => setStudioTarget(null)}
                onCollapse={() => setIsStudioOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Certificates Vault Content */}
        {loading && certificates.length === 0 ? (
          <div className="text-center py-12 font-mono text-xs text-[#A3E635]">
            Loading certifications...
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl bg-[#111F33] border border-slate-800 text-sm text-[#94A3B8] space-y-3">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] text-[#080E19] text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Show All Issuers</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Earned Credentials */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#A3E635]" />
                  <h3 className="text-lg font-bold text-[#F8FAFC]">
                    Earned & Verified Certificates
                  </h3>
                </div>
                <span className="text-xs font-mono text-[#A3E635]">
                  {earnedList.length} earned
                </span>
              </div>

              {earnedList.length > 0 ? (
                renderGrid(earnedList)
              ) : (
                <div className="rounded-xl bg-[#111F33] border border-slate-800 p-6 text-sm text-[#94A3B8]">
                  No earned certificates uploaded yet—working through Phase 1 foundations first. Verified certificates uploaded via PDF or image will appear in this section.
                </div>
              )}
            </div>

            {/* Planned Learning Objectives */}
            {plannedList.length > 0 && (
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
                  <div className="flex items-center gap-2.5">
                    <Target className="w-5 h-5 text-[#22D3EE]" />
                    <h3 className="text-lg font-bold text-[#F8FAFC]">
                      In-Progress & Planned Objectives
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#22D3EE]">
                    {plannedList.length} upcoming targets
                  </span>
                </div>

                {renderGrid(plannedList)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* High-Res Certificate Inspection Modal (preserves CertificateCardFrame custom screen colors) */}
      <AnimatePresence>
        {inspectingCert && (
          <div
            key="cert-inspect-modal"
            className="fixed inset-0 z-[74] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
            onClick={() => setInspectingCert(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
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
                <div
                  style={buildCertificateColorVars(inspectingCert)}
                  className="bg-[linear-gradient(135deg,var(--cert-screen-bg),var(--cert-screen-deep))] border-2 border-[var(--cert-border)] rounded-2xl p-5 sm:p-6 shadow-2xl font-mono text-slate-200 max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--cert-screen-border-soft)] pb-4 mb-5">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[var(--cert-border)] mb-1">
                        <ShieldCheck className="w-4 h-4 text-[var(--cert-screen)]" />
                        <span>{inspectingCert.issuer.toUpperCase()} // CREDENTIAL</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white">
                        {inspectingCert.title}
                      </h3>
                      <p className="text-xs text-[var(--cert-screen)] mt-1">
                        {inspectingCert.issuedDate}
                        {inspectingCert.credentialId ? ` • ID: ${inspectingCert.credentialId}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectingCert(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[var(--cert-screen-tint)] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--cert-screen-border)] bg-[var(--cert-screen-deep)] p-3 mb-5 shadow-[inset_0_0_40px_var(--cert-screen-glow)]">
                    {inspectingCert.imageDataUrl ? (
                      <img
                        src={inspectingCert.imageDataUrl}
                        alt={inspectingCert.title}
                        className="w-full max-h-[55vh] object-contain rounded-lg mx-auto"
                      />
                    ) : (
                      <div className="py-12 px-6 text-center flex flex-col items-center">
                        <Award className="w-12 h-12 text-[var(--cert-border)] mb-3" />
                        <p className="text-sm font-bold text-white">{inspectingCert.title}</p>
                        <p className="text-xs text-[var(--cert-screen)] mt-1">
                          Issued by {inspectingCert.issuer}
                        </p>
                      </div>
                    )}
                  </div>

                  {inspectingCert.notes && (
                    <div className="p-4 rounded-xl bg-[var(--cert-screen-deep)] border border-[var(--cert-screen-border-soft)] mb-5">
                      <span className="text-[11px] uppercase tracking-wider text-[var(--cert-screen)] block mb-1.5">
                        Notes & Progress
                      </span>
                      <p className="font-sans text-sm text-slate-100 leading-relaxed">
                        {inspectingCert.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--cert-screen-border-soft)]">
                    <span className="text-[11px] text-slate-400">
                      Status: {isEarnedCertificate(inspectingCert) ? 'Earned Credential' : 'Planned Objective'}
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
                          className="px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-bold text-xs cursor-pointer"
                        >
                          Edit Certificate
                        </button>
                      )}
                      {inspectingCert.verifyUrl && (
                        <a
                          href={inspectingCert.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--cert-screen)] hover:opacity-90 text-slate-950 font-bold text-xs"
                        >
                          <span>Verify Link</span>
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
