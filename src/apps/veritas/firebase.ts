import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot
} from 'firebase/firestore';
import {
  getAuth,
  signInAnonymously,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  OAuthProvider,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { AuditEntry, ExperimentRecord, SavedLedgerItem, UserAnchorCoordinates, DEFAULT_ANCHOR_COORDINATES } from './types';

// User-provided Firebase Client Configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDF2YjXIONUTdUiqb1g3hf2B6II8aAXzJ8",
  authDomain: "voice-of-god-48544.firebaseapp.com",
  projectId: "voice-of-god-48544",
  storageBucket: "voice-of-god-48544.firebasestorage.app",
  messagingSenderId: "1027221403385",
  appId: "1:1027221403385:web:1b244b30785a8681fd1428",
  measurementId: "G-GGT53NQ7RY"
};

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

// Local storage keys for offline queuing & auto-persistence
const LOCAL_AUDIT_KEY = 'v7_locked_audit_ledger';
const LOCAL_EXPERIMENTS_KEY = 'v7_experiments_registry';
const PENDING_AUDIT_KEY = 'v7_pending_audit_queue';
const PENDING_EXPS_KEY = 'v7_pending_exps_queue';
const LOCAL_ANCHOR_KEY = 'v7_user_anchor_coordinates';

// Connection test on initialization
export async function testConnection(): Promise<boolean> {
  if (!navigator.onLine) return false;
  try {
    const testPromise = getDocFromServer(doc(db, 'test', 'connection'));
    const timeoutPromise = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 2000));
    await Promise.race([testPromise, timeoutPromise]);
    return true;
  } catch (error: any) {
    return false;
  }
}

// Initialize authentication listener
export function initAuth(onUserChanged?: (user: User | null) => void) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (onUserChanged) onUserChanged(user);
    } else {
      if (onUserChanged) onUserChanged(null);
    }
  });
}

