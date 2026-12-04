import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_CERTIFICATES } from '../data/portfolioData';
import {
  CertificateEffect,
  CertificateItem,
  CertificateLightningSpeed,
  CertificateLightningStyle,
  CertificateOverlayType,
  CertificateScreenTheme,
  CertificateStatus,
} from '../types';
import { useAuth } from './AuthContext';

export interface CertificateInput {
  title: string;
  issuer: string;
  credentialId: string;
  issuedDate: string;
  verifyUrl: string;
  notes: string;
  imageDataUrl: string;
  borderColor: string;
  overlayType: CertificateOverlayType;
  lightningColor: string;
  lightningStyle: CertificateLightningStyle;
  lightningSpeed: CertificateLightningSpeed;
  screenTheme: CertificateScreenTheme;
  screenColor: string;
  effects: CertificateEffect[];
  status: CertificateStatus;
  featured: boolean;
}

interface CertificatesContextType {
  certificates: CertificateItem[];
  loading: boolean;
  error: string | null;
  saveCertificate: (input: CertificateInput, existingId?: string) => Promise<string>;
  deleteCertificate: (id: string) => Promise<void>;
  compressCertificateImage: (dataUrl: string) => Promise<string>;
}

const CertificatesContext = createContext<CertificatesContextType | undefined>(
  undefined
);

const VALID_OVERLAYS: CertificateOverlayType[] = [
  'lightning',
  'border-shadow',
  'holo-shimmer',
  'none',
];
const VALID_LIGHTNING_STYLES: CertificateLightningStyle[] = [
  'storm-bolts',
  'perimeter',
  'corner-arcs',
];
const VALID_LIGHTNING_SPEEDS: CertificateLightningSpeed[] = [
  'subtle',
  'medium',
  'high-voltage',
];
const VALID_SCREEN_THEMES: CertificateScreenTheme[] = [
  'matrix-green',
  'cyber-cyan',
  'gold-obsidian',
  'stealth-dark',
];
const VALID_STATUSES: CertificateStatus[] = ['Published', 'Draft', 'Archived'];
const VALID_EFFECTS: CertificateEffect[] = [
  'green-scanlines',
  'phosphor-glow',
  'hud-brackets',
  'holo-seal',
  'hover-levitate',
  'spark-corners',
];

const MAX_IMAGE_LENGTH = 680000;

function normalizeHex(raw: string, fallback: string): string {
  const cleaned = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned.toUpperCase() : fallback;
}

export function getDefaultScreenColorForTheme(theme: CertificateScreenTheme): string {
  switch (theme) {
    case 'cyber-cyan':
      return '#00F0FF';
    case 'gold-obsidian':
      return '#FACC15';
    case 'stealth-dark':
      return '#94A3B8';
    case 'matrix-green':
    default:
      return '#10B981';
  }
}

async function compressDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/') || dataUrl.length <= MAX_IMAGE_LENGTH) {
    return dataUrl.slice(0, 750000);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl.slice(0, MAX_IMAGE_LENGTH));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let quality = 0.86;
      let compressed = canvas.toDataURL('image/webp', quality);
      while (compressed.length > MAX_IMAGE_LENGTH && quality > 0.35) {
        quality -= 0.12;
        compressed = canvas.toDataURL('image/jpeg', quality);
      }
      resolve(compressed.slice(0, 750000));
    };
    img.onerror = () => resolve(dataUrl.slice(0, 750000));
    img.src = dataUrl;
  });
}

function sanitizeCertificateInput(input: CertificateInput) {
  const title = input.title.trim().slice(0, 120);
  const issuer = input.issuer.trim().slice(0, 60);
  const credentialId = input.credentialId.trim().slice(0, 80);
  const issuedDate = input.issuedDate.trim().slice(0, 40);
  const verifyUrl = input.verifyUrl.trim().slice(0, 300);
  const notes = input.notes.trim().slice(0, 1500);
  const imageDataUrl = input.imageDataUrl.trim().slice(0, 750000);
  const borderColor = normalizeHex(input.borderColor, '#FACC15');
  const overlayType = VALID_OVERLAYS.includes(input.overlayType)
    ? input.overlayType
    : 'lightning';
  const lightningColor = normalizeHex(input.lightningColor, '#FFD700');
  const lightningStyle = VALID_LIGHTNING_STYLES.includes(input.lightningStyle)
    ? input.lightningStyle
    : 'storm-bolts';
  const lightningSpeed = VALID_LIGHTNING_SPEEDS.includes(input.lightningSpeed)
    ? input.lightningSpeed
    : 'medium';
  const screenTheme = VALID_SCREEN_THEMES.includes(input.screenTheme)
    ? input.screenTheme
    : 'matrix-green';
  const screenColor = normalizeHex(
    input.screenColor || '',
    getDefaultScreenColorForTheme(screenTheme)
  );
  const effects = input.effects
    .filter((eff): eff is CertificateEffect => VALID_EFFECTS.includes(eff))
    .slice(0, 6);
  const status = VALID_STATUSES.includes(input.status) ? input.status : 'Published';
  const featured = Boolean(input.featured);

  if (title.length < 3) {
    throw new Error('Certificate title must be at least 3 characters.');
  }
  if (issuer.length < 2) {
    throw new Error('Issuer / platform name must be at least 2 characters.');
  }
  if (imageDataUrl.length > 750000) {
    throw new Error('Certificate image exceeds maximum allowed size after compression.');
  }

  return {
    title,
    issuer,
    credentialId,
    issuedDate,
    verifyUrl,
    notes,
    imageDataUrl,
    borderColor,
    overlayType,
    lightningColor,
    lightningStyle,
    lightningSpeed,
    screenTheme,
    screenColor,
    effects,
    status,
    featured,
  };
}

