import React from 'react';
import { ArrowUp, Github, Linkedin, Lock, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { VisitorIntelBadge } from './VisitorIntelBadge';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Arsenal', href: '#arsenal' },
  { label: 'Projects', href: '#projects' },
  { label: 'Labs', href: '#labs' },
  { label: 'Practice', href: '#practice' },
  { label: 'Contact', href: '#contact' },
];

export const Footer: React.FC = () => {
  const { isAdmin, signInAsAdmin, signOutAdmin, openAdminPanel } = useAuth();
  const { siteConfig } = useSiteConfig();

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="main-footer"
      className="bg-[#080E19] border-t border-slate-800/80 py-10 text-[#94A3B8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Identity */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#111F33] border border-[#A3E635]/40 flex items-center justify-center text-[#A3E635]">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2L4 5.5v6.5c0 5 3.4 9.4 8 10.5 4.6-1.1 8-5.5 8-10.5V5.5L12 2z" />
                  <path d="M9.5 12l1.8 1.8L15 10" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-[#F8FAFC] tracking-wide">
                  {DEVELOPER_INFO.name}
                </p>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#94A3B8]">
                  Cybersecurity Portfolio
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="text-[#94A3B8] hover:text-[#A3E635] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Socials & Back to Top */}
          <div className="flex items-center gap-2.5">
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="p-2 rounded-lg bg-[#111F33] border border-slate-800 text-[#94A3B8] hover:text-[#A3E635] hover:border-[#A3E635]/40 transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="p-2 rounded-lg bg-[#111F33] border border-slate-800 text-[#94A3B8] hover:text-[#A3E635] hover:border-[#A3E635]/40 transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <button
              onClick={scrollToTop}
              title="Back to top"
              aria-label="Back to top"
              className="p-2 rounded-lg bg-[#111F33] border border-slate-800 text-[#94A3B8] hover:text-[#A3E635] hover:border-[#A3E635]/40 transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright & Subtle Controls */}
        <div className="mt-8 pt-5 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-[#94A3B8]">
            © {new Date().getFullYear()} Brian Semakula Magala · Ethical Hacking &amp; Authorized Security Research Only.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <VisitorIntelBadge />

            {isAdmin && (
              <button
                type="button"
                onClick={() => openAdminPanel('overview')}
                className="inline-flex items-center gap-1 text-[#A3E635] hover:text-[#84CC16] font-mono text-[11px] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Admin Console</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isAdmin) {
                  void signOutAdmin();
                } else {
                  void signInAsAdmin();
                }
              }}
              className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#F8FAFC] font-mono text-[11px] transition-colors cursor-pointer"
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-[#A3E635]" />
                  <span className="text-[#A3E635]">Admin Active (Sign Out)</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-slate-500" />
                  <span>Admin Sign In</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
