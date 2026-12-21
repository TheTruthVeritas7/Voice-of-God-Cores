import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CORE_ITERATION_1_BASELINE } from '../data/baselineCoreIteration1';
import {
  NON_COMMERCIAL_USD,
  PRESET_FREE_DATE,
  PRESET_FREE_TEMPLATE_ID,
  ProfileSlotId,
} from './governance';
import { PhysicalMetrics } from './fitnessMetrics';
import {
  createDefaultExclusionList,
  createEmptySeasoningRatio,
  CustomSeasoningRatio,
  WakingDayNutrition,
} from './nutrition';
import { UnitSystem } from './unitConversions';
import { DailyPrayerEntry, DEFAULT_PRAYERS, PrayerSlotType } from './dailyPrayersAndLoveLetters';
import { DeviceSnapshotEntry } from './deviceImport';
import {
  createPresetFreeAnchorProfile,
  mergeLocalAndRemoteAnchor,
  sanitizeAnchorProfile,
  SharedAnchorProfile,
} from './anchorSchema';

export type SharedUserProfile = SharedAnchorProfile;

export interface ActivityLogEntry {
  id: string;
  activityId: string;
  description: string;
  met: number;
  durationMinutes: number;
  caloriesBurned: number;
  timestamp: string;
}

export interface ProfileSlotState {
  slotId: ProfileSlotId;
  templateId: string;
  templateDate: string;
  nonCommercialUsd: number;
  unitSystem: UnitSystem;
  metrics: PhysicalMetrics;
  nutrition: WakingDayNutrition;
  customSeasoning: CustomSeasoningRatio;
  dietaryExclusions: string[];
  activityLogs: ActivityLogEntry[];
  deviceSnapshots: DeviceSnapshotEntry[];
  lastSyncedAt?: string;
}

const STORAGE_KEY_PREFIX = 'live_with_god_profile_';
const ACTIVE_SLOT_KEY = 'live_with_god_active_slot';
const SHARED_PROFILE_STORAGE_KEY = 'live_with_god_shared_user_profile';
const PRAYERS_STORAGE_KEY = 'live_with_god_daily_prayers';

export function createDefaultProfileState(slotId: ProfileSlotId): ProfileSlotState {
  return {
    slotId,
    templateId: PRESET_FREE_TEMPLATE_ID,
    templateDate: PRESET_FREE_DATE,
    nonCommercialUsd: NON_COMMERCIAL_USD,
    unitSystem: 'imperial',
    metrics: {
      heightCm: CORE_ITERATION_1_BASELINE.defaultBaselineValues.heightCm,
      weightKg: CORE_ITERATION_1_BASELINE.defaultBaselineValues.weightKg,
      waistCm: CORE_ITERATION_1_BASELINE.defaultBaselineValues.waistCm,
      suit: {
        chestInches: CORE_ITERATION_1_BASELINE.defaultBaselineValues.chestInches,
        sleeveInches: CORE_ITERATION_1_BASELINE.defaultBaselineValues.sleeveInches,
        inseamInches: CORE_ITERATION_1_BASELINE.defaultBaselineValues.inseamInches,
        neckInches: CORE_ITERATION_1_BASELINE.defaultBaselineValues.neckInches,
        waistInches: CORE_ITERATION_1_BASELINE.defaultBaselineValues.waistInches,
      },
      lastUpdated: new Date().toISOString(),
    },
    nutrition: {
      date: new Date().toISOString().split('T')[0],
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatsG: 0,
      sodiumMg: 0,
      tapWaterOz: 0,
      smartwaterAlkalineOz: 0,
      alkalineWaterOz: 0,
    },
    customSeasoning: createEmptySeasoningRatio(),
    dietaryExclusions: createDefaultExclusionList(),
    activityLogs: [],
    deviceSnapshots: [],
  };
}

export function getActiveSlot(): ProfileSlotId {
  if (typeof window === 'undefined') return 'slot_1';
  const saved = localStorage.getItem(ACTIVE_SLOT_KEY);
  if (saved === 'slot_1' || saved === 'slot_2' || saved === 'slot_3') {
    return saved;
  }
  return 'slot_1';
}