// Firebase Auth Providers: Google, Apple, Microsoft, Anonymous
export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signInWithApple(): Promise<User> {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signInWithMicrosoft(): Promise<User> {
  const provider = new OAuthProvider('microsoft.com');
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signInAnonymousUser(): Promise<User> {
  const result = await signInAnonymously(auth);
  return result.user;
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}

// --- USER ANCHOR COORDINATES: LOCAL STORAGE & FIRESTORE USERS/{UID} ---

export function parseSubSlot(entry: any): { name: string; dob: string } {
  if (!entry) return { name: '', dob: '' };
  if (typeof entry === 'object') {
    return {
      name: typeof entry.name === 'string' ? entry.name : '',
      dob: typeof entry.dob === 'string' ? entry.dob : (typeof entry.birthDate === 'string' ? entry.birthDate : '')
    };
  }
  if (typeof entry === 'string') {
    if (entry.includes('|')) {
      const parts = entry.split('|');
      return {
        name: parts[0]?.trim() || '',
        dob: parts[1]?.trim() || ''
      };
    }
    return {
      name: entry.trim(),
      dob: ''
    };
  }
  return { name: '', dob: '' };
}

export function normalizeUnitSystem(val: any): 'imperial' | 'si' {
  if (!val) return 'imperial';
  const str = String(val).toLowerCase();
  return str === 'si' ? 'si' : 'imperial';
}

export function getLocalAnchorCoordinates(): UserAnchorCoordinates {
  try {
    const raw = localStorage.getItem(LOCAL_ANCHOR_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const slots = parsed.subSlots || parsed.seedSlots;
      const subSlots = Array.isArray(slots)
        ? [
            parseSubSlot(slots[0]),
            parseSubSlot(slots[1]),
            parseSubSlot(slots[2])
          ]
        : [
            { name: '', dob: '' },
            { name: '', dob: '' },
            { name: '', dob: '' }
          ];
      return {
        fullName: parsed.fullName || '',
        dob: parsed.dob || '',
        subSlots,
        seedSlots: subSlots,
        unitSystem: normalizeUnitSystem(parsed.unitSystem),
        lastSyncedAt: parsed.lastSyncedAt,
        uid: parsed.uid
      };
    }
  } catch {}
  return { ...DEFAULT_ANCHOR_COORDINATES };
}

export function saveLocalAnchorCoordinates(coords: UserAnchorCoordinates): void {
  try {
    const slot0 = parseSubSlot(coords.subSlots?.[0] || coords.seedSlots?.[0]);
    const slot1 = parseSubSlot(coords.subSlots?.[1] || coords.seedSlots?.[1]);
    const slot2 = parseSubSlot(coords.subSlots?.[2] || coords.seedSlots?.[2]);
    const slots = [slot0, slot1, slot2];
    const payload = {
      ...coords,
      subSlots: slots,
      seedSlots: slots,
      unitSystem: normalizeUnitSystem(coords.unitSystem)
    };
    localStorage.setItem(LOCAL_ANCHOR_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Failed to save anchor coordinates to localStorage', e);
  }
}

export async function getUserAnchorCoordinates(uid: string): Promise<UserAnchorCoordinates | null> {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      const slots = data.subSlots || data.seedSlots;
      const subSlots = Array.isArray(slots)
        ? [
            parseSubSlot(slots[0]),
            parseSubSlot(slots[1]),
            parseSubSlot(slots[2])
          ]
        : [
            { name: '', dob: '' },
            { name: '', dob: '' },
            { name: '', dob: '' }
          ];
      return {
        fullName: data.fullName || '',
        dob: data.dob || '',
        subSlots,
        seedSlots: subSlots,
        unitSystem: normalizeUnitSystem(data.unitSystem),
        lastSyncedAt: data.lastSyncedAt || data.updatedAt,
        uid
      };
    }
    return null;
  } catch (err) {
    console.info('[Firebase Anchor Read Notice]:', err);
    return null;
  }
}

export async function saveUserAnchorCoordinates(uid: string, coords: UserAnchorCoordinates): Promise<boolean> {
  try {
    const userRef = doc(db, 'users', uid);
    const timestamp = new Date().toISOString();
    const slot0 = parseSubSlot(coords.subSlots?.[0] || coords.seedSlots?.[0]);
    const slot1 = parseSubSlot(coords.subSlots?.[1] || coords.seedSlots?.[1]);
    const slot2 = parseSubSlot(coords.subSlots?.[2] || coords.seedSlots?.[2]);
    const slots = [slot0, slot1, slot2];
    await setDoc(userRef, {
      fullName: coords.fullName || '',
      dob: coords.dob || '',
      subSlots: slots,
      seedSlots: slots,
      unitSystem: normalizeUnitSystem(coords.unitSystem),
      updatedAt: timestamp,
      systemId: 'V7-UC-SPEC-001',
      nonCommercialUsd: 0
    }, { merge: true });
    return true;
  } catch (err) {
    console.info('[Firebase Anchor Write Notice]:', err);
    return false;
  }
}

/**
 * Silently synchronizes private anchor coordinates between localStorage and Firestore users/{uid}.
 * Never writes personal coordinates into shared templates or public logs.
 */
export async function syncAnchorCoordinates(uid: string, localCoords: UserAnchorCoordinates): Promise<UserAnchorCoordinates> {
  const remote = await getUserAnchorCoordinates(uid);
  const localSlot0 = parseSubSlot(localCoords.subSlots?.[0] || localCoords.seedSlots?.[0]);
  const localSlot1 = parseSubSlot(localCoords.subSlots?.[1] || localCoords.seedSlots?.[1]);
  if (remote) {
    const remoteSlot0 = parseSubSlot(remote.subSlots?.[0] || remote.seedSlots?.[0]);
    const remoteSlot1 = parseSubSlot(remote.subSlots?.[1] || remote.seedSlots?.[1]);
    const mergedSlot0 = {
      name: localSlot0.name || remoteSlot0.name || '',
      dob: localSlot0.dob || remoteSlot0.dob || ''
    };
    const mergedSlot1 = {
      name: localSlot1.name || remoteSlot1.name || '',
      dob: localSlot1.dob || remoteSlot1.dob || ''
    };
    const mergedSlots = [mergedSlot0, mergedSlot1, { name: '', dob: '' }];
    const merged: UserAnchorCoordinates = {
      fullName: localCoords.fullName || remote.fullName || '',
      dob: localCoords.dob || remote.dob || '',
      subSlots: mergedSlots,
      seedSlots: mergedSlots,
      unitSystem: normalizeUnitSystem(localCoords.unitSystem || remote.unitSystem),
      lastSyncedAt: new Date().toISOString(),
      uid
    };
    saveLocalAnchorCoordinates(merged);
    await saveUserAnchorCoordinates(uid, merged);
    return merged;
  } else {
    const slots = [localSlot0, localSlot1, { name: '', dob: '' }];
    const toSave: UserAnchorCoordinates = {
      fullName: localCoords.fullName || '',
      dob: localCoords.dob || '',
      subSlots: slots,
      seedSlots: slots,
      unitSystem: normalizeUnitSystem(localCoords.unitSystem),
      lastSyncedAt: new Date().toISOString(),
      uid
    };
    await saveUserAnchorCoordinates(uid, toSave);
    saveLocalAnchorCoordinates(toSave);
    return toSave;
  }
}

// --- LOCAL STORAGE HELPERS ---

export function getLocalAuditLedger(): AuditEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_AUDIT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalAuditLedger(ledger: AuditEntry[]) {
  try {
    localStorage.setItem(LOCAL_AUDIT_KEY, JSON.stringify(ledger));
  } catch (e) {
    console.warn('Failed to save audit ledger to localStorage', e);
  }
}

export function getLocalExperiments(): ExperimentRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_EXPERIMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalExperiments(exps: ExperimentRecord[]) {
  try {
    localStorage.setItem(LOCAL_EXPERIMENTS_KEY, JSON.stringify(exps));
  } catch (e) {
    console.warn('Failed to save experiments to localStorage', e);
  }
}

// --- CLOUD & OFFLINE-FIRST PERSISTENCE: EXPERIMENTS ---

export async function saveExperimentToCloud(exp: ExperimentRecord): Promise<void> {
  const timestamp = exp.createdAt || new Date().toISOString();
  const lockStatus: 'draft' | 'locked' = exp.lockedToAudit ? 'locked' : 'draft';
  const sourceView = exp.sourceView || 'EXPERIMENT_TRACKER';
  const hash = exp.hash || `exp_${exp.id}_${Date.now().toString(36)}`;

  const enrichedExp: ExperimentRecord = {
    ...exp,
    lock_status: lockStatus,
    sourceView,
    hash,
    createdAt: timestamp
  };

  // Always update local cache first
  const current = getLocalExperiments();
  const existingIdx = current.findIndex(e => e.id === exp.id);
  if (existingIdx >= 0) {
    current[existingIdx] = enrichedExp;
  } else {
    current.push(enrichedExp);
  }
  saveLocalExperiments(current);

  // If online, save to Firestore: both 'experiments' and 'experiment_tracker_logs'
  if (navigator.onLine) {
    try {
      const payload = {
        ...enrichedExp,
        lock_status: lockStatus,
        sourceView,
        hash,
        updatedAt: new Date().toISOString()
      };

      // 1. Upsert to experiments
      const expRef = doc(db, 'experiments', exp.id);
      await setDoc(expRef, payload, { merge: true });

      // 2. Automatically upsert to experiment_tracker_logs alongside locked_audit_log
      const logRef = doc(db, 'experiment_tracker_logs', exp.id);
      await setDoc(logRef, payload, { merge: true });
    } catch (error: any) {
      console.info(`[Firebase] Queuing experiment ${exp.id} for sync:`, error.message);
      queuePendingExperiment(enrichedExp);
    }
  } else {
    queuePendingExperiment(enrichedExp);
  }
}

export async function deleteExperimentFromCloud(expId: string): Promise<void> {
  // Remove from local cache
  const current = getLocalExperiments().filter(e => e.id !== expId);
  saveLocalExperiments(current);

  if (navigator.onLine) {
    try {
      const expRef = doc(db, 'experiments', expId);
      await deleteDoc(expRef);

      // Also remove or mark deleted in experiment_tracker_logs
      const logRef = doc(db, 'experiment_tracker_logs', expId);
      await deleteDoc(logRef);
    } catch (error: any) {
      console.info(`[Firebase] Delete experiment error for ${expId}:`, error.message);
    }
  }
}

export async function loadExperimentsFromCloud(): Promise<ExperimentRecord[]> {
  const local = getLocalExperiments();
  if (!navigator.onLine) return local;

  const path = 'experiments';
  try {
    const fetchPromise = getDocs(collection(db, path));
    const timeoutPromise = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Timeout')), 2500));
    const snap = await Promise.race([fetchPromise, timeoutPromise]) as any;
    const items: ExperimentRecord[] = [];
    snap.forEach((docSnap: any) => {
      const data = docSnap.data();
      items.push({
        id: data.id || docSnap.id,
        title: data.title || '',
        protocol: data.protocol || '',
        status: data.status || 'UNEXECUTED',
        aAvail: typeof data.aAvail === 'number' ? data.aAvail : 0,
        measuredValue: typeof data.measuredValue === 'number' ? data.measuredValue : null,
        uncertainty: typeof data.uncertainty === 'number' ? data.uncertainty : null,
        notes: data.notes || '',
        laymanSummary: data.laymanSummary || '',
        analyticalSummary: data.analyticalSummary || null,
        lockedToAudit: !!data.lockedToAudit,
        lockedAuditId: data.lockedAuditId || undefined,
        createdAt: data.createdAt || undefined,
        attachments: data.attachments || []
      });
    });

    if (items.length > 0) {
      saveLocalExperiments(items);
      return items;
    }
    return local;
  } catch (error: any) {
    return local;
  }
}

// --- CLOUD & OFFLINE-FIRST PERSISTENCE: LOCKED AUDIT LOG ---

export async function saveAuditEntryToCloud(entry: AuditEntry): Promise<void> {
  // 1. Persist to local storage
  const current = getLocalAuditLedger();
  const existingIdx = current.findIndex(e => e.stepId === entry.stepId);
  if (existingIdx >= 0) {
    current[existingIdx] = entry;
  } else {
    current.unshift(entry);
  }
  saveLocalAuditLedger(current);

  // 2. Automatically save snapshot to Project Server Storage (/api/storage/ledger)
  saveAuditEntryToProjectServer(entry, current).catch(err => {
    console.info('[Server Storage Notice]:', err.message);
  });

  // 3. Attempt Firestore persistence
  if (navigator.onLine) {
    try {
      const auditRef = doc(db, 'locked_audit_log', entry.stepId);
      const cleanedEntry: Record<string, any> = {
        timestamp: entry.timestamp,
        stepId: entry.stepId,
        module: entry.module,
        action: entry.action,
        status: entry.status,
        hash: entry.hash,
        details: entry.details,
        groundingSources: entry.groundingSources || [],
        laymanSummary: entry.laymanSummary || '',
        analyticalReadout: entry.analyticalReadout || null,
        lockedFromExperimentId: entry.lockedFromExperimentId || null,
        recordedAt: new Date().toISOString()
      };
      await setDoc(auditRef, cleanedEntry, { merge: true });
    } catch (error: any) {
      queuePendingAudit(entry);
    }
  } else {
    queuePendingAudit(entry);
  }
}

async function saveAuditEntryToProjectServer(entry: AuditEntry, fullLedger: AuditEntry[]): Promise<void> {
  try {
    await fetch('/api/storage/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ledger: fullLedger,
        metadata: {
          lastStepId: entry.stepId,
          lastAction: entry.action,
          nonCommercialUsd: 0
        }
      })
    });
  } catch (e: any) {
    console.info('[Project Server Save Notice]:', e.message);
  }
}

