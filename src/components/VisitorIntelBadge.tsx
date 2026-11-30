import React, { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

const VISITOR_STATS_PATH = 'siteTelemetry/visitorStats';
const SESSION_COUNTED_KEY = 'sbm_visitor_counted';
const SESSION_ID_KEY = 'sbm_visitor_session_id';
const HEARTBEAT_INTERVAL_MS = 60_000;
const ACTIVE_WINDOW_MS = 180_000;

let sessionIncrementStarted = false;

function generateSessionId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(24);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let id = 'vis_';
  for (let i = 0; i < bytes.length; i += 1) {
    id += chars[bytes[i] % chars.length];
  }
  return id;
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{16,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSessionId();
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

export const VisitorIntelBadge: React.FC = () => {
  const [totalVisitors, setTotalVisitors] = useState<number | null>(null);
  const [activeConnections, setActiveConnections] = useState<number | null>(null);
  const sessionDocsRef = useRef<Array<{ id: string; lastSeenMs: number }>>([]);
  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const sessionRegisteredRef = useRef(false);

  // 1. Register unique session increment (+1) & listen to totalVisitors
  useEffect(() => {
    const statsRef = doc(db, 'siteTelemetry', 'visitorStats');

    const unsubscribeStats = onSnapshot(
      statsRef,
      (snap) => {
        if (snap.exists()) {
          const val = snap.data().totalVisitors;
          if (typeof val === 'number' && Number.isFinite(val)) {
            setTotalVisitors(val);
          }
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, VISITOR_STATS_PATH);
      }
    );

    const registerVisit = async () => {
      if (sessionIncrementStarted) return;
      try {
        if (window.sessionStorage.getItem(SESSION_COUNTED_KEY) === '1') {
          return;
        }
      } catch {
        // Proceed even if sessionStorage is restricted
      }

      sessionIncrementStarted = true;
      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(statsRef);
          if (!snap.exists()) {
            tx.set(statsRef, {
              totalVisitors: 1,
              lastUpdatedAt: serverTimestamp(),
            });
          } else {
            const current = snap.data().totalVisitors;
            const safeCurrent =
              typeof current === 'number' && Number.isFinite(current) && current >= 0
                ? Math.floor(current)
                : 0;
            tx.update(statsRef, {
              totalVisitors: safeCurrent + 1,
              lastUpdatedAt: serverTimestamp(),
            });
          }
        });
        try {
          window.sessionStorage.setItem(SESSION_COUNTED_KEY, '1');
        } catch {
          // Ignore storage errors
        }
      } catch (err) {
        sessionIncrementStarted = false;
        handleFirestoreError(err, OperationType.WRITE, VISITOR_STATS_PATH);
      }
    };

    void registerVisit();

    return () => {
      unsubscribeStats();
    };
  }, []);

  // 2. Maintain anonymous ephemeral session heartbeat & listen to active connections
  useEffect(() => {
    const sessionId = sessionIdRef.current;
    const sessionPath = `visitorSessions/${sessionId}`;
    const sessionRef = doc(db, 'visitorSessions', sessionId);

    const recomputeActive = () => {
      const cutoff = Date.now() - ACTIVE_WINDOW_MS;
      const liveCount = sessionDocsRef.current.filter(
        (entry) => entry.lastSeenMs >= cutoff || entry.id === sessionId
      ).length;
      setActiveConnections(Math.max(1, liveCount));
    };

    const sendHeartbeat = async () => {
      try {
        await setDoc(sessionRef, {
          status: 'online',
          lastSeen: serverTimestamp(),
        });
        sessionRegisteredRef.current = true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, sessionPath);
      }
    };

    const markOffline = () => {
      if (!sessionRegisteredRef.current) return;
      void updateDoc(sessionRef, {
        status: 'offline',
        lastSeen: serverTimestamp(),
      }).catch(() => {
        // Best-effort cleanup during page unload
      });
    };

    void sendHeartbeat();
    const heartbeatTimer = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    const decayTimer = window.setInterval(() => {
      recomputeActive();
    }, 30_000);

    const activeSessionsQuery = query(
      collection(db, 'visitorSessions'),
      where('status', '==', 'online'),
      limit(100)
    );

    const unsubscribeSessions = onSnapshot(
      activeSessionsQuery,
      (snapshot) => {
        const now = Date.now();
        sessionDocsRef.current = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.lastSeen as Timestamp | undefined;
          const lastSeenMs =
            ts && typeof ts.toMillis === 'function' ? ts.toMillis() : now;
          return { id: docSnap.id, lastSeenMs };
        });
        recomputeActive();
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'visitorSessions');
      }
    );

    window.addEventListener('pagehide', markOffline);

    return () => {
      window.clearInterval(heartbeatTimer);
      window.clearInterval(decayTimer);
      window.removeEventListener('pagehide', markOffline);
      unsubscribeSessions();
      markOffline();
    };
  }, []);

  const formattedActive =
    activeConnections !== null ? activeConnections.toLocaleString() : '1';
  const formattedTotal =
    totalVisitors !== null ? totalVisitors.toLocaleString() : '—';

  return (
    <div
      id="visitor-intel-badge"
      title="Live visitor telemetry synced from Cloud Firestore"
      className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800/90 text-[11px] font-mono text-slate-400 flex items-center gap-2 select-none"
    >
      <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
      <span className="text-slate-500">Visitor Intel:</span>
      <span className="text-emerald-400 font-semibold tabular-nums">
        {formattedActive}
      </span>
      <span className="text-slate-500">active</span>
      <span className="text-slate-700">|</span>
      <span className="text-cyan-300 font-semibold tabular-nums">
        {formattedTotal}
      </span>
      <span className="text-slate-500">total</span>
    </div>
  );
};
