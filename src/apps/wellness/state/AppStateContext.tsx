import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth, onAuthStateChanged, testConnection, User } from '../lib/firebase';
import { ProfileSlotId } from '../utils/governance';
import { UnitSystem } from '../utils/unitConversions';
import { DailyPrayerEntry, DEFAULT_PRAYERS, PrayerSlotType } from '../utils/dailyPrayersAndLoveLetters';
import { getSlotAnchorDetails, SharedAnchorProfile } from '../utils/anchorSchema';
import {
  createDefaultProfileState,
  fetchSharedUserProfile,
  fetchUserDailyPrayers,
  getActiveSlot,
  getVerifiedPhysicalBaseline,
  loadLocalAnchorProfile,
  loadProfileLocal,
  ProfileSlotState,
  saveLocalAnchorProfile,
  saveProfileLocal,
  saveSharedUserProfile,
  saveUserDailyPrayer,
  setActiveSlot as persistActiveSlot,
  syncProfileToFirestore,
} from '../utils/storageAndSync';

export type AppViewKey =
  | 'dashboard'
  | 'physical'
  | 'devices'
  | 'prayers'
  | 'exclusions'
  | 'cookbook'
  | 'naturalcare'
  | 'wwjd'
  | 'portability';

interface AppStateContextValue {
  activeView: AppViewKey;
  setActiveView: (view: AppViewKey) => void;
  activeSlot: ProfileSlotId;
  selectSlot: (slot: ProfileSlotId) => void;
  slotInfo: ReturnType<typeof getSlotAnchorDetails>;
  profileState: ProfileSlotState;
  updateProfileState: (next: ProfileSlotState) => void;
  resetActiveSlot: () => void;
  unitSystem: UnitSystem;
  setUnitSystem: (system: UnitSystem) => void;
  toggleUnitSystem: () => void;
  sharedAnchor: SharedAnchorProfile;
  saveAnchorProfile: (next: SharedAnchorProfile) => Promise<boolean>;
  dailyPrayers: Record<PrayerSlotType, DailyPrayerEntry>;
  savePrayer: (prayer: DailyPrayerEntry) => Promise<void>;
  currentUser: User | null;
  authReady: boolean;
  syncStatus: 'synced' | 'syncing' | 'offline';
  forceSyncNow: () => Promise<boolean>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isUpdateModalOpen: boolean;
  setIsUpdateModalOpen: (open: boolean) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<AppViewKey>('dashboard');
  const [activeSlot, setActiveSlotState] = useState<ProfileSlotId>(() => getActiveSlot());
  const [profileState, setProfileState] = useState<ProfileSlotState>(() => loadProfileLocal(getActiveSlot()));
  const [sharedAnchor, setSharedAnchor] = useState<SharedAnchorProfile>(() => loadLocalAnchorProfile('local_anchor'));
  const [dailyPrayers, setDailyPrayers] = useState<Record<PrayerSlotType, DailyPrayerEntry>>(DEFAULT_PRAYERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline'>('syncing');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  // Startup baseline check
  useEffect(() => {
    let active = true;
    async function boot() {
      try {
        const connected = await testConnection();
        if (connected) {
          await getVerifiedPhysicalBaseline();
          await syncProfileToFirestore(loadProfileLocal(getActiveSlot()));
          if (active) setSyncStatus('synced');
        } else if (active) {
          setSyncStatus('offline');
        }
      } catch {
        if (active) setSyncStatus('offline');
      }
    }
    boot();
    return () => {
      active = false;
    };
  }, []);

  // Auth listener with non-destructive localStorage -> Firestore sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        const mergedAnchor = await fetchSharedUserProfile(user.uid);
        setSharedAnchor(mergedAnchor);
        const prayers = await fetchUserDailyPrayers(user.uid);
        setDailyPrayers(prayers);

        setProfileState((prev) => {
          const mergedAllergies = Array.from(
            new Set([...(prev.dietaryExclusions || []), ...(mergedAnchor.allergies || [])])
          );
          const updated: ProfileSlotState = {
            ...prev,
            unitSystem: mergedAnchor.unitSystem || prev.unitSystem,
            dietaryExclusions: mergedAllergies,
          };
          saveProfileLocal(updated);
          return updated;
        });
      } else {
        setSharedAnchor(loadLocalAnchorProfile('local_anchor'));
        const localPrayers = await fetchUserDailyPrayers();
        setDailyPrayers(localPrayers);
      }
    });
    return () => unsubscribe();
  }, []);

  const selectSlot = useCallback(
    (nextSlot: ProfileSlotId) => {
      if (nextSlot === activeSlot) return;
      saveProfileLocal(profileState);
      persistActiveSlot(nextSlot);
      setActiveSlotState(nextSlot);
      const loaded = loadProfileLocal(nextSlot);
      setProfileState(loaded);
      syncProfileToFirestore(loaded).catch(() => {});
    },
    [activeSlot, profileState]
  );

  const syncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  const updateProfileState = useCallback(
    (next: ProfileSlotState) => {
      setProfileState(next);
      saveProfileLocal(next);

      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        syncProfileToFirestore(next)
          .then((ok) => setSyncStatus(ok ? 'synced' : 'offline'))
          .catch(() => setSyncStatus('offline'));
      }, 800);

      const prevAllergiesKey = JSON.stringify(sharedAnchor.allergies || []);
      const nextAllergiesKey = JSON.stringify(next.dietaryExclusions || []);
      const sharedChanged =
        sharedAnchor.unitSystem !== next.unitSystem || prevAllergiesKey !== nextAllergiesKey;

      if (sharedChanged) {
        const nextAnchor: SharedAnchorProfile = {
          ...sharedAnchor,
          unitSystem: next.unitSystem,
          allergies: next.dietaryExclusions,
          updated_at: new Date().toISOString(),
        };
        setSharedAnchor(nextAnchor);
        saveLocalAnchorProfile(nextAnchor);
        if (currentUser) {
          saveSharedUserProfile({ ...nextAnchor, uid: currentUser.uid }).catch(() => {});
        }
      }
    },
    [currentUser, sharedAnchor]
  );

  const setUnitSystem = useCallback(
    (system: UnitSystem) => {
      if (profileState.unitSystem === system) return;
      updateProfileState({
        ...profileState,
        unitSystem: system,
      });
    },
    [profileState, updateProfileState]
  );

  const toggleUnitSystem = useCallback(() => {
    setUnitSystem(profileState.unitSystem === 'imperial' ? 'metric' : 'imperial');
  }, [profileState.unitSystem, setUnitSystem]);

  const saveAnchorProfile = useCallback(
    async (next: SharedAnchorProfile): Promise<boolean> => {
      const stamped: SharedAnchorProfile = {
        ...next,
        uid: currentUser?.uid || 'local_anchor',
        updated_at: new Date().toISOString(),
      };
      setSharedAnchor(stamped);
      saveLocalAnchorProfile(stamped);

      setProfileState((prev) => {
        const updated: ProfileSlotState = {
          ...prev,
          unitSystem: stamped.unitSystem,
          dietaryExclusions: stamped.allergies,
        };
        saveProfileLocal(updated);
        return updated;
      });

      const ok = await saveSharedUserProfile(stamped);
      if (currentUser) {
        setSyncStatus(ok ? 'synced' : 'offline');
      }
      return ok;
    },
    [currentUser]
  );

  const savePrayer = useCallback(
    async (prayer: DailyPrayerEntry) => {
      setDailyPrayers((prev) => ({
        ...prev,
        [prayer.slot]: prayer,
      }));
      await saveUserDailyPrayer(prayer, currentUser?.uid);
    },
    [currentUser]
  );

  const resetActiveSlot = useCallback(() => {
    const fresh = createDefaultProfileState(activeSlot);
    updateProfileState(fresh);
  }, [activeSlot, updateProfileState]);

  const forceSyncNow = useCallback(async () => {
    setSyncStatus('syncing');
    const ok = await syncProfileToFirestore(profileState);
    if (currentUser) {
      await saveSharedUserProfile({ ...sharedAnchor, uid: currentUser.uid });
    }
    setSyncStatus(ok ? 'synced' : 'offline');
    return ok;
  }, [currentUser, profileState, sharedAnchor]);

  const slotInfo = getSlotAnchorDetails(sharedAnchor, activeSlot);

  return (
    <AppStateContext.Provider
      value={{
        activeView,
        setActiveView,
        activeSlot,
        selectSlot,
        slotInfo,
        profileState,
        updateProfileState,
        resetActiveSlot,
        unitSystem: profileState.unitSystem || 'imperial',
        setUnitSystem,
        toggleUnitSystem,
        sharedAnchor,
        saveAnchorProfile,
        dailyPrayers,
        savePrayer,
        currentUser,
        authReady,
        syncStatus,
        forceSyncNow,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isUpdateModalOpen,
        setIsUpdateModalOpen,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
