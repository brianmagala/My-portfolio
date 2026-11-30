import React, { useState, useEffect } from 'react';
import { ArrowUp, Lock, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { VisitorIntelBadge } from './VisitorIntelBadge';

export const Footer: React.FC = () => {
  const [latency, setLatency] = useState(14);
  const { isAdmin, signInAsAdmin, signOutAdmin, openAdminPanel } = useAuth();
  const { siteConfig } = useSiteConfig();

  // Periodic latency simulation for dynamic tech vibe
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.floor(Math.random() * 8) + 11);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="main-footer" className="bg-[#070A10] border-t border-slate-800/80 py-8 relative text-slate-400 font-mono text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Copyright and Dev Info */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span className="text-white font-bold flex items-center gap-1.5">
              <span className="text-cyan-400">&lt;SBM/&gt;</span>
              {DEVELOPER_INFO.name}
            </span>
            <span className="hidden sm:inline text-slate-700">|</span>
            <span className="text-slate-400">
              © {new Date().getFullYear()} All Rights Reserved.
            </span>
          </div>

          {/* Dynamic System Status & Visitor Intel */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
            <VisitorIntelBadge />

            <div 
              id="system-status-badge"
              className="px-3.5 py-1.5 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-400 font-medium text-xs flex items-center gap-2 shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Status: {siteConfig.systemStatus}</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-400 text-[11px] font-mono">{latency}ms ping</span>
            </div>

            {/* Scroll to Top Button */}
            <button
              onClick={scrollToTop}
              title="Scroll to top"
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Bottom Sub-strip */}
        <div className="mt-6 pt-4 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <span>
            Crafted for high-performance systems engineering & security audits.
          </span>
          <div className="flex items-center gap-4 text-slate-500">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-cyan-500" /> AES-256 / SHA-256
            </span>
            <span>Java • Python • PHP • Cyber</span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openAdminPanel('overview')}
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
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
              className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Admin Active (Sign Out)</span>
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
