import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ShieldAlert, ShieldCheck, WifiOff, Lock, Unlock, Terminal, Keyboard, X } from 'lucide-react';
import { cyberAudio } from '../utils/cyberAudio';

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string;
  downlink?: number;
  addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

type BreachPhase = 'idle' | 'stuttering' | 'granted';

interface BreachOptions {
  shortcutLabel?: string;
  highlight?: boolean;
  focusSelector?: string;
}

interface BreachState {
  phase: BreachPhase;
  targetId: string;
  nodeLabel: string;
  hexStream: string;
  progress: number;
  isOfflineFallback: boolean;
  shortcutLabel?: string;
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
    label: 'Jump & Focus Sec-Ops Terminal',
    targetId: 'terminal',
    highlight: true,
    focusSelector: '#terminal-cli-input',
  },
  {
    keys: 'Ctrl + S',
    label: 'Highlight Skills & Dependency Graph',
    targetId: 'skills',
    highlight: true,
  },
  {
    keys: 'Ctrl + J',
    label: 'Jump to Deployed Projects',
    targetId: 'projects',
    highlight: true,
  },
  {
    keys: 'Ctrl + L',
    label: 'Jump to Kali Security Labs',
    targetId: 'labs',
    highlight: true,
  },
  { keys: 'Alt + 1', label: 'Operator Overview (Hero)', targetId: 'home', highlight: true },
  { keys: 'Alt + 2', label: 'Personal Dossier (About)', targetId: 'about', highlight: true },
  { keys: 'Alt + 5', label: 'Active Defense Grid', targetId: 'defense-grid', highlight: true },
  { keys: 'Alt + 7', label: 'Encrypted Comms (Contact)', targetId: 'contact', highlight: true },
];

const SECTION_NODE_LABELS: Record<string, string> = {
  home: 'ROOT // OPERATOR_OVERVIEW',
  about: 'NODE_01 // PERSONAL_DOSSIER',
  'photo-upload': 'NODE_02 // BIOMETRIC_VAULT',
  skills: 'NODE_03 // CAPABILITY_MATRIX',
  projects: 'NODE_04 // DEPLOYED_SYSTEMS',
  labs: 'NODE_04B // KALI_SECURITY_LABS',
  'defense-grid': 'NODE_05 // ACTIVE_DEFENSE_GRID',
  terminal: 'NODE_06 // KALI_SEC_OPS_CLI',
  contact: 'NODE_07 // ENCRYPTED_COMMS',
};

const HEX_SAMPLES = [
  '0x7F4A:9C01 // BYPASSING_PERIMETER_ACL',
  '0x3E11:FF04 // INJECTING_SESSION_TOKEN',
  '0xA92C:00B8 // DECRYPTING_PERSONAL_NODE',
  '0x11D0:77E2 // VERIFYING_RSA_HANDSHAKE',
  '0xC408:55A1 // SYNCING_MEMORY_SEGMENTS',
];

