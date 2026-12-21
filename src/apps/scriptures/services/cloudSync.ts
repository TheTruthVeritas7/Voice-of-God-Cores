import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { StudyBookmark, StudyNote, PacingState, ReaderTheme, LineSpacing, PageWidth } from '../types/scripture';
import {
  AnchorSubSlot,
  UserProfileCoordinates,
  DEFAULT_USER_COORDINATES,
  normalizeAnchorCoordinates,
  buildNonDestructiveUserPatch
} from '../utils/anchorCoordinates';

export type { AnchorSubSlot, UserProfileCoordinates };
export { DEFAULT_USER_COORDINATES, normalizeAnchorCoordinates, buildNonDestructiveUserPatch };

export interface DailyPrayerRecord {
  id: string; // 'morning' | 'midday' | 'pre_bed' or `${slotId}-${date}`
  slotId: 'morning' | 'midday' | 'pre_bed';
  name: string;
  date: string; // YYYY-MM-DD
  reflectionText: string;
  prayerText: string;
  completed: boolean;
  timestamp: number;
}

export interface CloudUserSyncData {
  readingState?: {
    lastScrollPosition: number;
    furthestChunkIndex: number;
    secondsActive: number;
    isUnlocked: boolean;
    scholarlyBridgeCompleted: boolean;
    updatedAt: string;
  };
  settings?: {
    theme: ReaderTheme;
    isBold: boolean;
    fontSize: number;
    lineSpacing: LineSpacing;
    pageWidth: PageWidth;
    updatedAt: string;
  };
  bookmarks?: StudyBookmark[];
  notes?: StudyNote[];
  coordinates?: UserProfileCoordinates;
  dailyPrayers?: DailyPrayerRecord[];
}

/**
 * Saves reader pacing and scroll position to Cloud Firestore
 */