export function setActiveSlot(slotId: ProfileSlotId): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_SLOT_KEY, slotId);
}

export function loadProfileLocal(slotId: ProfileSlotId): ProfileSlotState {
  if (typeof window === 'undefined') return createDefaultProfileState(slotId);
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${slotId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileSlotState>;
      const defaultState = createDefaultProfileState(slotId);
      const smartwater =
        parsed.nutrition?.smartwaterAlkalineOz ??
        parsed.nutrition?.alkalineWaterOz ??
        0;
      return {
        ...defaultState,
        ...parsed,
        slotId,
        nonCommercialUsd: NON_COMMERCIAL_USD,
        unitSystem: parsed.unitSystem === 'metric' ? 'metric' : 'imperial',
        nutrition: {
          ...defaultState.nutrition,
          ...(parsed.nutrition || {}),
          smartwaterAlkalineOz: smartwater,
          alkalineWaterOz: smartwater,
        },
        dietaryExclusions: Array.isArray(parsed.dietaryExclusions) ? parsed.dietaryExclusions : [],
        activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
        deviceSnapshots: Array.isArray(parsed.deviceSnapshots) ? parsed.deviceSnapshots : [],
      };
    }
  } catch (e) {
    console.error('Error loading local profile, initializing default', e);
  }
  return createDefaultProfileState(slotId);
}

