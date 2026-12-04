import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ShieldCheck, WifiOff, Keyboard, X } from 'lucide-react';

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string;
  addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

interface NavigateOptions {
  highlight?: boolean;
  focusSelector?: string;
}

interface KeybindDefinition {
  keys: string;
  label: string;
  targetId: string;
  highlight?: boolean;
  focusSelector?: string;
}

const KEYBIND_SHORTCUTS: KeybindDefinition[] = [
  {
    keys: 'Ctrl + K',
    label: 'Jump & Focus Terminal',
    targetId: 'terminal',
    highlight: true,
    focusSelector: '#terminal-cli-input',
  },
  {
    keys: 'Ctrl + S',
    label: 'Jump to Technical Skills',
    targetId: 'skills',
    highlight: true,
  },
  {
    keys: 'Ctrl + J',
    label: 'Jump to Projects Gallery',
    targetId: 'projects',
    highlight: true,
  },
  {
    keys: 'Ctrl + L',
    label: 'Jump to Security Labs',
    targetId: 'labs',
    highlight: true,
  },
  { keys: 'Alt + 1', label: 'Home (Hero)', targetId: 'home', highlight: true },
  { keys: 'Alt + 2', label: 'About Me', targetId: 'about', highlight: true },
  { keys: 'Alt + 3', label: 'Skills Matrix', targetId: 'skills', highlight: true },
  { keys: 'Alt + 4', label: 'Projects & Labs', targetId: 'projects', highlight: true },
  { keys: 'Alt + 5', label: 'Certifications', targetId: 'certificates', highlight: true },
  { keys: 'Alt + 6', label: 'Interactive Terminal', targetId: 'terminal', highlight: true, focusSelector: '#terminal-cli-input' },
  { keys: 'Alt + 7', label: 'Contact', targetId: 'contact', highlight: true },
];

