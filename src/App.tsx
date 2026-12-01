import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SiteConfigProvider, useSiteConfig } from './context/SiteConfigContext';
import { ProjectsProvider } from './context/ProjectsContext';
import { LabsProvider } from './context/LabsContext';
import { CertificatesProvider } from './context/CertificatesContext';
import { ProfilePictureProvider } from './context/ProfilePictureContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { CyberBreachOverlay } from './components/CyberBreachOverlay';
import { CyberSoundSystem } from './components/CyberSoundSystem';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { ProfileUploadSection } from './components/ProfileUploadSection';
import { Skills } from './components/Skills';
import { Journey } from './components/Journey';
import { Projects } from './components/Projects';
import { LabsSection } from './components/LabsSection';
import { TerminalWidget } from './components/Terminal';
import { CertificatesSection } from './components/CertificatesSection';
import { DefenseGridSection } from './components/DefenseGridSection';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { ProfileUploadModal } from './components/ProfileUploadModal';
import { AdminControlPanel } from './components/AdminControlPanel';

const PortfolioContent: React.FC = () => {
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const { siteConfig } = useSiteConfig();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-200 selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      {/* Full-Viewport Subtle CRT Scanlines Overlay */}
      <div
        id="crt-scanlines-overlay"
        aria-hidden="true"
        className="fixed inset-0 z-[55] pointer-events-none crt-ambient-overlay"
      />

      {/* Top Viewport Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/* Cyber Breach & Network Stutter Transition Overlay */}
      <CyberBreachOverlay />

      {/* Global Cyber Hover & Click Sound Bank */}
      <CyberSoundSystem />

      {/* Top Sticky Header */}
      <Navbar onOpenResume={() => setIsResumeModalOpen(true)} />

      {/* Live Admin Broadcast / Notice Banner */}
      {siteConfig.maintenanceBanner && (
        <div className="relative z-40 mt-20 mx-auto max-w-5xl px-4">
          <div className="rounded-lg bg-amber-950/80 border border-amber-500/40 px-4 py-2 text-center font-mono text-xs text-amber-200 shadow-lg">
            [NOTICE] // {siteConfig.maintenanceBanner}
          </div>
        </div>
      )}

      {/* Page Content Shell (targeted by cyber stutter transitions) */}
      <div id="app-content-shell">
        {/* Main Sections */}
        <main>
          {/* Hero Section with dynamic role typing & cyber avatar */}
          <Hero onOpenResume={() => setIsResumeModalOpen(true)} />

          {/* About Section with pillars & architecture telemetry */}
          <About />

          {/* Admin-Only Profile Picture & Identity Synchronization Section */}
          <ProfileUploadSection />

          {/* Interactive Skills & Matrix Section */}
          <Skills />

          {/* Public learning journey / roadmap tracker */}
          <Journey />

          {/* Projects Gallery with Interactive Filtering & Simulation Labs */}
          <Projects />

          {/* Interactive Kali Security Labs Section */}
          {siteConfig.showLabsSection && <LabsSection />}

          {/* Interactive DotGrid Defense Matrix (React Bits with GSAP Inertia) */}
          {siteConfig.showDefenseGrid && <DefenseGridSection />}

          {/* Interactive Kali Linux CLI / Terminal Widget */}
          <TerminalWidget />

          {/* Verified Certifications & Live Notes Section */}
          <CertificatesSection />

          {/* Contact Section & Authenticated Social Channels */}
          <Contact />
        </main>

        {/* Minimalist Cyber Footer with Live Status Badge */}
        <Footer />
      </div>

      {/* Interactive Resume Modal Viewer / Downloader */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
      />

      {/* Admin-Only Profile Picture Upload & Preview Modal */}
      <ProfileUploadModal />

      {/* Authenticated Admin-Only Real-Time Command Center */}
      <AdminControlPanel />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteConfigProvider>
          <ProjectsProvider>
            <LabsProvider>
              <CertificatesProvider>
                <ProfilePictureProvider>
                  <PortfolioContent />
                </ProfilePictureProvider>
              </CertificatesProvider>
            </LabsProvider>
          </ProjectsProvider>
        </SiteConfigProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
