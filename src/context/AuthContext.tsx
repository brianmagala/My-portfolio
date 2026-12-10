import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

export const ADMIN_EMAIL = 'brianmagala80@gmail.com';

export type AdminPanelTab = 'overview' | 'labs' | 'certificates' | 'projects' | 'portrait' | 'appearance' | 'github-kit' | 'site';

interface AuthContextType {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInAsAdmin: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  isAdminPanelOpen: boolean;
  adminPanelTab: AdminPanelTab;
  setAdminPanelTab: (tab: AdminPanelTab) => void;
  openAdminPanel: (tab?: AdminPanelTab) => void;
  closeAdminPanel: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [adminPanelTab, setAdminPanelTab] = useState<AdminPanelTab>('overview');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setIsAdminPanelOpen(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        const hasDoc = adminDoc.exists();
        setIsAdmin(hasDoc);
        if (!hasDoc) setIsAdminPanelOpen(false);
      } catch {
        setIsAdmin(false);
        setIsAdminPanelOpen(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const openAdminPanel = useCallback(
    (tab?: AdminPanelTab) => {
      if (!isAdmin) return;
      if (tab) setAdminPanelTab(tab);
      setIsAdminPanelOpen(true);
    },
    [isAdmin]
  );

  const closeAdminPanel = useCallback(() => {
    setIsAdminPanelOpen(false);
  }, []);

  useEffect(() => {
    const handleOpenAdminEvent = (event: Event) => {
      if (!isAdmin) return;
      const customEvent = event as CustomEvent<{ tab?: AdminPanelTab }>;
      openAdminPanel(customEvent.detail?.tab);
    };
    window.addEventListener('admin-open-panel', handleOpenAdminEvent);
    return () => window.removeEventListener('admin-open-panel', handleOpenAdminEvent);
  }, [isAdmin, openAdminPanel]);

  const signInAsAdmin = useCallback(async (): Promise<boolean> => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedInUser = result.user;

      if (!signedInUser.emailVerified) {
        await signOut(auth);
        setAuthError('Admin account requires a verified email address.');
        return false;
      }

      let allowed = signedInUser.email === ADMIN_EMAIL;
      if (!allowed) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', signedInUser.uid));
          allowed = adminDoc.exists();
        } catch {
          allowed = false;
        }
      }

      if (!allowed) {
        await signOut(auth);
        setAuthError(
          `Access denied for ${signedInUser.email || 'this account'}. Only the main portfolio admin (${ADMIN_EMAIL}) can sign in to modify site settings, project metadata, or labs.`
        );
        return false;
      }

      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Admin sign-in cancelled.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    setIsAdminPanelOpen(false);
    await signOut(auth);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isSigningIn,
        authError,
        clearAuthError,
        signInAsAdmin,
        signOutAdmin,
        isAdminPanelOpen,
        adminPanelTab,
        setAdminPanelTab,
        openAdminPanel,
        closeAdminPanel,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