export async function loadAuditLogFromCloud(): Promise<AuditEntry[]> {
  const local = getLocalAuditLedger();
  if (!navigator.onLine) return local;

  const path = 'locked_audit_log';
  try {
    const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(100));
    const fetchPromise = getDocs(q);
    const timeoutPromise = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Timeout')), 2500));
    const snap = await Promise.race([fetchPromise, timeoutPromise]) as any;
    const entries: AuditEntry[] = [];
    snap.forEach((docSnap: any) => {
      const data = docSnap.data();
      entries.push({
        timestamp: data.timestamp || new Date().toISOString(),
        stepId: data.stepId || docSnap.id,
        module: data.module || 'V7-CORE',
        action: data.action || '',
        status: data.status || 'VERIFIED',
        hash: data.hash || '',
        details: data.details || '',
        groundingSources: data.groundingSources || [],
        laymanSummary: data.laymanSummary || '',
        analyticalReadout: data.analyticalReadout || null,
        lockedFromExperimentId: data.lockedFromExperimentId || undefined
      });
    });

    if (entries.length > 0) {
      saveLocalAuditLedger(entries);
      return entries;
    }
    return local;
  } catch (error: any) {
    return local;
  }
}

// Retrieve saved ledgers list from project server storage
export async function fetchServerSavedLedgers(): Promise<SavedLedgerItem[]> {
  try {
    const res = await fetch('/api/storage/ledger');
    if (!res.ok) return [];
    const data = await res.json();
    return data.ledgers || [];
  } catch {
    return [];
  }
}