export const CertificatesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin, authReady } = useAuth();
  const [remoteCerts, setRemoteCerts] = useState<
    (CertificateItem & { sortOrder: number })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;

    const certsRef = collection(db, 'certificates');
    const certsQuery = isAdmin
      ? certsRef
      : query(certsRef, where('status', '==', 'Published'));

    const unsubscribe = onSnapshot(
      certsQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const createdMillis =
            data.createdAt && typeof data.createdAt.toMillis === 'function'
              ? data.createdAt.toMillis()
              : 0;
          return {
            id: docSnap.id,
            title: String(data.title || ''),
            issuer: String(data.issuer || ''),
            credentialId: String(data.credentialId || ''),
            issuedDate: String(data.issuedDate || ''),
            verifyUrl: String(data.verifyUrl || ''),
            notes: String(data.notes || ''),
            imageDataUrl: String(data.imageDataUrl || ''),
            borderColor: normalizeHex(String(data.borderColor || ''), '#FACC15'),
            overlayType: VALID_OVERLAYS.includes(data.overlayType)
              ? (data.overlayType as CertificateOverlayType)
              : 'lightning',
            lightningColor: normalizeHex(String(data.lightningColor || ''), '#FFD700'),
            lightningStyle: VALID_LIGHTNING_STYLES.includes(data.lightningStyle)
              ? (data.lightningStyle as CertificateLightningStyle)
              : 'storm-bolts',
            lightningSpeed: VALID_LIGHTNING_SPEEDS.includes(data.lightningSpeed)
              ? (data.lightningSpeed as CertificateLightningSpeed)
              : 'medium',
            screenTheme: VALID_SCREEN_THEMES.includes(data.screenTheme)
              ? (data.screenTheme as CertificateScreenTheme)
              : 'matrix-green',
            screenColor: normalizeHex(
              String(data.screenColor || ''),
              getDefaultScreenColorForTheme(
                VALID_SCREEN_THEMES.includes(data.screenTheme)
                  ? (data.screenTheme as CertificateScreenTheme)
                  : 'matrix-green'
              )
            ),
            effects: Array.isArray(data.effects)
              ? data.effects.filter((eff: unknown): eff is CertificateEffect =>
                  VALID_EFFECTS.includes(eff as CertificateEffect)
                )
              : [],
            status: VALID_STATUSES.includes(data.status)
              ? (data.status as CertificateStatus)
              : 'Published',
            featured: Boolean(data.featured),
            authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
            isBuiltIn: false,
            sortOrder: createdMillis,
          };
        });

        docs.sort((a, b) => b.sortOrder - a.sortOrder);
        setRemoteCerts(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setLoading(false);
        setError('Unable to sync live certificates.');
        handleFirestoreError(err, OperationType.LIST, 'certificates');
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdmin]);

  const certificates = useMemo(() => {
    const remoteMap = new Map<string, CertificateItem>();
    for (const item of remoteCerts) {
      const { sortOrder: _ignore, ...clean } = item;
      if (!remoteMap.has(clean.id)) {
        remoteMap.set(clean.id, clean);
      }
    }

    const builtInMerged = DEFAULT_CERTIFICATES.filter(
      (def) => !remoteMap.has(def.id) && (isAdmin || def.status === 'Published')
    );

    const list = [...Array.from(remoteMap.values()), ...builtInMerged];
    return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [isAdmin, remoteCerts]);

  const saveCertificate = useCallback(
    async (input: CertificateInput, existingId?: string): Promise<string> => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can upload or edit certificates.');
      }

      const compressedImage = await compressDataUrl(input.imageDataUrl);
      const sanitized = sanitizeCertificateInput({
        ...input,
        imageDataUrl: compressedImage,
      });

      const isExistingFirestoreDoc =
        Boolean(existingId) &&
        remoteCerts.some((remote) => remote.id === existingId);

      const safeIdBase = (existingId || sanitized.title)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);

      const docId = existingId
        ? existingId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
        : `cert-${safeIdBase || 'item'}-${Date.now().toString(36)}`.slice(0, 128);

      const path = `certificates/${docId}`;

      try {
        if (isExistingFirestoreDoc) {
          await updateDoc(doc(db, 'certificates', docId), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'certificates', docId), {
            ...sanitized,
            authorUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return docId;
      } catch (err) {
        handleFirestoreError(
          err,
          isExistingFirestoreDoc ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    },
    [isAdmin, remoteCerts, user]
  );

  const deleteCertificate = useCallback(
    async (id: string) => {
      if (!isAdmin || !user) {
        throw new Error('Only the main admin can delete certificates.');
      }
      const path = `certificates/${id}`;
      try {
        await deleteDoc(doc(db, 'certificates', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isAdmin, user]
  );

  return (
    <CertificatesContext.Provider
      value={{
        certificates,
        loading,
        error,
        saveCertificate,
        deleteCertificate,
        compressCertificateImage: compressDataUrl,
      }}
    >
      {children}
    </CertificatesContext.Provider>
  );
};

export const useCertificates = () => {
  const ctx = useContext(CertificatesContext);
  if (!ctx) {
    throw new Error('useCertificates must be used within a CertificatesProvider');
  }
  return ctx;
};
