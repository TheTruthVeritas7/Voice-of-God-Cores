/**
 * Exact Shared Anchor & 3-Slot Profile Schema (`users/{uid}`)
 * - Primary Slot 1: fullName, dob
 * - Secondary Slots (EXACTLY 2): subSlots: [{ name, date }, { name, date }]
 * - Total slots: 3 strictly (NO 4th slot)
 * - Preset-free defaults: "00000000" / "00/00/0000"
 * - Non-destructive localStorage -> Firestore merge
 */

import { PRESET_FREE_DATE, PRESET_FREE_TEMPLATE_ID, ProfileSlotId } from './governance';
import { UnitSystem } from './unitConversions';

export interface SecondarySubSlot {
  name: string;
  date: string;
}

export interface SharedAnchorProfile {
  uid: string;
  fullName: string;
  dob: string;
  /** Exactly 2 secondary profile slots (Slot 2 & Slot 3). 3 total slots with primary Slot 1. */
  subSlots: [SecondarySubSlot, SecondarySubSlot];
  unitSystem: UnitSystem;
  allergies: string[];
  updated_at: string;
}

export function isPresetFreeName(value?: string | null): boolean {
  const trimmed = (value ?? '').trim();
  return trimmed === '' || trimmed === PRESET_FREE_TEMPLATE_ID;
}

export function isPresetFreeDate(value?: string | null): boolean {
  const trimmed = (value ?? '').trim();
  return trimmed === '' || trimmed === PRESET_FREE_DATE;
}

/**
 * Returns a pristine, preset-free SharedAnchorProfile matching the exact users/{uid} schema.
 */
export function createPresetFreeAnchorProfile(uid: string = 'local_anchor'): SharedAnchorProfile {
  return {
    uid,
    fullName: PRESET_FREE_TEMPLATE_ID,
    dob: PRESET_FREE_DATE,
    subSlots: [
      { name: PRESET_FREE_TEMPLATE_ID, date: PRESET_FREE_DATE },
      { name: PRESET_FREE_TEMPLATE_ID, date: PRESET_FREE_DATE },
    ],
    unitSystem: 'imperial',
    allergies: [],
    updated_at: new Date().toISOString(),
  };
}

/**
 * Strictly clamps any incoming subSlots array/legacy seedSlots object to EXACTLY 2 secondary slots.
 * Guarantees 3 total slots and never allows a 4th slot.
 */
export function normalizeSubSlots(rawSubSlots: unknown): [SecondarySubSlot, SecondarySubSlot] {
  const emptySlot = (): SecondarySubSlot => ({
    name: PRESET_FREE_TEMPLATE_ID,
    date: PRESET_FREE_DATE,
  });

  if (Array.isArray(rawSubSlots)) {
    const first = rawSubSlots[0];
    const second = rawSubSlots[1];
    return [
      {
        name: typeof first?.name === 'string' && first.name.trim() ? first.name.trim().slice(0, 128) : PRESET_FREE_TEMPLATE_ID,
        date: typeof first?.date === 'string' && first.date.trim() ? first.date.trim().slice(0, 32) : PRESET_FREE_DATE,
      },
      {
        name: typeof second?.name === 'string' && second.name.trim() ? second.name.trim().slice(0, 128) : PRESET_FREE_TEMPLATE_ID,
        date: typeof second?.date === 'string' && second.date.trim() ? second.date.trim().slice(0, 32) : PRESET_FREE_DATE,
      },
    ];
  }

  return [emptySlot(), emptySlot()];
}

/**
 * Sanitizes and validates a raw SharedAnchorProfile payload.
 */
export function sanitizeAnchorProfile(raw: Partial<SharedAnchorProfile> | null | undefined, uid: string): SharedAnchorProfile {
  const base = createPresetFreeAnchorProfile(uid);
  if (!raw || typeof raw !== 'object') return base;

  const fullName = typeof raw.fullName === 'string' && raw.fullName.trim()
    ? raw.fullName.trim().slice(0, 128)
    : PRESET_FREE_TEMPLATE_ID;
  const dob = typeof raw.dob === 'string' && raw.dob.trim()
    ? raw.dob.trim().slice(0, 32)
    : PRESET_FREE_DATE;
  const unitSystem: UnitSystem = raw.unitSystem === 'metric' ? 'metric' : 'imperial';
  const allergies = Array.isArray(raw.allergies)
    ? Array.from(new Set(raw.allergies.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim().toLowerCase()))).slice(0, 100)
    : [];

  return {
    uid,
    fullName,
    dob,
    subSlots: normalizeSubSlots(raw.subSlots),
    unitSystem,
    allergies,
    updated_at: typeof raw.updated_at === 'string' && raw.updated_at ? raw.updated_at : new Date().toISOString(),
  };
}

/**
 * Non-destructive localStorage -> Firestore merge.
 * Preserves local user values when remote values are empty or preset-free (00000000 / 00/00/0000),
 * and adopts remote values when local is preset-free or remote is strictly newer with real content.
 */
