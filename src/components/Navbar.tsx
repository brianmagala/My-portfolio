import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Github,
  Linkedin,
  Lock,
  LogOut,
  SlidersHorizontal,
  Camera,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useProfilePicture } from '../context/ProfilePictureContext';

interface NavbarProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Journey', href: '#journey' },
  { name: 'Projects', href: '#projects' },
  { name: 'Certifications', href: '#certificates' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenResume }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { isAdmin, isSigningIn, authError, clearAuthError, signInAsAdmin, signOutAdmin, openAdminPanel } = useAuth();
  const { openUploadModal } = useProfilePicture();
  const { siteConfig } = useSiteConfig();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);

      const sections = ['home', 'dashboard', 'about', 'skills', 'journey', 'platforms', 'projects', 'labs', 'terminal', 'certificates', 'contact'];
      const scrollPos = window.scrollY + 180;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            // Map sub-sections cleanly to primary nav links
            if (section === 'dashboard') setActiveSection('home');
            else if (section === 'platforms') setActiveSection('journey');
            else if (section === 'labs') setActiveSection('projects');
            else setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#080E19]/92 backdrop-blur-md border-b border-slate-800/90 shadow-lg shadow-black/30 py-3'
          : 'bg-[#080E19]/75 backdrop-blur-sm border-b border-slate-800/40 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Personal Brand Logo + BRIAN MAGALA + CYBERSECURITY PORTFOLIO */}
        <a
          href="#home"
          id="nav-logo"
          className="flex items-center gap-3 shrink-0 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#111F33] border border-[#A3E635]/40 flex items-center justify-center group-hover:border-[#A3E635] transition-colors shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2.5L4 6V11.8C4 16.8 7.4 21.1 12 22.5C16.6 21.1 20 16.8 20 11.8V6L12 2.5Z"
                stroke="#A3E635"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 11.5L11.2 13.2L15 9.4"
                stroke="#22D3EE"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col leading-tight whitespace-nowrap">
            <span className="text-sm font-bold tracking-wider text-[#F8FAFC] group-hover:text-[#A3E635] transition-colors">
              BRIAN MAGALA
            </span>
            <span className="text-[10px] font-mono tracking-[0.16em] text-[#94A3B8] uppercase">
              CYBERSECURITY PORTFOLIO
            </span>
          </div>
        </a>

        {/* Center: Desktop Navigation Links */}
        <nav id="desktop-nav" aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((link) => {
            const target = link.href.slice(1);
            const isActive = activeSection === target;
            return (
              <a
                key={link.name}
                href={link.href}
                id={`nav-link-${link.name.toLowerCase()}`}
                className={`relative px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#A3E635]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {link.name}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-3.5 right-3.5 h-[2px] rounded-full bg-[#A3E635]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Contact CTA + LinkedIn & GitHub + Admin (only subtle icon when logged out, controls when admin) */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Brian Magala GitHub Profile"
            title="GitHub"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111F33] border border-transparent hover:border-slate-700 transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>

          <a
            href={siteConfig.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Brian Magala LinkedIn Profile"
            title="LinkedIn"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#22D3EE] hover:bg-[#111F33] border border-transparent hover:border-slate-700 transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => openAdminPanel('overview')}
                id="nav-admin-console-btn"
                title="Open Admin Console (Ctrl+Shift+A)"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#22D3EE] bg-[#111F33] border border-[#22D3EE]/40 hover:border-[#22D3EE] transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
              <button
                type="button"
                onClick={openUploadModal}
                id="nav-upload-photo-btn"
                title="Change Profile Photo"
                className="p-2 rounded-lg text-[#94A3B8] hover:text-[#A3E635] bg-[#111F33] border border-slate-700 hover:border-[#A3E635]/50 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                id="nav-admin-logout-btn"
                title="Sign out of Admin mode"
                className="p-2 rounded-lg text-[#94A3B8] hover:text-rose-400 bg-[#111F33] border border-slate-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void signInAsAdmin()}
              id="nav-admin-login-btn"
              aria-label="Admin Sign In"
              title="Owner Sign In"
              className="p-2 rounded-lg text-slate-500 hover:text-[#A3E635] hover:bg-[#111F33] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}

          <a
            href="#contact"
            id="nav-contact-btn"
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap bg-[#A3E635] text-[#080E19] hover:bg-[#84CC16] transition-colors shadow-sm"
          >
            Contact
          </a>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          id="mobile-menu-toggle"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="lg:hidden p-2.5 rounded-lg bg-[#111F33] border border-slate-700 text-[#F8FAFC] hover:text-[#A3E635] hover:border-[#A3E635]/50 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-[#080E19]/98 backdrop-blur-xl border-t border-slate-800 px-5 py-5 shadow-2xl"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((link) => {
              const isActive = activeSection === link.href.slice(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between py-3 px-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111F33] text-[#A3E635] border border-[#A3E635]/30'
                      : 'text-[#F8FAFC] hover:bg-[#111F33]'
                  }`}
                >
                  <span>{link.name}</span>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </a>
              );
            })}
            {siteConfig.showLabsSection && (
              <a
                href="#labs"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 px-3 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111F33]"
              >
                <span>Security Labs</span>
                <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
              </a>
            )}
            <a
              href="#terminal"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 px-3 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111F33]"
            >
              <span>Terminal</span>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </a>
          </nav>

          <div className="mt-4 pt-4 border-t border-slate-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#111F33] border border-slate-700 text-xs font-medium text-[#F8FAFC]"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#111F33] border border-slate-700 text-xs font-medium text-[#22D3EE]"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenResume();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#111F33] border border-slate-700 text-sm font-medium text-[#F8FAFC] cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#22D3EE]" />
              <span>View CV / Resume</span>
            </button>

            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center py-3 rounded-lg bg-[#A3E635] text-[#080E19] text-sm font-semibold"
            >
              Contact Me
            </a>

            <div className="pt-1 flex items-center justify-between">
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
                className="text-xs font-mono text-[#94A3B8] hover:text-[#A3E635] flex items-center gap-1.5 py-2 cursor-pointer"
              >
                {isAdmin ? <LogOut className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{isAdmin ? 'Sign out Admin' : 'Owner Sign In'}</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAdminPanel('overview');
                  }}
                  className="text-xs font-mono text-[#22D3EE] hover:underline py-2 cursor-pointer"
                >
                  Open Admin Console
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Auth Error */}
      {authError && (
        <div className="max-w-xl mx-auto mt-2 px-4">
          <div className="rounded-lg bg-rose-950/95 border border-rose-500/40 px-4 py-2.5 text-xs font-mono text-rose-200 flex items-center justify-between gap-3 shadow-xl">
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