export function saveProfileLocal(state: ProfileSlotState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${state.slotId}`, JSON.stringify(state));
  } catch (e) {
    console.error('Error saving local profile', e);
  }
}

export function loadLocalAnchorProfile(uid: string = 'local_anchor'): SharedAnchorProfile {
  if (typeof window === 'undefined') return createPresetFreeAnchorProfile(uid);
  try {
    const raw = localStorage.getItem(SHARED_PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SharedAnchorProfile>;
      return sanitizeAnchorProfile(parsed, uid);
    }
  } catch {
    // ignore corrupt cache
  }
  return createPresetFreeAnchorProfile(uid);
}

export function saveLocalAnchorProfile(profile: SharedAnchorProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SHARED_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota error
  }
}

export async function syncProfileToFirestore(state: ProfileSlotState): Promise<boolean> {
  const path = 'stewardship_backups';
  try {
    const docRef = doc(db, path, state.slotId);
    const smartwaterOz = state.nutrition.smartwaterAlkalineOz ?? state.nutrition.alkalineWaterOz ?? 0;
    await setDoc(
      docRef,
      {
        profile_slot: state.slotId,
        non_commercial_usd: NON_COMMERCIAL_USD,
        template_id: state.templateId,
        unit_system: state.unitSystem,
        waking_day_calories: state.nutrition.calories,
        protein_g: state.nutrition.proteinG,
        carbs_g: state.nutrition.carbsG,
        fats_g: state.nutrition.fatsG,
        sodium_mg: state.nutrition.sodiumMg,
        tap_water_oz: state.nutrition.tapWaterOz,
        smartwater_alkaline_oz: smartwaterOz,
        device_snapshots_count: state.deviceSnapshots?.length || 0,
        seasoning_ratio: state.customSeasoning.ratioString,
        dietary_exclusions: JSON.stringify(state.dietaryExclusions),
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn('Silent background Firestore sync deferred (offline or permission):', error);
    return false;
  }
}

/**
 * Non-destructive localStorage -> Firestore users/{uid} fetch & merge.
 * Preserves local edits if remote is missing or preset-free (00000000 / 00/00/0000).
 */
export async function fetchSharedUserProfile(uid: string): Promise<SharedAnchorProfile> {
  const localAnchor = loadLocalAnchorProfile(uid);

  try {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);
    const remoteAnchor = snap.exists()
      ? sanitizeAnchorProfile(snap.data() as Partial<SharedAnchorProfile>, uid)
      : null;

    const { merged, shouldPushToRemote } = mergeLocalAndRemoteAnchor(localAnchor, remoteAnchor, uid);
    saveLocalAnchorProfile(merged);

    if (shouldPushToRemote) {
      await setDoc(userDocRef, {
        fullName: merged.fullName,
        dob: merged.dob,
        subSlots: merged.subSlots,
        unitSystem: merged.unitSystem,
        allergies: merged.allergies,
        updated_at: merged.updated_at,
      }, { merge: true });
    }

    return merged;
  } catch (err) {
    console.warn('Firestore users/{uid} fetch deferred, keeping local anchor:', err);
    return localAnchor;
  }
}

export async function saveSharedUserProfile(profile: SharedAnchorProfile): Promise<boolean> {
  const clean = sanitizeAnchorProfile(profile, profile.uid || 'local_anchor');
  saveLocalAnchorProfile(clean);

  if (!clean.uid || clean.uid === 'local_anchor') {
    return true;
  }

  try {
    const userDocRef = doc(db, 'users', clean.uid);
    await setDoc(
      userDocRef,
      {
        fullName: clean.fullName,
        dob: clean.dob,
        subSlots: clean.subSlots,
        unitSystem: clean.unitSystem,
        allergies: clean.allergies,
        updated_at: clean.updated_at,
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('Firestore users/{uid} write deferred (offline):', err);
    return false;
  }
}

export async function fetchUserDailyPrayers(uid?: string): Promise<Record<PrayerSlotType, DailyPrayerEntry>> {
  let localPrayers: Record<PrayerSlotType, DailyPrayerEntry> = { ...DEFAULT_PRAYERS };
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(PRAYERS_STORAGE_KEY);
    if (cached) {
      try {
        localPrayers = { ...DEFAULT_PRAYERS, ...JSON.parse(cached) };
      } catch {
        // ignore
      }
    }
  }

  if (!uid) return localPrayers;

  try {
    const slots: PrayerSlotType[] = ['morning', 'midday', 'prebed'];
    for (const slot of slots) {
      const prayerDoc = doc(db, 'users', uid, 'dailyPrayers', slot);
      const snap = await getDoc(prayerDoc);
      if (snap.exists()) {
        const remote = snap.data() as DailyPrayerEntry;
        const local = localPrayers[slot];
        if (!local?.updatedAt || (remote.updatedAt && remote.updatedAt >= local.updatedAt)) {
          localPrayers[slot] = remote;
        }
      }
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(PRAYERS_STORAGE_KEY, JSON.stringify(localPrayers));
    }
  } catch (err) {
    console.warn('Firestore dailyPrayers fetch deferred:', err);
  }

  return localPrayers;
}

export async function saveUserDailyPrayer(
  prayer: DailyPrayerEntry,
  uid?: string
): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      const current = localStorage.getItem(PRAYERS_STORAGE_KEY);
      const parsed = current ? JSON.parse(current) : { ...DEFAULT_PRAYERS };
      parsed[prayer.slot] = prayer;
      localStorage.setItem(PRAYERS_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // ignore
    }
  }

  if (!uid) return;

  try {
    const prayerDoc = doc(db, 'users', uid, 'dailyPrayers', prayer.slot);
    await setDoc(prayerDoc, prayer, { merge: true });
  } catch (err) {
    console.warn('Firestore dailyPrayer save deferred:', err);
  }
}

export async function getVerifiedPhysicalBaseline(): Promise<typeof CORE_ITERATION_1_BASELINE> {
  const path = 'live_with_god_physical_baseline';
  try {
    const docRef = doc(db, path, 'core_iteration_1');
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) {
      await setDoc(docRef, {
        baseline_version: CORE_ITERATION_1_BASELINE.schemaVersion,
        height_cm: CORE_ITERATION_1_BASELINE.defaultBaselineValues.heightCm,
        weight_kg: CORE_ITERATION_1_BASELINE.defaultBaselineValues.weightKg,
        waist_circumference_cm: CORE_ITERATION_1_BASELINE.defaultBaselineValues.waistCm,
        waist_to_height_ratio: 0.472,
        chest_cm: 101.6,
        sleeve_cm: 86.4,
        inseam_cm: 81.3,
        neck_cm: 39.4,
        compendium_met_total: 1114,
        nhanes_bmx_l_band: '2021-2023 Median',
        ansur_ii_profile: 'Standard Medium Anthropometry',
        updated_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.warn('Firestore baseline read/seed deferred:', err);
  }
  return CORE_ITERATION_1_BASELINE;
}

export function exportProfileToJson(state: ProfileSlotState): void {
  const cleanExport = {
    app: 'Live With God',
    version: '2026.12.18-core_iteration_1',
    exportedAt: new Date().toISOString(),
    slot: state.slotId,
    unitSystem: state.unitSystem,
    nonCommercialUsd: NON_COMMERCIAL_USD,
    metrics: state.metrics,
    nutrition: state.nutrition,
    customSeasoning: state.customSeasoning,
    dietaryExclusions: state.dietaryExclusions,
    activityLogs: state.activityLogs,
    deviceSnapshots: state.deviceSnapshots,
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(cleanExport, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `live_with_god_${state.slotId}_export.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportProfileToCsv(state: ProfileSlotState): void {
  const smartwaterOz = state.nutrition.smartwaterAlkalineOz ?? state.nutrition.alkalineWaterOz ?? 0;
  const rows = [
    ['Category', 'Parameter', 'Value', 'Unit/Notes'],
    ['Governance', 'Non-Commercial Lock (USD)', NON_COMMERCIAL_USD.toString(), 'Strict zero-commercial'],
    ['Governance', 'Template ID', state.templateId, 'Preset-free template'],
    ['Profile', 'Profile Slot', state.slotId, 'Private client-side isolation'],
    ['Preferences', 'Active Unit System', state.unitSystem, 'Imperial or Metric'],
    ['Anthropometrics', 'Height', state.metrics.heightCm.toString(), 'cm'],
    ['Anthropometrics', 'Weight', state.metrics.weightKg.toString(), 'kg'],
    ['Anthropometrics', 'Waist Circumference', state.metrics.waistCm.toString(), 'cm'],
    ['Anthropometrics', 'Waist-to-Height Ratio (WHtR)', (state.metrics.waistCm / state.metrics.heightCm).toFixed(3), 'Stewardship benchmark'],
    ['Suit Measurements', 'Chest', state.metrics.suit.chestInches.toString(), 'inches'],
    ['Suit Measurements', 'Sleeve', state.metrics.suit.sleeveInches.toString(), 'inches'],
    ['Suit Measurements', 'Inseam', state.metrics.suit.inseamInches.toString(), 'inches'],
    ['Suit Measurements', 'Neck', state.metrics.suit.neckInches.toString(), 'inches'],
    ['Suit Measurements', 'Waist', state.metrics.suit.waistInches.toString(), 'inches'],
    ['Nutrition', 'Waking-Day Calories', state.nutrition.calories.toString(), 'kcal'],
    ['Nutrition', 'Protein', state.nutrition.proteinG.toString(), 'g'],
    ['Nutrition', 'Carbohydrates', state.nutrition.carbsG.toString(), 'g'],
    ['Nutrition', 'Healthy Fats', state.nutrition.fatsG.toString(), 'g'],
    ['Nutrition', 'Sodium Intake', state.nutrition.sodiumMg.toString(), 'mg'],
    ['Hydration', 'Tap Water', state.nutrition.tapWaterOz.toString(), 'oz'],
    ['Hydration', 'Smartwater Alkaline', smartwaterOz.toString(), 'oz'],
    ['Seasoning Ratio', 'Custom Blend Name', state.customSeasoning.name, state.customSeasoning.ratioString],
    ['Dietary Exclusions', 'Active Exclusions Count', state.dietaryExclusions.length.toString(), state.dietaryExclusions.join('; ')],
    ['Base Device Activity', 'Recorded Snapshots Count', (state.deviceSnapshots?.length || 0).toString(), 'Client-side device records'],
  ];

  const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `live_with_god_${state.slotId}_metrics.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}