export const CyberBreachOverlay: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [isNetworkDegraded, setIsNetworkDegraded] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    return !navigator.onLine;
  });
  const [networkDismissed, setNetworkDismissed] = useState(false);
  const [networkRestoredToast, setNetworkRestoredToast] = useState(false);
  const [showKeybindHud, setShowKeybindHud] = useState(false);
  const highlightTimersRef = useRef<number[]>([]);

  const applySectionHighlight = useCallback(
    (targetId: string) => {
      if (shouldReduceMotion) return;
      highlightTimersRef.current.forEach((id) => window.clearTimeout(id));
      highlightTimersRef.current = [];

      const sectionEl = document.getElementById(targetId);
      if (!sectionEl) return;

      sectionEl.classList.remove('cyber-section-highlight');
      void sectionEl.offsetWidth;
      sectionEl.classList.add('cyber-section-highlight');

      const timer = window.setTimeout(() => {
        sectionEl.classList.remove('cyber-section-highlight');
      }, 1250);
      highlightTimersRef.current.push(timer);
    },
    [shouldReduceMotion]
  );

  const navigateToSection = useCallback(
    (targetId: string, options: NavigateOptions = {}) => {
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      setShowKeybindHud(false);
      targetEl.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', `#${targetId}`);

      if (options.highlight) {
        applySectionHighlight(targetId);
      }

      if (options.focusSelector) {
        window.setTimeout(() => {
          const focusEl = document.querySelector(options.focusSelector!) as HTMLElement | null;
          focusEl?.focus({ preventScroll: true });
        }, 250);
      }
    },
    [applySectionHighlight, shouldReduceMotion]
  );

  // Global keyboard shortcuts (Ctrl+K, Ctrl+S, Ctrl+J, Ctrl+L, Ctrl+Shift+A, ?, Alt+1..7)
  useEffect(() => {
    const isEditableElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const hasPrimaryMod = event.ctrlKey || event.metaKey;

      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'k') {
        event.preventDefault();
        navigateToSection('terminal', { highlight: true, focusSelector: '#terminal-cli-input' });
        return;
      }

      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 's') {
        event.preventDefault();
        navigateToSection('skills', { highlight: true });
        return;
      }

      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'j') {
        event.preventDefault();
        navigateToSection('projects', { highlight: true });
        return;
      }

      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'l') {
        event.preventDefault();
        navigateToSection('labs', { highlight: true });
        return;
      }

      if (hasPrimaryMod && event.shiftKey && !event.altKey && key === 'a') {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('admin-open-panel'));
        return;
      }

      if (
        (hasPrimaryMod && key === '/') ||
        (!hasPrimaryMod && !event.altKey && event.key === '?' && !isEditableElement(event.target))
      ) {
        event.preventDefault();
        setShowKeybindHud((prev) => !prev);
        return;
      }

      if (event.key === 'Escape' && showKeybindHud) {
        setShowKeybindHud(false);
        return;
      }

      if (event.altKey && !hasPrimaryMod && !event.shiftKey) {
        const altRoutes: Record<string, { id: string; focus?: string }> = {
          '1': { id: 'home' },
          '2': { id: 'about' },
          '3': { id: 'skills' },
          '4': { id: 'projects' },
          '5': { id: 'certificates' },
          '6': { id: 'terminal', focus: '#terminal-cli-input' },
          '7': { id: 'contact' },
        };

        const route = altRoutes[key];
        if (route) {
          event.preventDefault();
          navigateToSection(route.id, { highlight: true, focusSelector: route.focus });
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      highlightTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [navigateToSection, showKeybindHud]);

  // Listen for programmatic navigation events (e.g., Run in Kali from Labs)
  useEffect(() => {
    const handleCyberNavigate = (event: Event) => {
      const customEvent = event as CustomEvent<{
        targetId?: string;
        highlight?: boolean;
        focusSelector?: string;
      }>;
      const detail = customEvent.detail;
      if (!detail?.targetId) return;
      navigateToSection(detail.targetId, {
        highlight: detail.highlight,
        focusSelector: detail.focusSelector,
      });
    };

    window.addEventListener('cyber-navigate', handleCyberNavigate);
    return () => window.removeEventListener('cyber-navigate', handleCyberNavigate);
  }, [navigateToSection]);

  // Smooth scrolling for #section links
  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const targetId = href.slice(1);
      if (!document.getElementById(targetId)) return;

      event.preventDefault();
      navigateToSection(targetId);
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [navigateToSection]);

  // Monitor offline status cleanly without screen jitter
  useEffect(() => {
    const checkConnection = () => {
      const offline = !navigator.onLine;
      setIsNetworkDegraded((prev) => {
        if (prev && !offline) {
          setNetworkRestoredToast(true);
          window.setTimeout(() => setNetworkRestoredToast(false), 2600);
        }
        return offline;
      });
      if (offline) setNetworkDismissed(false);
    };

    const handleOffline = () => {
      setIsNetworkDegraded(true);
      setNetworkDismissed(false);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', checkConnection);
    const nav = navigator as NavigatorWithConnection;
    nav.connection?.addEventListener('change', checkConnection);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', checkConnection);
      nav.connection?.removeEventListener('change', checkConnection);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {isNetworkDegraded && !networkDismissed && (
          <motion.div
            key="network-offline-banner"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-4 right-4 z-[65] max-w-sm rounded-xl bg-[#0D1728]/95 border border-rose-500/40 px-4 py-3 text-xs shadow-xl backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-rose-300 font-semibold">Connection Offline</div>
                <p className="text-[#94A3B8] text-[11px] mt-0.5">
                  You appear offline. Cached portfolio content remains available.
                </p>
                <button
                  type="button"
                  onClick={() => setNetworkDismissed(true)}
                  className="mt-2 px-2.5 py-1 rounded bg-[#111F33] border border-slate-700 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {networkRestoredToast && (
          <motion.div
            key="network-restored-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-4 right-4 z-[65] rounded-xl bg-[#0D1728]/95 border border-[#A3E635]/50 px-4 py-2.5 text-xs text-[#A3E635] shadow-xl flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Connection restored</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showKeybindHud && (
          <div
            key="keybind-hud-modal"
            className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowKeybindHud(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#0D1728] border border-slate-700/80 p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2 text-[#A3E635] text-sm font-semibold font-mono">
                  <Keyboard className="w-4 h-4" />
                  <span>Keyboard Navigation</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKeybindHud(false)}
                  aria-label="Close shortcuts menu"
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
                {KEYBIND_SHORTCUTS.map((item) => (
                  <button
                    key={item.keys}
                    type="button"
                    onClick={() =>
                      navigateToSection(item.targetId, {
                        highlight: item.highlight,
                        focusSelector: item.focusSelector,
                      })
                    }
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#111F33] border border-slate-800 hover:border-[#A3E635]/50 transition-all text-left cursor-pointer"
                  >
                    <span className="text-xs text-[#F8FAFC]">{item.label}</span>
                    <kbd className="px-2 py-0.5 rounded bg-[#080E19] border border-slate-700 font-mono text-[11px] text-[#22D3EE] shrink-0">
                      {item.keys}
                    </kbd>
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                <span>Press ? or Ctrl+/ to toggle</span>
                <span>ESC to close</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