export const CyberBreachOverlay: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [breach, setBreach] = useState<BreachState>({
    phase: 'idle',
    targetId: '',
    nodeLabel: '',
    hexStream: HEX_SAMPLES[0],
    progress: 0,
    isOfflineFallback: false,
  });

  const [isNetworkDegraded, setIsNetworkDegraded] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    return !navigator.onLine;
  });
  const [networkDismissed, setNetworkDismissed] = useState(false);
  const [networkRestoredToast, setNetworkRestoredToast] = useState(false);
  const [showKeybindHud, setShowKeybindHud] = useState(false);

  const timersRef = useRef<number[]>([]);
  const hexIntervalRef = useRef<number | null>(null);
  const highlightTimersRef = useRef<number[]>([]);

  const clearBreachTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (hexIntervalRef.current !== null) {
      window.clearInterval(hexIntervalRef.current);
      hexIntervalRef.current = null;
    }
  }, []);

  const setContentStutterClass = useCallback((className: string, active: boolean) => {
    const shell = document.getElementById('app-content-shell');
    if (!shell) return;
    if (active) {
      shell.classList.add(className);
    } else {
      shell.classList.remove(className);
    }
  }, []);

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

      const graphEl =
        targetId === 'skills'
          ? document.getElementById('skill-dependency-graph')
          : null;
      if (graphEl) {
        graphEl.classList.remove('cyber-section-highlight');
        void graphEl.offsetWidth;
        graphEl.classList.add('cyber-section-highlight');
      }

      const timer = window.setTimeout(() => {
        sectionEl.classList.remove('cyber-section-highlight');
        graphEl?.classList.remove('cyber-section-highlight');
      }, 1550);
      highlightTimersRef.current.push(timer);
    },
    [shouldReduceMotion]
  );

  const triggerSectionBreach = useCallback(
    (targetId: string, options: BreachOptions = {}) => {
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      clearBreachTimers();
      setShowKeybindHud(false);

      const offlineNow =
        typeof navigator !== 'undefined' &&
        (!navigator.onLine || isNetworkDegraded);
      const nodeLabel =
        SECTION_NODE_LABELS[targetId] || `NODE // ${targetId.toUpperCase()}`;

      const stutterDuration = shouldReduceMotion ? 260 : offlineNow ? 760 : 540;
      const grantDuration = shouldReduceMotion ? 320 : 420;

      setContentStutterClass('cyber-content-stutter', !shouldReduceMotion);
      cyberAudio.glitch();

      setBreach({
        phase: 'stuttering',
        targetId,
        nodeLabel,
        hexStream: options.shortcutLabel
          ? `KEYBIND_${options.shortcutLabel.replace(/\s+/g, '')} // ROUTING`
          : HEX_SAMPLES[0],
        progress: 18,
        isOfflineFallback: offlineNow,
        shortcutLabel: options.shortcutLabel,
      });

      let step = 0;
      hexIntervalRef.current = window.setInterval(() => {
        step += 1;
        setBreach((prev) => ({
          ...prev,
          hexStream: HEX_SAMPLES[step % HEX_SAMPLES.length],
          progress: Math.min(92, prev.progress + 19),
        }));
      }, 95);

      // Snap scroll behind peak glitch frame so user lands on the unlocked section
      const scrollTimer = window.setTimeout(() => {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        window.history.replaceState(null, '', `#${targetId}`);
      }, Math.floor(stutterDuration * 0.82));

      // Transition from hack/stutter to ACCESS GRANTED
      const grantTimer = window.setTimeout(() => {
        if (hexIntervalRef.current !== null) {
          window.clearInterval(hexIntervalRef.current);
          hexIntervalRef.current = null;
        }
        setContentStutterClass('cyber-content-stutter', false);
        cyberAudio.grant();

        if (options.highlight) {
          applySectionHighlight(targetId);
        }

        if (options.focusSelector) {
          const focusEl = document.querySelector(
            options.focusSelector
          ) as HTMLElement | null;
          focusEl?.focus({ preventScroll: true });
        }

        setBreach((prev) => ({
          ...prev,
          phase: 'granted',
          progress: 100,
          hexStream: options.shortcutLabel
            ? `${options.shortcutLabel} // CLEARANCE_VERIFIED`
            : '0x0000:OKAY // CLEARANCE_VERIFIED',
        }));
      }, stutterDuration);

      // Dismiss overlay cleanly
      const closeTimer = window.setTimeout(() => {
        setBreach((prev) => ({ ...prev, phase: 'idle' }));
      }, stutterDuration + grantDuration);

      timersRef.current.push(scrollTimer, grantTimer, closeTimer);
    },
    [
      applySectionHighlight,
      clearBreachTimers,
      isNetworkDegraded,
      setContentStutterClass,
      shouldReduceMotion,
    ]
  );

  // Global keyboard listener for quick cyber navigation jumps & section highlights
  useEffect(() => {
    const isEditableElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable
      );
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const hasPrimaryMod = event.ctrlKey || event.metaKey;

      // Ctrl+K / Cmd+K -> Jump & Focus Terminal
      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'k') {
        event.preventDefault();
        triggerSectionBreach('terminal', {
          shortcutLabel: 'CTRL+K',
          highlight: true,
          focusSelector: '#terminal-cli-input',
        });
        return;
      }

      // Ctrl+S / Cmd+S -> Highlight & Jump to Skills + Dependency Graph
      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 's') {
        event.preventDefault();
        triggerSectionBreach('skills', {
          shortcutLabel: 'CTRL+S',
          highlight: true,
        });
        return;
      }

      // Ctrl+J / Cmd+J -> Jump & Highlight Projects
      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'j') {
        event.preventDefault();
        triggerSectionBreach('projects', {
          shortcutLabel: 'CTRL+J',
          highlight: true,
        });
        return;
      }

      // Ctrl+L / Cmd+L -> Jump & Highlight Kali Security Labs
      if (hasPrimaryMod && !event.shiftKey && !event.altKey && key === 'l') {
        event.preventDefault();
        triggerSectionBreach('labs', {
          shortcutLabel: 'CTRL+L',
          highlight: true,
        });
        return;
      }

      // Ctrl+Shift+A -> Open Admin Command Center (honored only if authenticated as admin)
      if (hasPrimaryMod && event.shiftKey && !event.altKey && key === 'a') {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('admin-open-panel'));
        return;
      }

      // Ctrl+/ or ? -> Toggle Shortcut Reference HUD
      if (
        (hasPrimaryMod && key === '/') ||
        (!hasPrimaryMod && !event.altKey && event.key === '?' && !isEditableElement(event.target))
      ) {
        event.preventDefault();
        cyberAudio.click();
        setShowKeybindHud((prev) => !prev);
        return;
      }

      if (event.key === 'Escape' && showKeybindHud) {
        setShowKeybindHud(false);
        return;
      }

      // Alt+1..7 -> Section navigation jumps with visual glitch & highlight
      if (event.altKey && !hasPrimaryMod && !event.shiftKey) {
        const altRoutes: Record<string, { id: string; label: string; focus?: string }> = {
          '1': { id: 'home', label: 'ALT+1' },
          '2': { id: 'about', label: 'ALT+2' },
          '3': { id: 'skills', label: 'ALT+3' },
          '4': { id: 'projects', label: 'ALT+4' },
          '5': { id: 'defense-grid', label: 'ALT+5' },
          '6': { id: 'terminal', label: 'ALT+6', focus: '#terminal-cli-input' },
          '7': { id: 'contact', label: 'ALT+7' },
        };

        const route = altRoutes[key];
        if (route) {
          event.preventDefault();
          triggerSectionBreach(route.id, {
            shortcutLabel: route.label,
            highlight: true,
            focusSelector: route.focus,
          });
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      highlightTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [showKeybindHud, triggerSectionBreach]);

  // Listen for programmatic cyber navigation events (e.g., Run in Kali from Labs)
  useEffect(() => {
    const handleCyberNavigate = (event: Event) => {
      const customEvent = event as CustomEvent<{
        targetId?: string;
        shortcutLabel?: string;
        highlight?: boolean;
        focusSelector?: string;
      }>;
      const detail = customEvent.detail;
      if (!detail?.targetId) return;
      triggerSectionBreach(detail.targetId, {
        shortcutLabel: detail.shortcutLabel,
        highlight: detail.highlight,
        focusSelector: detail.focusSelector,
      });
    };

    window.addEventListener('cyber-navigate', handleCyberNavigate);
    return () => window.removeEventListener('cyber-navigate', handleCyberNavigate);
  }, [triggerSectionBreach]);

  // Intercept internal #section anchor clicks across Navbar, Hero CTAs, etc.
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
      const sectionEl = document.getElementById(targetId);
      if (!sectionEl) return;

      event.preventDefault();
      triggerSectionBreach(targetId);
    };

    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      clearBreachTimers();
      setContentStutterClass('cyber-content-stutter', false);
    };
  }, [clearBreachTimers, setContentStutterClass, triggerSectionBreach]);

  // Monitor real network status & connection degradation
  useEffect(() => {
    const checkConnection = () => {
      const nav = navigator as NavigatorWithConnection;
      const effectiveType = nav.connection?.effectiveType;
      const slowConnection = effectiveType === 'slow-2g' || effectiveType === '2g';
      const offline = !navigator.onLine;
      const degraded = offline || slowConnection;

      setIsNetworkDegraded((prev) => {
        if (prev && !degraded) {
          setNetworkRestoredToast(true);
          window.setTimeout(() => setNetworkRestoredToast(false), 2600);
        }
        return degraded;
      });

      if (degraded) {
        setNetworkDismissed(false);
      }
    };

    const handleOffline = () => {
      setIsNetworkDegraded(true);
      setNetworkDismissed(false);
    };

    const handleOnline = () => {
      checkConnection();
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    const nav = navigator as NavigatorWithConnection;
    nav.connection?.addEventListener('change', checkConnection);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      nav.connection?.removeEventListener('change', checkConnection);
    };
  }, []);

  // Periodic micro-stutter on content while network issues persist
  useEffect(() => {
    if (!isNetworkDegraded || networkDismissed || shouldReduceMotion) {
      setContentStutterClass('cyber-net-stutter', false);
      return;
    }

    let resetTimer: number | undefined;
    const pulseStutter = () => {
      setContentStutterClass('cyber-net-stutter', true);
      cyberAudio.dataTick();
      resetTimer = window.setTimeout(() => {
        setContentStutterClass('cyber-net-stutter', false);
      }, 280);
    };

    pulseStutter();
    const intervalId = window.setInterval(pulseStutter, 2800);

    return () => {
      window.clearInterval(intervalId);
      if (resetTimer) window.clearTimeout(resetTimer);
      setContentStutterClass('cyber-net-stutter', false);
    };
  }, [isNetworkDegraded, networkDismissed, setContentStutterClass, shouldReduceMotion]);

  const isOverlayVisible = breach.phase !== 'idle';
  const isStuttering = breach.phase === 'stuttering';

  return (
    <>
      {/* Full-Screen Cyber Breach / Access Stutter Overlay */}
      <AnimatePresence>
        {isOverlayVisible && (
          <motion.div
            key="cyber-breach-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            role="status"
            aria-live="assertive"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#05080F]/88 backdrop-blur-[3px] overflow-hidden select-none"
          >
            {/* CRT Scanlines */}
            <div className="absolute inset-0 cyber-scanlines pointer-events-none" />

            {/* Horizontal Glitch Slice Bands during stutter */}
            {isStuttering && !shouldReduceMotion && (
              <>
                <div className="absolute inset-0 bg-cyan-500/10 cyber-glitch-slice pointer-events-none mix-blend-screen" />
                <div className="absolute inset-0 bg-rose-500/10 cyber-glitch-slice pointer-events-none mix-blend-screen [animation-delay:90ms]" />
                <div className="absolute top-[22%] left-0 right-0 h-[2px] bg-cyan-400/70 shadow-[0_0_12px_#00F0FF] cyber-flicker" />
                <div className="absolute bottom-[28%] left-0 right-0 h-[1px] bg-emerald-400/60 cyber-flicker [animation-delay:60ms]" />
              </>
            )}

            {/* Central HUD Frame */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={
                isStuttering && !shouldReduceMotion
                  ? {
                      scale: [0.99, 1.02, 0.98, 1],
                      x: [-3, 4, -2, 2, 0],
                      opacity: [0.85, 1, 0.7, 1],
                    }
                  : { scale: 1, x: 0, opacity: 1 }
              }
              transition={
                isStuttering && !shouldReduceMotion
                  ? { duration: 0.25, repeat: Infinity, repeatType: 'mirror' }
                  : { duration: 0.18 }
              }
              className={`relative w-[92%] max-w-md rounded-xl border p-5 sm:p-6 font-mono shadow-2xl transition-colors duration-150 ${
                isStuttering
                  ? 'bg-[#080D16]/95 border-cyan-400/70 shadow-[0_0_40px_rgba(0,240,255,0.28)]'
                  : 'bg-[#071316]/95 border-emerald-400/80 shadow-[0_0_45px_rgba(16,185,129,0.35)]'
              }`}
            >
              {/* Top Chromatic Header Bar */}
              <div className="flex items-center justify-between text-[11px] border-b border-slate-800 pb-2.5 mb-4">
                <span className="flex items-center gap-1.5 text-cyan-400">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>
                    {breach.shortcutLabel
                      ? `KEYBIND // ${breach.shortcutLabel}`
                      : isStuttering
                      ? 'SEC_INTERCEPT // BREACH_SEQ'
                      : 'CLEARANCE // VERIFIED'}
                  </span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                    isStuttering
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 cyber-flicker'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}
                >
                  {isStuttering ? (breach.isOfflineFallback ? 'NET_JITTER' : 'OVERRIDING') : 'UNLOCKED'}
                </span>
              </div>

              {/* Icon + Status Title */}
              <div className="flex items-center gap-4 mb-4">
                <div
                  className={`relative w-12 h-12 rounded-lg flex items-center justify-center border shrink-0 ${
                    isStuttering
                      ? 'bg-cyan-950/70 border-cyan-400/50 text-cyan-300 cyber-flicker'
                      : 'bg-emerald-950/70 border-emerald-400/60 text-emerald-300'
                  }`}
                >
                  {isStuttering ? (
                    <>
                      <ShieldAlert className="w-6 h-6 relative z-10" />
                      {!shouldReduceMotion && (
                        <Lock className="w-6 h-6 absolute text-rose-400/60 translate-x-[2px] -translate-y-[1px] mix-blend-screen" />
                      )}
                    </>
                  ) : (
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400 truncate">{breach.nodeLabel}</div>
                  <div
                    className={`text-base sm:text-lg font-bold tracking-wide mt-0.5 ${
                      isStuttering ? 'text-white' : 'text-emerald-300'
                    }`}
                  >
                    {isStuttering
                      ? breach.isOfflineFallback
                        ? 'SIGNAL STUTTER // RETRYING...'
                        : 'DECRYPTING DATA NODE...'
                      : 'ACCESS GRANTED'}
                  </div>
                </div>
              </div>

              {/* Segmented Glitch Bar (No spinning loader icon) */}
              <div className="w-full h-2 rounded bg-slate-900 border border-slate-800 overflow-hidden mb-3">
                <div
                  className={`h-full transition-all duration-100 ${
                    isStuttering
                      ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-rose-400 cyber-flicker'
                      : 'bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                  }`}
                  style={{ width: `${breach.progress}%` }}
                />
              </div>

              {/* Live Hex / Packet Stream Readout */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950/80 border border-slate-800/80 rounded px-3 py-1.5">
                <span className="truncate text-cyan-300/90">{breach.hexStream}</span>
                <span className="ml-2 shrink-0 flex items-center gap-1 text-emerald-400 font-semibold">
                  {isStuttering ? (
                    <span>{breach.progress}%</span>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" />
                      <span>OK</span>
                    </>
                  )}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Network Issue Stutter Indicator Banner */}
      <AnimatePresence>
        {isNetworkDegraded && !networkDismissed && (
          <motion.div
            key="network-stutter-banner"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-4 right-4 z-[65] max-w-sm rounded-lg bg-[#0A0F18]/95 border border-rose-500/50 px-4 py-3 font-mono text-xs shadow-[0_0_25px_rgba(244,63,94,0.22)] backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0 mt-0.5 cyber-flicker" />
              <div className="flex-1 min-w-0">
                <div className="text-rose-300 font-bold tracking-wide">
                  NET_SIGNAL_STUTTER // PACKET LOSS
                </div>
                <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                  Unstable connection detected. Screen jitter active while retrying link.
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-block h-1.5 flex-1 rounded bg-slate-800 overflow-hidden">
                    <span className="block h-full w-2/3 bg-gradient-to-r from-rose-500 to-cyan-400 cyber-flicker" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setNetworkDismissed(true)}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
                  >
                    CACHE_BYPASS
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Network Restored Confirmation Toast */}
      <AnimatePresence>
        {networkRestoredToast && (
          <motion.div
            key="network-restored-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-4 right-4 z-[65] rounded-lg bg-[#071316]/95 border border-emerald-500/50 px-4 py-2.5 font-mono text-xs text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.25)] flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>LINK_RESTORED // SIGNAL_STABLE</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Keyboard Shortcuts HUD (Toggle with ? or Ctrl+/) */}
      <AnimatePresence>
        {showKeybindHud && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowKeybindHud(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#0A0F18]/95 border border-cyan-500/40 p-5 shadow-[0_0_40px_rgba(0,240,255,0.2)] font-mono"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">
                  <Keyboard className="w-4 h-4" />
                  <span>KEYBIND_MATRIX // SHORTCUTS</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKeybindHud(false)}
                  aria-label="Close shortcuts menu"
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {KEYBIND_SHORTCUTS.map((item) => (
                  <button
                    key={item.keys}
                    type="button"
                    onClick={() =>
                      triggerSectionBreach(item.targetId, {
                        shortcutLabel: item.keys.replace(/\s+/g, ''),
                        highlight: item.highlight,
                        focusSelector: item.focusSelector,
                      })
                    }
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 transition-all text-left cursor-pointer"
                  >
                    <span className="text-xs text-slate-300">{item.label}</span>
                    <kbd className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/40 text-[11px] text-cyan-300 shrink-0">
                      {item.keys}
                    </kbd>
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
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