export async function syncReadingStateToCloud(
  pacing: PacingState,
  scrollY: number
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/data/readingState`;
  try {
    const ref = doc(db, 'users', uid, 'data', 'readingState');
    await setDoc(
      ref,
      {
        lastScrollPosition: Math.round(scrollY),
        furthestChunkIndex: pacing.furthestChunkIndex,
        secondsActive: pacing.secondsActive,
        isUnlocked: pacing.isUnlocked,
        scholarlyBridgeCompleted: pacing.scholarlyBridgeCompleted,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Saves appearance settings to Cloud Firestore
 */
export async function syncSettingsToCloud(settings: {
  theme: ReaderTheme;
  isBold: boolean;
  fontSize: number;
  lineSpacing: LineSpacing;
  pageWidth: PageWidth;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/data/settings`;
  try {
    const ref = doc(db, 'users', uid, 'data', 'settings');
    await setDoc(
      ref,
      {
        ...settings,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Saves a bookmark to Cloud Firestore
 */
export async function syncBookmarkToCloud(bookmark: StudyBookmark): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/bookmarks/${bookmark.id}`;
  try {
    const ref = doc(db, 'users', uid, 'bookmarks', bookmark.id);
    await setDoc(ref, bookmark, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Deletes a bookmark from Cloud Firestore
 */
export async function deleteBookmarkFromCloud(bookmarkId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  try {
    const ref = doc(db, 'users', uid, 'bookmarks', bookmarkId);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Saves a note to Cloud Firestore
 */
export async function syncNoteToCloud(note: StudyNote): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/notes/${note.id}`;
  try {
    const ref = doc(db, 'users', uid, 'notes', note.id);
    await setDoc(ref, note, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Deletes a note from Cloud Firestore
 */
export async function deleteNoteFromCloud(noteId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/notes/${noteId}`;
  try {
    const ref = doc(db, 'users', uid, 'notes', noteId);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Loads all user data from Cloud Firestore on login
 */
/**
 * Loads all user data from Cloud Firestore on login
 */
export async function loadUserDataFromCloud(): Promise<CloudUserSyncData | null> {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;

  try {
    const userRef = doc(db, 'users', uid);
    const readingRef = doc(db, 'users', uid, 'data', 'readingState');
    const settingsRef = doc(db, 'users', uid, 'data', 'settings');
    const bookmarksCol = collection(db, 'users', uid, 'bookmarks');
    const notesCol = collection(db, 'users', uid, 'notes');
    const dailyPrayersCol = collection(db, 'users', uid, 'dailyPrayers');

    const [userSnap, readingSnap, settingsSnap, bookmarksSnap, notesSnap, dailyPrayersSnap] = await Promise.all([
      getDoc(userRef),
      getDoc(readingRef),
      getDoc(settingsRef),
      getDocs(bookmarksCol),
      getDocs(notesCol),
      getDocs(dailyPrayersCol)
    ]);

    const result: CloudUserSyncData = {};

    if (userSnap.exists()) {
      const data = userSnap.data() as Record<string, unknown>;
      result.coordinates = normalizeAnchorCoordinates({
        ...data,
        email: (typeof data.email === 'string' && data.email) || auth.currentUser?.email || undefined,
        displayName: (typeof data.displayName === 'string' && data.displayName) || auth.currentUser?.displayName || undefined
      });
      localStorage.setItem('veritas7_user_coordinates', JSON.stringify(result.coordinates));
    }

    if (readingSnap.exists()) {
      result.readingState = readingSnap.data() as any;
    }
    if (settingsSnap.exists()) {
      result.settings = settingsSnap.data() as any;
    }

    if (!bookmarksSnap.empty) {
      result.bookmarks = bookmarksSnap.docs.map((d) => d.data() as StudyBookmark);
    }

    if (!notesSnap.empty) {
      result.notes = notesSnap.docs.map((d) => d.data() as StudyNote);
    }

    if (!dailyPrayersSnap.empty) {
      result.dailyPrayers = dailyPrayersSnap.docs.map((d) => d.data() as DailyPrayerRecord);
      localStorage.setItem('veritas7_daily_prayers', JSON.stringify(result.dailyPrayers));
    }

    return result;
  } catch (error) {
    console.error('Failed to load user data from cloud:', error);
    return null;
  }
}

/**
 * Saves Veritas 7 private anchor coordinates (fullName, dob, 2 subSlots, unitSystem; 3 total slots)
 * non-destructively to Cloud Firestore `users/{uid}` without overwriting existing Veritas 7 role keys.
 */
export async function syncUserProfileCoordinates(coords: Partial<UserProfileCoordinates>): Promise<void> {
  const local = loadLocalUserCoordinates();
  const merged = normalizeAnchorCoordinates(
    {
      ...local,
      ...coords,
      updatedAt: new Date().toISOString()
    },
    local
  );
  localStorage.setItem('veritas7_user_coordinates', JSON.stringify(merged));

  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const patch = buildNonDestructiveUserPatch(merged);
    await setDoc(ref, patch, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Loads Veritas 7 private anchor coordinates with local cache fallback
 */
export function loadLocalUserCoordinates(): UserProfileCoordinates {
  try {
    const raw = localStorage.getItem('veritas7_user_coordinates');
    if (raw) return normalizeAnchorCoordinates(JSON.parse(raw));
  } catch (e) {
    console.warn('Failed to parse local coordinates', e);
  }
  return normalizeAnchorCoordinates(DEFAULT_USER_COORDINATES);
}

export async function loadUserProfileCoordinates(): Promise<UserProfileCoordinates> {
  const local = loadLocalUserCoordinates();
  const uid = auth.currentUser?.uid;
  if (!uid) return local;

  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as Record<string, unknown>;
      const merged = normalizeAnchorCoordinates(
        {
          ...data,
          email: (typeof data.email === 'string' && data.email) || auth.currentUser?.email || undefined,
          displayName: (typeof data.displayName === 'string' && data.displayName) || auth.currentUser?.displayName || undefined
        },
        local
      );
      localStorage.setItem('veritas7_user_coordinates', JSON.stringify(merged));
      return merged;
    }
  } catch (error) {
    console.warn('Could not fetch cloud coordinates, using local:', error);
  }
  return local;
}

/**
 * Saves a 3-slot daily prayer record (morning, midday, pre-bed) to Cloud Firestore and localStorage
 */
export async function syncDailyPrayerToCloud(prayer: DailyPrayerRecord): Promise<void> {
  // Update localStorage first
  try {
    const current = loadLocalDailyPrayers();
    const updated = [prayer, ...current.filter((p) => p.id !== prayer.id)];
    localStorage.setItem('veritas7_daily_prayers', JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to write daily prayer to localStorage', e);
  }

  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const path = `users/${uid}/dailyPrayers/${prayer.id}`;
  try {
    const ref = doc(db, 'users', uid, 'dailyPrayers', prayer.id);
    await setDoc(ref, prayer, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Loads daily prayers from localStorage
 */
export function loadLocalDailyPrayers(): DailyPrayerRecord[] {
  try {
    const raw = localStorage.getItem('veritas7_daily_prayers');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to parse local daily prayers', e);
  }
  return [];
}

/**
 * Loads daily prayers from Cloud Firestore with local cache fallback
 */
export async function loadDailyPrayersFromCloud(): Promise<DailyPrayerRecord[]> {
  const local = loadLocalDailyPrayers();
  const uid = auth.currentUser?.uid;
  if (!uid) return local;

  try {
    const col = collection(db, 'users', uid, 'dailyPrayers');
    const snap = await getDocs(col);
    if (!snap.empty) {
      const records = snap.docs.map((d) => d.data() as DailyPrayerRecord);
      localStorage.setItem('veritas7_daily_prayers', JSON.stringify(records));
      return records;
    }
  } catch (error) {
    console.warn('Could not fetch cloud daily prayers, using local:', error);
  }
  return local;
}

/**
 * Batches local bookmarks and notes to Cloud Firestore upon initial sign-in
 */
export async function uploadLocalDataToCloud(
  bookmarks: StudyBookmark[],
  notes: StudyNote[],
  pacing: PacingState,
  scrollY: number
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  try {
    const batch = writeBatch(db);

    // Reading state
    const readingRef = doc(db, 'users', uid, 'data', 'readingState');
    batch.set(
      readingRef,
      {
        lastScrollPosition: Math.round(scrollY),
        furthestChunkIndex: pacing.furthestChunkIndex,
        secondsActive: pacing.secondsActive,
        isUnlocked: pacing.isUnlocked,
        scholarlyBridgeCompleted: pacing.scholarlyBridgeCompleted,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );

    // Bookmarks
    bookmarks.forEach((b) => {
      const ref = doc(db, 'users', uid, 'bookmarks', b.id);
      batch.set(ref, b, { merge: true });
    });

    // Notes
    notes.forEach((n) => {
      const ref = doc(db, 'users', uid, 'notes', n.id);
      batch.set(ref, n, { merge: true });
    });

    await batch.commit();
  } catch (error) {
    console.error('Failed to batch upload to Cloud:', error);
  }
}
