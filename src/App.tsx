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
import { PersonalDashboard } from './components/PersonalDashboard';
import { About } from './components/About';
import { ProfileUploadSection } from './components/ProfileUploadSection';
import { Skills } from './components/Skills';
import { Journey } from './components/Journey';
import { EthicalArsenalSection } from './components/EthicalArsenalSection';
import { PlatformProfiles } from './components/PlatformProfiles';
import { Projects } from './components/Projects';
import { LabsSection } from './components/LabsSection';
import { CyberPracticeHub } from './components/CyberPracticeHub';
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
  const { siteConfig, themeConfig } = useSiteConfig();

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

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const borderDuration =
      themeConfig.borderTransitionSpeed === 'fast'
        ? '150ms'
        : themeConfig.borderTransitionSpeed === 'slow'
        ? '550ms'
        : '300ms';
    const shimmerDuration =
      themeConfig.profileShimmerSpeed === 'fast'
        ? '2.1s'
        : themeConfig.profileShimmerSpeed === 'slow'
        ? '5.4s'
        : '3.4s';

    root.style.setProperty('--accent-primary', themeConfig.accentPrimaryColor);
    root.style.setProperty('--accent-cyan', themeConfig.accentSecondaryColor);
    root.style.setProperty('--theme-card-border', themeConfig.cardBorderColor);
    root.style.setProperty('--theme-hover-border', themeConfig.hoverBorderColor);
    root.style.setProperty('--theme-border-duration', borderDuration);
    root.style.setProperty('--profile-border-color', themeConfig.profileBorderColor);
    root.style.setProperty('--profile-shimmer-color', themeConfig.profileShimmerColor);
    root.style.setProperty('--profile-shimmer-duration', shimmerDuration);

    const isDefaultMatrix = themeConfig.heroAccentColor.toUpperCase() === '#00FF41';
    root.style.setProperty('--hero-bg', themeConfig.heroBgColor);
    root.style.setProperty('--hero-accent', themeConfig.heroAccentColor);
    root.style.setProperty(
      '--hero-electric',
      isDefaultMatrix
        ? '#008F11'
        : `color-mix(in srgb, ${themeConfig.heroAccentColor} 58%, #000000)`
    );
    root.style.setProperty(
      '--hero-highlight',
      isDefaultMatrix
        ? '#39FF14'
        : `color-mix(in srgb, ${themeConfig.heroAccentColor} 78%, #FFFFFF)`
    );
    root.style.setProperty('--hero-violet', '#8A2BE2');
    root.style.setProperty('--hero-cyan', themeConfig.heroSecondaryColor);
    root.style.setProperty('--hero-secondary', themeConfig.heroSecondaryColor);
    root.style.setProperty(
      '--hero-glow-ratio',
      (themeConfig.heroGlowIntensity / 100).toFixed(2)
    );
    root.style.setProperty(
      '--hero-circuit-opacity',
      (themeConfig.heroCircuitOpacity / 100).toFixed(2)
    );
    const animFactor = Math.max(0.25, themeConfig.heroAnimationIntensity / 100);
    const nodeDuration = `${(5.2 - animFactor * 2.8).toFixed(2)}s`;
    root.style.setProperty('--hero-node-duration', nodeDuration);

    root.dataset.borderFx = themeConfig.borderTransitionStyle;
    root.dataset.hoverLift = String(themeConfig.cardHoverLift);
    root.dataset.hoverShimmer = String(themeConfig.sectionShimmerOnHover);
    root.dataset.bgPattern = themeConfig.backgroundPattern;
  }, [themeConfig]);

  return (
    <div className="min-h-screen bg-[#080E19] text-[#F8FAFC] selection:bg-[#A3E635]/25 selection:text-[#A3E635] relative overflow-x-hidden">
      {/* Top Viewport Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/* Keyboard Navigation HUD & Offline Banner */}
      <CyberBreachOverlay />

      {/* Optional Opt-In Sound System */}
      <CyberSoundSystem />

      {/* Sticky Top Header */}
      <Navbar onOpenResume={() => setIsResumeModalOpen(true)} />

      {/* Live Admin Broadcast / Notice Banner */}
      {siteConfig.maintenanceBanner && (
        <div className="relative z-40 mt-20 mx-auto max-w-5xl px-4">
          <div className="rounded-lg bg-amber-950/80 border border-amber-500/40 px-4 py-2 text-center font-mono text-xs text-amber-200 shadow-lg">
            Notice: {siteConfig.maintenanceBanner}
          </div>
        </div>
      )}

      <div id="app-content-shell">
        <main>
          {/* Hero Section */}
          <Hero onOpenResume={() => setIsResumeModalOpen(true)} />

          {/* Personal Cybersecurity Dashboard */}
          <PersonalDashboard />

          {/* About Section */}
          <About />

          {/* Admin-Only Profile Picture Synchronization Section */}
          <ProfileUploadSection />

          {/* Technical Skills & Architecture Graph */}
          <Skills />

          {/* Ethical Hacking Methodology & Toolkit Arsenal */}
          <EthicalArsenalSection />

          {/* Cybersecurity Learning Journey */}
          <Journey />

          {/* TryHackMe & Hack The Box Profiles */}
          <PlatformProfiles />

          {/* Projects Gallery */}
          <Projects />

          {/* Structured Security Labs */}
          {siteConfig.showLabsSection && <LabsSection />}

          {/* Interactive Cyber Practice Hub (Quiz, Command Drill, Field Tips) */}
          <CyberPracticeHub />

          {/* Interactive Terminal CLI */}
          <TerminalWidget />

          {/* Certifications & Learning Objectives */}
          <CertificatesSection />

          {/* Interactive Defense Matrix (Admin-toggleable) */}
          {siteConfig.showDefenseGrid && <DefenseGridSection />}

          {/* Contact Section */}
          <Contact />
        </main>

        {/* Minimal Footer */}
        <Footer />
      </div>

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
      />

      {/* Admin-Only Profile Picture Upload Modal */}
      <ProfileUploadModal />

      {/* Admin Command Center */}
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
