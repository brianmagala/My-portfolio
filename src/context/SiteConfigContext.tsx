import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BackgroundPatternStyle,
  BorderTransitionSpeed,
  BorderTransitionStyle,
  ProfileBorderGlow,
  ProfileFrameStyle,
  ShimmerSpeed,
  SiteConfigSettings,
  SiteThemeSettings,
} from '../types';
import { useAuth } from './AuthContext';

export const DEFAULT_SITE_CONFIG: SiteConfigSettings = {
  operatorTitle: DEVELOPER_INFO.title,
  location: DEVELOPER_INFO.location,
  availability: DEVELOPER_INFO.availability,
  systemStatus: DEVELOPER_INFO.systemStatus,
  bio: DEVELOPER_INFO.bio,
  philosophy: DEVELOPER_INFO.philosophy,
  contactEmail: DEVELOPER_INFO.email,
  githubUrl: DEVELOPER_INFO.socials.github,
  linkedinUrl: DEVELOPER_INFO.socials.linkedin,
  twitterUrl: DEVELOPER_INFO.socials.twitter,
  tryhackmeUrl: DEVELOPER_INFO.socials.tryhackme,
  specializations: [...DEVELOPER_INFO.specializations],
  roles: [...DEVELOPER_INFO.roles],
  maintenanceBanner: '',
  showLabsSection: true,
  showDefenseGrid: true,
};

export const DEFAULT_SITE_THEME: SiteThemeSettings = {
  profileHoloShimmer: true,
  profileShimmerColor: '#A3E635',
  profileShimmerSpeed: 'medium',
  profileBorderColor: '#A3E635',
  profileBorderGlow: 'subtle',
  profileFrameStyle: 'rounded',
  accentPrimaryColor: '#A3E635',
  accentSecondaryColor: '#22D3EE',
  cardBorderColor: '#1E293B',
  hoverBorderColor: '#A3E635',
  borderTransitionStyle: 'glow-pulse',
  borderTransitionSpeed: 'normal',
  cardHoverLift: true,
  sectionShimmerOnHover: true,
  backgroundPattern: 'grid',
  heroBgColor: '#020503',
  heroAccentColor: '#00FF41',
  heroSecondaryColor: '#00FFFF',
  heroGlowIntensity: 72,
  heroMatrixSpeed: 58,
  heroCharDensity: 65,
  heroCircuitOpacity: 48,
  heroAnimationIntensity: 75,
  heroMatrixEnabled: true,
  heroCircuitEnabled: true,
  heroNodesEnabled: true,
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function sanitizeHexColor(value: string | undefined, fallback: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (HEX_COLOR_RE.test(trimmed)) return trimmed.toUpperCase();
  }
  return fallback;
}

function sanitizeEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function sanitizeIntRange(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeSiteTheme(input: SiteThemeSettings): SiteThemeSettings {
  return {
    profileHoloShimmer: Boolean(input.profileHoloShimmer),
    profileShimmerColor: sanitizeHexColor(
      input.profileShimmerColor,
      DEFAULT_SITE_THEME.profileShimmerColor
    ),
    profileShimmerSpeed: sanitizeEnum<ShimmerSpeed>(
      input.profileShimmerSpeed,
      ['slow', 'medium', 'fast'],
      DEFAULT_SITE_THEME.profileShimmerSpeed
    ),
    profileBorderColor: sanitizeHexColor(
      input.profileBorderColor,
      DEFAULT_SITE_THEME.profileBorderColor
    ),
    profileBorderGlow: sanitizeEnum<ProfileBorderGlow>(
      input.profileBorderGlow,
      ['none', 'subtle', 'intense'],
      DEFAULT_SITE_THEME.profileBorderGlow
    ),
    profileFrameStyle: sanitizeEnum<ProfileFrameStyle>(
      input.profileFrameStyle,
      ['rounded', 'circle', 'cyber-chamfer'],
      DEFAULT_SITE_THEME.profileFrameStyle
    ),
    accentPrimaryColor: sanitizeHexColor(
      input.accentPrimaryColor,
      DEFAULT_SITE_THEME.accentPrimaryColor
    ),
    accentSecondaryColor: sanitizeHexColor(
      input.accentSecondaryColor,
      DEFAULT_SITE_THEME.accentSecondaryColor
    ),
    cardBorderColor: sanitizeHexColor(
      input.cardBorderColor,
      DEFAULT_SITE_THEME.cardBorderColor
    ),
    hoverBorderColor: sanitizeHexColor(
      input.hoverBorderColor,
      DEFAULT_SITE_THEME.hoverBorderColor
    ),
    borderTransitionStyle: sanitizeEnum<BorderTransitionStyle>(
      input.borderTransitionStyle,
      ['smooth', 'glow-pulse', 'shimmer-sweep', 'lift-glow', 'instant'],
      DEFAULT_SITE_THEME.borderTransitionStyle
    ),
    borderTransitionSpeed: sanitizeEnum<BorderTransitionSpeed>(
      input.borderTransitionSpeed,
      ['fast', 'normal', 'slow'],
      DEFAULT_SITE_THEME.borderTransitionSpeed
    ),
    cardHoverLift: Boolean(input.cardHoverLift),
    sectionShimmerOnHover: Boolean(input.sectionShimmerOnHover),
    backgroundPattern: sanitizeEnum<BackgroundPatternStyle>(
      input.backgroundPattern,
      ['grid', 'dots', 'clean'],
      DEFAULT_SITE_THEME.backgroundPattern
    ),
    heroBgColor: sanitizeHexColor(
      input.heroBgColor,
      DEFAULT_SITE_THEME.heroBgColor
    ),
    heroAccentColor: sanitizeHexColor(
      input.heroAccentColor,
      DEFAULT_SITE_THEME.heroAccentColor
    ),
    heroSecondaryColor: sanitizeHexColor(
      input.heroSecondaryColor,
      DEFAULT_SITE_THEME.heroSecondaryColor
    ),
    heroGlowIntensity: sanitizeIntRange(
      input.heroGlowIntensity,
      0,
      100,
      DEFAULT_SITE_THEME.heroGlowIntensity
    ),
    heroMatrixSpeed: sanitizeIntRange(
      input.heroMatrixSpeed,
      10,
      100,
      DEFAULT_SITE_THEME.heroMatrixSpeed
    ),
    heroCharDensity: sanitizeIntRange(
      input.heroCharDensity,
      10,
      100,
      DEFAULT_SITE_THEME.heroCharDensity
    ),
    heroCircuitOpacity: sanitizeIntRange(
      input.heroCircuitOpacity,
      0,
      100,
      DEFAULT_SITE_THEME.heroCircuitOpacity
    ),
    heroAnimationIntensity: sanitizeIntRange(
      input.heroAnimationIntensity,
      0,
      100,
      DEFAULT_SITE_THEME.heroAnimationIntensity
    ),
    heroMatrixEnabled:
      typeof input.heroMatrixEnabled === 'boolean'
        ? input.heroMatrixEnabled
        : DEFAULT_SITE_THEME.heroMatrixEnabled,
    heroCircuitEnabled:
      typeof input.heroCircuitEnabled === 'boolean'
        ? input.heroCircuitEnabled
        : DEFAULT_SITE_THEME.heroCircuitEnabled,
    heroNodesEnabled:
      typeof input.heroNodesEnabled === 'boolean'
        ? input.heroNodesEnabled
        : DEFAULT_SITE_THEME.heroNodesEnabled,
  };
}

interface SiteConfigContextType {
  siteConfig: SiteConfigSettings;
  themeConfig: SiteThemeSettings;
  loading: boolean;
  hasRemoteConfig: boolean;
  hasRemoteTheme: boolean;
  lastSyncedAt: string | null;
  lastThemeSyncedAt: string | null;
  updateSiteConfig: (next: SiteConfigSettings) => Promise<void>;
  resetSiteConfig: () => Promise<void>;
  updateThemeConfig: (next: SiteThemeSettings) => Promise<void>;
  resetThemeConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextType | undefined>(
  undefined
);

function sanitizeSiteConfig(input: SiteConfigSettings): SiteConfigSettings {
  const operatorTitle = input.operatorTitle.trim().slice(0, 100);
  const location = input.location.trim().slice(0, 100);
  const availability = input.availability.trim().slice(0, 100);
  const systemStatus = input.systemStatus.trim().slice(0, 80);
  const bio = input.bio.trim().slice(0, 500);
  const philosophy = input.philosophy.trim().slice(0, 300);
  const contactEmail = input.contactEmail.trim().slice(0, 160);
  const githubUrl = input.githubUrl.trim().slice(0, 300);
  const linkedinUrl = input.linkedinUrl.trim().slice(0, 300);
  const twitterUrl = input.twitterUrl.trim().slice(0, 300);
  const tryhackmeUrl = input.tryhackmeUrl.trim().slice(0, 300);
  const maintenanceBanner = input.maintenanceBanner.trim().slice(0, 240);

  const specializations = input.specializations
    .map((s) => s.trim().slice(0, 50))
    .filter(Boolean)
    .slice(0, 12);

  const roles = input.roles
    .map((r) => r.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 8);

  if (operatorTitle.length < 3)
    throw new Error('Operator title must be at least 3 characters.');
  if (location.length < 2)
    throw new Error('Location must be at least 2 characters.');
  if (availability.length < 2)
    throw new Error('Availability must be at least 2 characters.');
  if (systemStatus.length < 2)
    throw new Error('System status must be at least 2 characters.');
  if (bio.length < 10)
    throw new Error('Bio must be at least 10 characters.');
  if (philosophy.length < 5)
    throw new Error('Philosophy must be at least 5 characters.');
  if (contactEmail.length < 5 || !contactEmail.includes('@'))
    throw new Error('Contact email must be a valid email address.');
  if (!githubUrl || !linkedinUrl || !twitterUrl || !tryhackmeUrl)
    throw new Error('All social URLs must be provided.');
  if (specializations.length === 0)
    throw new Error('Include at least 1 specialization.');
  if (roles.length === 0)
    throw new Error('Include at least 1 role.');

  return {
    operatorTitle,
    location,
    availability,
    systemStatus,
    bio,
    philosophy,
    contactEmail,
    githubUrl,
    linkedinUrl,
    twitterUrl,
    tryhackmeUrl,
    specializations,
    roles,
    maintenanceBanner,
    showLabsSection: Boolean(input.showLabsSection),
    showDefenseGrid: Boolean(input.showDefenseGrid),
  };
}

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin } = useAuth();
  const [siteConfig, setSiteConfig] =
    useState<SiteConfigSettings>(DEFAULT_SITE_CONFIG);
  const [themeConfig, setThemeConfig] =
    useState<SiteThemeSettings>(DEFAULT_SITE_THEME);
  const [loading, setLoading] = useState(true);
  const [hasRemoteConfig, setHasRemoteConfig] = useState(false);
  const [hasRemoteTheme, setHasRemoteTheme] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [lastThemeSyncedAt, setLastThemeSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    const settingsRef = doc(db, 'siteConfig', 'settings');
    const unsubscribe = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSiteConfig({
            operatorTitle:
              typeof data.operatorTitle === 'string' && data.operatorTitle
                ? data.operatorTitle
                : DEFAULT_SITE_CONFIG.operatorTitle,
            location:
              typeof data.location === 'string' && data.location
                ? data.location
                : DEFAULT_SITE_CONFIG.location,
            availability:
              typeof data.availability === 'string' && data.availability
                ? data.availability
                : DEFAULT_SITE_CONFIG.availability,
            systemStatus:
              typeof data.systemStatus === 'string' && data.systemStatus
                ? data.systemStatus
                : DEFAULT_SITE_CONFIG.systemStatus,
            bio:
              typeof data.bio === 'string' && data.bio
                ? data.bio
                : DEFAULT_SITE_CONFIG.bio,
            philosophy:
              typeof data.philosophy === 'string' && data.philosophy
                ? data.philosophy
                : DEFAULT_SITE_CONFIG.philosophy,
            contactEmail:
              typeof data.contactEmail === 'string' && data.contactEmail
                ? data.contactEmail
                : DEFAULT_SITE_CONFIG.contactEmail,
            githubUrl:
              typeof data.githubUrl === 'string' && data.githubUrl
                ? data.githubUrl
                : DEFAULT_SITE_CONFIG.githubUrl,
            linkedinUrl:
              typeof data.linkedinUrl === 'string' && data.linkedinUrl
                ? data.linkedinUrl
                : DEFAULT_SITE_CONFIG.linkedinUrl,
            twitterUrl:
              typeof data.twitterUrl === 'string' && data.twitterUrl
                ? data.twitterUrl
                : DEFAULT_SITE_CONFIG.twitterUrl,
            tryhackmeUrl:
              typeof data.tryhackmeUrl === 'string' && data.tryhackmeUrl
                ? data.tryhackmeUrl
                : DEFAULT_SITE_CONFIG.tryhackmeUrl,
            specializations:
              Array.isArray(data.specializations) && data.specializations.length > 0
                ? data.specializations.map(String)
                : DEFAULT_SITE_CONFIG.specializations,
            roles:
              Array.isArray(data.roles) && data.roles.length > 0
                ? data.roles.map(String)
                : DEFAULT_SITE_CONFIG.roles,
            maintenanceBanner:
              typeof data.maintenanceBanner === 'string'
                ? data.maintenanceBanner
                : '',
            showLabsSection:
              typeof data.showLabsSection === 'boolean'
                ? data.showLabsSection
                : true,
            showDefenseGrid:
              typeof data.showDefenseGrid === 'boolean'
                ? data.showDefenseGrid
                : true,
          });
          setHasRemoteConfig(true);
          const updatedAt =
            data.updatedAt && typeof data.updatedAt.toDate === 'function'
              ? data.updatedAt.toDate().toLocaleString()
              : new Date().toLocaleTimeString();
          setLastSyncedAt(updatedAt);
        } else {
          setSiteConfig(DEFAULT_SITE_CONFIG);
          setHasRemoteConfig(false);
          setLastSyncedAt(null);
        }
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        console.warn('Site settings listener warning:', err.message);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const themeRef = doc(db, 'siteConfig', 'theme');
    const unsubscribe = onSnapshot(
      themeRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteThemeSettings> & {
            updatedAt?: { toDate?: () => Date };
          };
          setThemeConfig(
            sanitizeSiteTheme({
              ...DEFAULT_SITE_THEME,
              ...data,
            })
          );
          setHasRemoteTheme(true);
          const updatedAt =
            data.updatedAt && typeof data.updatedAt.toDate === 'function'
              ? data.updatedAt.toDate().toLocaleString()
              : new Date().toLocaleTimeString();
          setLastThemeSyncedAt(updatedAt);
        } else {
          setThemeConfig(DEFAULT_SITE_THEME);
          setHasRemoteTheme(false);
          setLastThemeSyncedAt(null);
        }
      },
      (err) => {
        console.warn('Site theme listener warning:', err.message);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSiteConfig = useCallback(
    async (next: SiteConfigSettings) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can update site configurations.');
      }

      const sanitized = sanitizeSiteConfig(next);
      try {
        await setDoc(doc(db, 'siteConfig', 'settings'), {
          ...sanitized,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/settings');
      }
    },
    [isAdmin, user]
  );

  const resetSiteConfig = useCallback(async () => {
    if (!isAdmin || !user) {
      throw new Error('Only the main admin can reset site configurations.');
    }
    try {
      await deleteDoc(doc(db, 'siteConfig', 'settings'));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'siteConfig/settings');
    }
  }, [isAdmin, user]);

  const updateThemeConfig = useCallback(
    async (next: SiteThemeSettings) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can update appearance settings.');
      }

      const sanitized = sanitizeSiteTheme(next);
      try {
        await setDoc(doc(db, 'siteConfig', 'theme'), {
          ...sanitized,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/theme');
      }
    },
    [isAdmin, user]
  );

  const resetThemeConfig = useCallback(async () => {
    if (!isAdmin || !user) {
      throw new Error('Only the main admin can reset appearance settings.');
    }
    try {
      await deleteDoc(doc(db, 'siteConfig', 'theme'));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'siteConfig/theme');
    }
  }, [isAdmin, user]);

  return (
    <SiteConfigContext.Provider
      value={{
        siteConfig,
        themeConfig,
        loading,
        hasRemoteConfig,
        hasRemoteTheme,
        lastSyncedAt,
        lastThemeSyncedAt,
        updateSiteConfig,
        resetSiteConfig,
        updateThemeConfig,
        resetThemeConfig,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used within a SiteConfigProvider');
  }
  return ctx;
};