export function mergeLocalAndRemoteAnchor(
  local: SharedAnchorProfile | null,
  remote: SharedAnchorProfile | null,
  uid: string
): { merged: SharedAnchorProfile; shouldPushToRemote: boolean } {
  const safeLocal = local ? sanitizeAnchorProfile(local, uid) : null;
  const safeRemote = remote ? sanitizeAnchorProfile(remote, uid) : null;

  if (!safeLocal && !safeRemote) {
    return { merged: createPresetFreeAnchorProfile(uid), shouldPushToRemote: true };
  }
  if (safeLocal && !safeRemote) {
    return { merged: safeLocal, shouldPushToRemote: true };
  }
  if (!safeLocal && safeRemote) {
    return { merged: safeRemote, shouldPushToRemote: false };
  }

  // Both exist — merge non-destructively field by field
  const l = safeLocal!;
  const r = safeRemote!;
  const localNewer = (l.updated_at || '') >= (r.updated_at || '');
  let shouldPushToRemote = false;

  // Primary Slot 1 fullName
  let fullName = r.fullName;
  if (!isPresetFreeName(l.fullName) && (isPresetFreeName(r.fullName) || localNewer)) {
    fullName = l.fullName;
    if (l.fullName !== r.fullName) shouldPushToRemote = true;
  }

  // Primary Slot 1 dob
  let dob = r.dob;
  if (!isPresetFreeDate(l.dob) && (isPresetFreeDate(r.dob) || localNewer)) {
    dob = l.dob;
    if (l.dob !== r.dob) shouldPushToRemote = true;
  }

  // Secondary subSlots (strictly 2)
  const mergedSubSlots: [SecondarySubSlot, SecondarySubSlot] = [
    mergeSecondarySlot(l.subSlots[0], r.subSlots[0], localNewer),
    mergeSecondarySlot(l.subSlots[1], r.subSlots[1], localNewer),
  ];

  if (
    mergedSubSlots[0].name !== r.subSlots[0].name ||
    mergedSubSlots[0].date !== r.subSlots[0].date ||
    mergedSubSlots[1].name !== r.subSlots[1].name ||
    mergedSubSlots[1].date !== r.subSlots[1].date
  ) {
    shouldPushToRemote = true;
  }

  // Merge allergies non-destructively (union of local + remote)
  const mergedAllergies = Array.from(new Set([...r.allergies, ...l.allergies]));
  if (mergedAllergies.length !== r.allergies.length) {
    shouldPushToRemote = true;
  }

  // Unit system prefers newer explicit choice, defaults to imperial
  const unitSystem: UnitSystem = localNewer ? l.unitSystem : r.unitSystem;
  if (unitSystem !== r.unitSystem) {
    shouldPushToRemote = true;
  }

  return {
    merged: {
      uid,
      fullName,
      dob,
      subSlots: mergedSubSlots,
      unitSystem,
      allergies: mergedAllergies,
      updated_at: shouldPushToRemote ? new Date().toISOString() : r.updated_at,
    },
    shouldPushToRemote,
  };
}

function mergeSecondarySlot(
  localSlot: SecondarySubSlot,
  remoteSlot: SecondarySubSlot,
  localNewer: boolean
): SecondarySubSlot {
  const name =
    !isPresetFreeName(localSlot.name) && (isPresetFreeName(remoteSlot.name) || localNewer)
      ? localSlot.name
      : remoteSlot.name;
  const date =
    !isPresetFreeDate(localSlot.date) && (isPresetFreeDate(remoteSlot.date) || localNewer)
      ? localSlot.date
      : remoteSlot.date;
  return { name, date };
}

/**
 * Returns a clean public display label for any of the 3 profile slots.
 * Never exposes internal UIDs or raw template strings as awkward headings.
 */
export function getSlotAnchorDetails(
  anchor: SharedAnchorProfile | null,
  slotId: ProfileSlotId
): { slotNumber: 1 | 2 | 3; defaultLabel: string; displayName: string; date: string; isConfigured: boolean } {
  if (slotId === 'slot_1') {
    const rawName = anchor?.fullName ?? PRESET_FREE_TEMPLATE_ID;
    const rawDate = anchor?.dob ?? PRESET_FREE_DATE;
    const configured = !isPresetFreeName(rawName) || !isPresetFreeDate(rawDate);
    return {
      slotNumber: 1,
      defaultLabel: 'Slot 1',
      displayName: isPresetFreeName(rawName) ? 'Slot 1' : rawName,
      date: rawDate,
      isConfigured: configured,
    };
  }

  const idx = slotId === 'slot_2' ? 0 : 1;
  const sub = anchor?.subSlots?.[idx];
  const rawName = sub?.name ?? PRESET_FREE_TEMPLATE_ID;
  const rawDate = sub?.date ?? PRESET_FREE_DATE;
  const configured = !isPresetFreeName(rawName) || !isPresetFreeDate(rawDate);
  const slotNum = slotId === 'slot_2' ? 2 : 3;

  return {
    slotNumber: slotNum,
    defaultLabel: `Slot ${slotNum}`,
    displayName: isPresetFreeName(rawName) ? `Slot ${slotNum}` : rawName,
    date: rawDate,
    isConfigured: configured,
  };
}
