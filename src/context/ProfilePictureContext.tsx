import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from './AuthContext';

export type PortraitPosition = '50% 12%' | '50% 25%' | '50% 45%' | '50% 65%';

interface ProfilePictureContextType {
  avatarUrl: string;
  isFullFit: boolean;
  objectPosition: PortraitPosition;
  setObjectPosition: (pos: PortraitPosition) => void;
  setIsFullFit: (fit: boolean) => Promise<void>;
  uploadAvatar: (dataUrl: string) => Promise<boolean>;
  resetAvatar: () => Promise<void>;
  isUploadModalOpen: boolean;
  openUploadModal: () => void;
  closeUploadModal: () => void;
}

const ProfilePictureContext = createContext<ProfilePictureContextType | undefined>(undefined);

const MAX_AVATAR_LENGTH = 700000;
const POSITION_STORAGE_KEY = 'brian_portfolio_avatar_position';

async function compressDataUrlIfNeeded(dataUrl: string): Promise<string> {
  if (dataUrl.length <= MAX_AVATAR_LENGTH) return dataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let maxDim = 820;
      let result = dataUrl;

      for (let pass = 0; pass < 4; pass++) {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl.slice(0, MAX_AVATAR_LENGTH));
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let quality = 0.88;
        result = canvas.toDataURL('image/webp', quality);
        while (result.length > MAX_AVATAR_LENGTH && quality > 0.42) {
          quality -= 0.12;
          result = canvas.toDataURL('image/webp', quality);
        }
        if (result.length <= MAX_AVATAR_LENGTH) break;
        maxDim = Math.round(maxDim * 0.78);
      }

      resolve(result);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export const ProfilePictureProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string>(DEVELOPER_INFO.avatar);
  const [isFullFit, setIsFullFitState] = useState<boolean>(false);
  const [objectPosition, setObjectPositionState] = useState<PortraitPosition>(() => {
    if (typeof window === 'undefined') return '50% 12%';
    const saved = window.localStorage.getItem(POSITION_STORAGE_KEY) as PortraitPosition | null;
    if (saved === '50% 12%' || saved === '50% 25%' || saved === '50% 45%' || saved === '50% 65%') {
      return saved;
    }
    return '50% 12%';
  });
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const setObjectPosition = useCallback((pos: PortraitPosition) => {
    setObjectPositionState(pos);
    try {
      window.localStorage.setItem(POSITION_STORAGE_KEY, pos);
    } catch {
      // Ignore storage error
    }
  }, []);

  // Sync public profile picture config from Firestore for all visitors
  useEffect(() => {
    const profileRef = doc(db, 'siteConfig', 'profile');
    const unsubscribe = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.avatarUrl === 'string' && data.avatarUrl.length > 0) {
            setAvatarUrl(data.avatarUrl);
          }
          if (typeof data.isFullFit === 'boolean') {
            setIsFullFitState(data.isFullFit);
          }
        }
      },
      (err) => {
        console.warn('Profile config listener warning:', err.message);
      }
    );

    return () => unsubscribe();
  }, []);

  // Automatically close upload modal if admin signs out
  useEffect(() => {
    if (!isAdmin && isUploadModalOpen) {
      setIsUploadModalOpen(false);
    }
  }, [isAdmin, isUploadModalOpen]);

  const setIsFullFit = useCallback(
    async (fit: boolean) => {
      if (!isAdmin || !user) return;
      setIsFullFitState(fit);
      try {
        await setDoc(doc(db, 'siteConfig', 'profile'), {
          avatarUrl: avatarUrl.slice(0, 750000),
          isFullFit: fit,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/profile');
      }
    },
    [avatarUrl, isAdmin, user]
  );

  const uploadAvatar = useCallback(
    async (dataUrl: string): Promise<boolean> => {
      if (!isAdmin || !user) {
        return false;
      }

      try {
        const prepared = await compressDataUrlIfNeeded(dataUrl);
        if (prepared.length > 750000) {
          throw new Error('Image exceeds maximum allowed storage size.');
        }

        await setDoc(doc(db, 'siteConfig', 'profile'), {
          avatarUrl: prepared,
          isFullFit,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });

        setAvatarUrl(prepared);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/profile');
      }
    },
    [isAdmin, isFullFit, user]
  );

  const resetAvatar = useCallback(async () => {
    if (!isAdmin || !user) return;
    const defaultUrl = DEVELOPER_INFO.avatar;
    try {
      await setDoc(doc(db, 'siteConfig', 'profile'), {
        avatarUrl: defaultUrl,
        isFullFit: false,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      setAvatarUrl(defaultUrl);
      setIsFullFitState(false);
      setObjectPosition('50% 12%');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteConfig/profile');
    }
  }, [isAdmin, setObjectPosition, user]);

  const openUploadModal = useCallback(() => {
    if (!isAdmin) return;
    setIsUploadModalOpen(true);
  }, [isAdmin]);

  const closeUploadModal = useCallback(() => {
    setIsUploadModalOpen(false);
  }, []);

  return (
    <ProfilePictureContext.Provider
      value={{
        avatarUrl,
        isFullFit,
        objectPosition,
        setObjectPosition,
        setIsFullFit,
        uploadAvatar,
        resetAvatar,
        isUploadModalOpen,
        openUploadModal,
        closeUploadModal,
      }}
    >
      {children}
    </ProfilePictureContext.Provider>
  );
};

export const useProfilePicture = () => {
  const context = useContext(ProfilePictureContext);
  if (!context) {
    throw new Error('useProfilePicture must be used within a ProfilePictureProvider');
  }
  return context;
};