// Retrieve specific saved ledger JSON from project server storage
export async function fetchServerSavedLedgerById(id: string): Promise<AuditEntry[] | null> {
  try {
    const res = await fetch(`/api/storage/ledger/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.data?.ledger || null;
  } catch {
    return null;
  }
}

// --- OFFLINE QUEUING & RE-SYNC ---

function queuePendingAudit(entry: AuditEntry) {
  try {
    const raw = localStorage.getItem(PENDING_AUDIT_KEY);
    const queue: AuditEntry[] = raw ? JSON.parse(raw) : [];
    if (!queue.find(e => e.stepId === entry.stepId)) {
      queue.push(entry);
      localStorage.setItem(PENDING_AUDIT_KEY, JSON.stringify(queue));
    }
  } catch {}
}

function queuePendingExperiment(exp: ExperimentRecord) {
  try {
    const raw = localStorage.getItem(PENDING_EXPS_KEY);
    const queue: ExperimentRecord[] = raw ? JSON.parse(raw) : [];
    const idx = queue.findIndex(e => e.id === exp.id);
    if (idx >= 0) queue[idx] = exp;
    else queue.push(exp);
    localStorage.setItem(PENDING_EXPS_KEY, JSON.stringify(queue));
  } catch {}
}

export async function flushOfflineQueues(): Promise<{ syncedAudit: number; syncedExps: number }> {
  if (!navigator.onLine) return { syncedAudit: 0, syncedExps: 0 };

  let syncedAudit = 0;
  let syncedExps = 0;

  // Flush audit entries
  try {
    const raw = localStorage.getItem(PENDING_AUDIT_KEY);
    if (raw) {
      const queue: AuditEntry[] = JSON.parse(raw);
      for (const entry of queue) {
        try {
          const auditRef = doc(db, 'locked_audit_log', entry.stepId);
          await setDoc(auditRef, entry, { merge: true });
          syncedAudit++;
        } catch {}
      }
      localStorage.removeItem(PENDING_AUDIT_KEY);
    }
  } catch {}

  // Flush experiments
  try {
    const raw = localStorage.getItem(PENDING_EXPS_KEY);
    if (raw) {
      const queue: ExperimentRecord[] = JSON.parse(raw);
      for (const exp of queue) {
        try {
          const expRef = doc(db, 'experiments', exp.id);
          await setDoc(expRef, exp, { merge: true });
          syncedExps++;
        } catch {}
      }
      localStorage.removeItem(PENDING_EXPS_KEY);
    }
  } catch {}

  return { syncedAudit, syncedExps };
}

// Real-time synchronization listeners
export function subscribeToCloudExperiments(onUpdate: (exps: ExperimentRecord[]) => void) {
  if (!navigator.onLine) return () => {};
  try {
    return onSnapshot(collection(db, 'experiments'), (snapshot) => {
      const items: ExperimentRecord[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        items.push({
          id: data.id || docSnap.id,
          title: data.title || '',
          protocol: data.protocol || '',
          status: data.status || 'UNEXECUTED',
          aAvail: typeof data.aAvail === 'number' ? data.aAvail : 0,
          measuredValue: typeof data.measuredValue === 'number' ? data.measuredValue : null,
          uncertainty: typeof data.uncertainty === 'number' ? data.uncertainty : null,
          notes: data.notes || '',
          laymanSummary: data.laymanSummary || '',
          analyticalSummary: data.analyticalSummary || null,
          lockedToAudit: !!data.lockedToAudit,
          lockedAuditId: data.lockedAuditId || undefined,
          createdAt: data.createdAt || undefined,
          attachments: data.attachments || []
        });
      });
      if (items.length > 0) {
        saveLocalExperiments(items);
        onUpdate(items);
      }
    }, (err) => {
      console.info('[Firebase Subscription Notice]:', err.message);
    });
  } catch {
    return () => {};
  }
}

export function subscribeToCloudAuditLog(onUpdate: (entries: AuditEntry[]) => void) {
  if (!navigator.onLine) return () => {};
  try {
    const q = query(collection(db, 'locked_audit_log'), orderBy('timestamp', 'desc'), limit(100));
    return onSnapshot(q, (snapshot) => {
      const items: AuditEntry[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        items.push({
          timestamp: data.timestamp || new Date().toISOString(),
          stepId: data.stepId || docSnap.id,
          module: data.module || 'V7-CORE',
          action: data.action || '',
          status: data.status || 'VERIFIED',
          hash: data.hash || '',
          details: data.details || '',
          groundingSources: data.groundingSources || [],
          laymanSummary: data.laymanSummary || '',
          analyticalReadout: data.analyticalReadout || null,
          lockedFromExperimentId: data.lockedFromExperimentId || undefined
        });
      });
      if (items.length > 0) {
        saveLocalAuditLedger(items);
        onUpdate(items);
      }
    }, (err) => {
      console.info('[Firebase Subscription Notice]:', err.message);
    });
  } catch {
    return () => {};
  }
}
