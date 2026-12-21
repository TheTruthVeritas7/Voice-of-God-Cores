/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const MAX_SUB_SLOTS = 2;
export const TOTAL_ANCHOR_SLOTS = 3; // Primary anchor + 2 sub-slots (strictly no 4th slot)

export interface AnchorSubSlot {
  id?: string;
  label?: string;
  role?: string;
  roleLabel?: string;
  fullName: string;
  dob: string;
  seedCode: string;
  [key: string]: unknown;
}

export interface UserProfileCoordinates {
  fullName: string;
  dob: string; // preset-free default "00/00/0000"
  subSlots: [AnchorSubSlot, AnchorSubSlot]; // strictly 2 sub-slots (3 total slots with primary, no 4th slot)
  seedSlots: [string, string, string]; // 3 total slots (primary + 2 sub-slots), default "00000000"
  unitSystem: 'metric' | 'imperial' | 'standard';
  role?: string;
  roleLabel?: string;
  email?: string;
  displayName?: string;
  updatedAt?: string;
}

export const DEFAULT_SUB_SLOTS: [AnchorSubSlot, AnchorSubSlot] = [
  {
    id: 'sub-1',
    label: 'Sub-Slot 1',
    fullName: '',
    dob: '00/00/0000',
    seedCode: '00000000'
  },
  {
    id: 'sub-2',
    label: 'Sub-Slot 2',
    fullName: '',
    dob: '00/00/0000',
    seedCode: '00000000'
  }
];

export const DEFAULT_USER_COORDINATES: UserProfileCoordinates = {
  fullName: '',
  dob: '00/00/0000',
  subSlots: [
    { ...DEFAULT_SUB_SLOTS[0] },
    { ...DEFAULT_SUB_SLOTS[1] }
  ],
  seedSlots: ['00000000', '00000000', '00000000'],
  unitSystem: 'metric'
};

function normalizeSingleSubSlot(
  rawSlot: unknown,
  fallback: AnchorSubSlot
): AnchorSubSlot {
  if (!rawSlot || typeof rawSlot !== 'object') {
    return { ...fallback };
  }
  const slot = rawSlot as Record<string, unknown>;
  // Preserve all existing Veritas 7 role labels and extra keys without overwriting them
  return {
    ...slot,
    id: typeof slot.id === 'string' && slot.id ? slot.id : fallback.id,
    label:
      typeof slot.roleLabel === 'string' && slot.roleLabel
        ? slot.roleLabel
        : typeof slot.role === 'string' && slot.role
        ? slot.role
        : typeof slot.label === 'string' && slot.label
        ? slot.label
        : fallback.label,
    fullName: typeof slot.fullName === 'string' ? slot.fullName : fallback.fullName,
    dob: typeof slot.dob === 'string' && slot.dob.trim() ? slot.dob : '00/00/0000',
    seedCode:
      typeof slot.seedCode === 'string' && slot.seedCode.trim()
        ? slot.seedCode
        : '00000000'
  };
}

/**
 * Normalizes incoming local or Firestore `users/{uid}` anchor data:
 * - Enforces preset-free defaults (`00000000`, `00/00/0000`, empty fullName)
 * - Caps subSlots strictly to 2 (3 total anchor slots including primary; no 4th slot)
 * - Caps seedSlots strictly to 3 total slots
 * - Preserves Veritas 7 role labels (`role`, `roleLabel`) without overwriting keys
 */
export function normalizeAnchorCoordinates(
  raw: Partial<UserProfileCoordinates> | Record<string, unknown> | null | undefined,
  fallback: UserProfileCoordinates = DEFAULT_USER_COORDINATES
): UserProfileCoordinates {
  const source: Record<string, unknown> = (raw as Record<string, unknown>) || {};
  const rawSubSlots = Array.isArray(source.subSlots) ? source.subSlots : [];

  const sub1 = normalizeSingleSubSlot(rawSubSlots[0], fallback.subSlots[0]);
  const sub2 = normalizeSingleSubSlot(rawSubSlots[1], fallback.subSlots[1]);

  const rawSeeds = Array.isArray(source.seedSlots)
    ? source.seedSlots.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];

  const seed0 = rawSeeds[0] || fallback.seedSlots[0] || '00000000';
  const seed1 = sub1.seedCode || rawSeeds[1] || fallback.seedSlots[1] || '00000000';
  const seed2 = sub2.seedCode || rawSeeds[2] || fallback.seedSlots[2] || '00000000';

  const unitSystem =
    source.unitSystem === 'imperial' ||
    source.unitSystem === 'standard' ||
    source.unitSystem === 'metric'
      ? source.unitSystem
      : fallback.unitSystem;

  const normalized: UserProfileCoordinates = {
    fullName: typeof source.fullName === 'string' ? source.fullName : fallback.fullName,
    dob:
      typeof source.dob === 'string' && source.dob.trim()
        ? source.dob
        : fallback.dob || '00/00/0000',
    subSlots: [
      { ...sub1, seedCode: seed1 },
      { ...sub2, seedCode: seed2 }
    ],
    seedSlots: [seed0, seed1, seed2],
    unitSystem
  };

  if (typeof source.role === 'string') normalized.role = source.role;
  if (typeof source.roleLabel === 'string') normalized.roleLabel = source.roleLabel;
  if (typeof source.email === 'string') normalized.email = source.email;
  if (typeof source.displayName === 'string') normalized.displayName = source.displayName;
  if (typeof source.updatedAt === 'string') normalized.updatedAt = source.updatedAt;

  return normalized;
}

/**
 * Builds a non-destructive Firestore merge payload for `users/{uid}`
 * so shared Veritas 7 role labels and custom keys are never overwritten.
 */
export function buildNonDestructiveUserPatch(
  coords: UserProfileCoordinates
): Record<string, unknown> {
  const safe = normalizeAnchorCoordinates(coords);
  const patch: Record<string, unknown> = {
    fullName: safe.fullName,
    dob: safe.dob,
    subSlots: safe.subSlots.slice(0, MAX_SUB_SLOTS),
    seedSlots: safe.seedSlots.slice(0, TOTAL_ANCHOR_SLOTS),
    unitSystem: safe.unitSystem,
    updatedAt: new Date().toISOString()
  };

  if (safe.role !== undefined) patch.role = safe.role;
  if (safe.roleLabel !== undefined) patch.roleLabel = safe.roleLabel;

  return patch;
}
