import React, { useState, useEffect } from 'react';
import { 
  Terminal as TerminalIcon, 
  Menu, 
  X, 
  FileText, 
  Send, 
  ShieldCheck, 
  ChevronRight,
  Camera,
  Volume2,
  VolumeX,
  Lock,
  LogOut,
  SlidersHorizontal
} from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useProfilePicture } from '../context/ProfilePictureContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { cyberAudio } from '../utils/cyberAudio';

interface NavbarProps {
  onOpenResume: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenResume }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [sfxEnabled, setSfxEnabled] = useState(() => cyberAudio.isEnabled());
  const { avatarUrl, isFullFit, openUploadModal } = useProfilePicture();
  const { isAdmin, isSigningIn, authError, clearAuthError, signInAsAdmin, signOutAdmin, openAdminPanel } = useAuth();
  const { siteConfig } = useSiteConfig();

  useEffect(() => {
    return cyberAudio.subscribe(setSfxEnabled);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = ['home', 'about', 'skills', 'journey', 'projects', 'labs', 'defense-grid', 'terminal', 'certificates', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Skills', href: '#skills' },
    { name: 'Journey', href: '#journey' },
    { name: 'Projects', href: '#projects' },
    ...(siteConfig.showLabsSection ? [{ name: 'Labs', href: '#labs' }] : []),
    { name: 'Terminal', href: '#terminal' },
    { name: 'Certs', href: '#certificates' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#0B0F17]/90 backdrop-blur-md border-b border-cyan-500/20 shadow-lg shadow-black/40 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo / Monogram */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => {
              if (isAdmin) {
                openUploadModal();
              } else {
                window.location.hash = '#home';
              }
            }}
            id="nav-logo"
            title={isAdmin ? 'Admin: Click to change or upload profile photo' : DEVELOPER_INFO.name}
            className="group relative flex items-center gap-3 focus:outline-none cursor-pointer text-left"
          >
            <div className="relative w-10 h-10 rounded-lg bg-slate-900 border border-cyan-500/40 overflow-hidden flex items-center justify-center font-mono font-bold text-cyan-400 group-hover:border-cyan-400 group-hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all">
              <img 
                src={avatarUrl} 
                alt={DEVELOPER_INFO.shortName} 
                referrerPolicy="no-referrer"
                className={`w-full h-full ${isFullFit ? 'object-contain' : 'object-cover object-[center_20%]'} group-hover:scale-110 transition-transform duration-300`}
              />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0B0F17] animate-pulse z-10" />
              {isAdmin && (
                <div className="absolute inset-0 bg-cyan-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="w-4 h-4 text-cyan-300" />
                </div>
              )}
            </div>
            <div className="flex flex-col whitespace-nowrap">
              <span className="font-mono text-sm font-semibold tracking-wider text-slate-100 group-hover:text-cyan-400 transition-colors">
                SEMAKULA BRIAN
              </span>
              <span className="text-[10px] text-slate-400 tracking-widest uppercase font-mono flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400 inline" />
                {isAdmin ? 'ADMIN MODE' : 'SEC-OPS ACTIVE'}
              </span>
            </div>
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav id="desktop-nav" className="hidden md:flex items-center gap-0.5 lg:gap-1">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={link.href}
                id={`nav-link-${link.name.toLowerCase()}`}
                className={`px-2 lg:px-3 py-1.5 rounded-md text-sm font-mono transition-all relative ${
                  isActive
                    ? 'text-cyan-400 font-semibold bg-cyan-950/30 border border-cyan-500/30'
                    : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-800/40'
                }`}
              >
                <span className="text-cyan-500/60 mr-1 text-xs">#</span>
                {link.name}
              </a>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => cyberAudio.toggle()}
            data-sfx-silent="true"
            id="nav-sfx-toggle"
            aria-label={sfxEnabled ? 'Mute cyber sound effects' : 'Enable cyber sound effects'}
            title={sfxEnabled ? 'Cyber SFX: ON (Click to mute)' : 'Cyber SFX: MUTED (Click to enable)'}
            className={`p-2 rounded-md border transition-all cursor-pointer ${
              sfxEnabled
                ? 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 hover:border-cyan-400'
                : 'text-slate-500 border-slate-700 bg-slate-900/60 hover:text-slate-300 hover:border-slate-600'
            }`}
          >
            {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => openAdminPanel('overview')}
                id="nav-admin-console-btn"
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-mono font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
                title="Open Admin Command Center (Ctrl+Shift+A)"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Admin Console</span>
              </button>
              <button
                onClick={openUploadModal}
                id="nav-upload-photo-btn"
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-mono font-medium text-cyan-300 border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/70 hover:border-cyan-400 transition-all cursor-pointer"
                title="Admin: Upload or Change Profile Photo"
              >
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden xl:inline">Photo</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                id="nav-admin-logout-btn"
                title="Sign out of Admin mode"
                className="p-2 rounded-md text-xs font-mono font-medium text-emerald-300 border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-emerald-400" />
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void signInAsAdmin()}
              id="nav-admin-login-btn"
              title="Main Admin Sign In (Brian Magala)"
              className="p-2 rounded-md text-xs font-mono text-slate-400 border border-slate-700 bg-slate-900/60 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={onOpenResume}
            id="nav-resume-btn"
            className="flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-mono font-medium text-slate-200 border border-slate-700 bg-slate-900/60 hover:bg-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Resume</span>
          </button>

          <a
            href="#contact"
            id="nav-contact-btn"
            className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-mono font-semibold whitespace-nowrap text-slate-950 bg-cyan-400 hover:bg-cyan-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Contact Me</span>
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          id="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-[#0B0F17]/95 backdrop-blur-xl border-b border-cyan-500/20 px-6 py-6 shadow-2xl animate-in slide-in-from-top duration-200"
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-base font-mono text-slate-200 hover:text-cyan-400 border-b border-slate-800/60"
              >
                <span>
                  <span className="text-cyan-500 mr-2">#</span>
                  {link.name}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </a>
            ))}

            <div className="pt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => cyberAudio.toggle()}
                data-sfx-silent="true"
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-mono text-sm"
              >
                {sfxEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    <span>Cyber SFX: Enabled</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-500" />
                    <span>Cyber SFX: Muted</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isAdmin) {
                    void signOutAdmin();
                  } else {
                    void signInAsAdmin();
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-mono text-sm"
              >
                {isAdmin ? (
                  <>
                    <LogOut className="w-4 h-4 text-emerald-400" />
                    <span>Sign Out (Admin Active)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-cyan-400" />
                    <span>Admin Sign In</span>
                  </>
                )}
              </button>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAdminPanel('overview');
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-400 text-slate-950 font-mono text-sm font-bold"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Open Admin Console</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openUploadModal();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 text-cyan-300 font-mono text-sm"
                  >
                    <Camera className="w-4 h-4 text-cyan-400" />
                    <span>Change Profile Photo</span>
                  </button>
                </>
              )}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenResume();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-mono text-sm"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>View / Download Resume</span>
              </button>

              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-mono text-sm font-semibold"
              >
                <Send className="w-4 h-4" />
                <span>Contact Brian</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Admin Auth Denial Banner */}
      {authError && (
        <div className="max-w-xl mx-auto mt-2 px-4">
          <div className="rounded-lg bg-rose-950/95 border border-rose-500/50 px-4 py-2.5 text-xs font-mono text-rose-200 flex items-center justify-between gap-3 shadow-xl">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="p-1 text-rose-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
