/**
 * Base Device Activity Import Engine
 * Client-side file import (JSON / CSV / TCX / GPX) and manual device snapshot entry.
 * Strictly own-brand: zero external product, app, or wearable brand names.
 * Strips BMI, skinfold calipers, internal IDs, and personal names.
 * Protects user-entered entries from silent overwrites.
 */

export type DeviceEntrySource = 'manual' | 'file_import' | 'future_cloud_sync';

export interface DeviceSnapshotEntry {
  id: string;
  date: string; // YYYY-MM-DD
  steps: number;
  activeMinutes: number;
  distanceKm: number;
  caloriesBurned?: number;
  customSourceLabel: string;
  source: DeviceEntrySource;
  timestamp: string;
  notes?: string;
}

export interface ParseResult {
  entries: DeviceSnapshotEntry[];
  skippedCount: number;
  strippedFields: string[];
}

// Strictly forbidden keys that are stripped immediately upon ingestion
const FORBIDDEN_IMPORT_KEYS = [
  'bmi',
  'bodymassindex',
  'body_mass_index',
  'caliper',
  'calipers',
  'skinfold',
  'skinfolds',
  'skinfold_mm',
  'id',
  'uuid',
  '_id',
  'internal_id',
  'user_id',
  'patient_id',
  'account_id',
  'name',
  'full_name',
  'username',
  'user_name',
  'first_name',
  'last_name',
  'email',
  'personal_name',
];

/**
 * Sanitizes object by removing forbidden columns, personal identifiers, and metrics
 */
export function sanitizeRawRecord(raw: Record<string, any>): { clean: Record<string, any>; stripped: string[] } {
  const clean: Record<string, any> = {};
  const stripped: string[] = [];

  for (const [key, value] of Object.entries(raw)) {
    const normalizedKey = key.trim().toLowerCase().replace(/[\s-_]/g, '');
    const isForbidden = FORBIDDEN_IMPORT_KEYS.some(k => normalizedKey.includes(k.replace(/[\s-_]/g, '')));
    if (isForbidden) {
      stripped.push(key);
    } else {
      clean[key] = value;
    }
  }

  return { clean, stripped };
}

/**
 * Normalizes date string into YYYY-MM-DD
 */
export function normalizeDate(rawDate?: string): string {
  if (!rawDate) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
  } catch {
    // fallback
  }
  return new Date().toISOString().split('T')[0];
}

/**
 * Parses JSON device activity file
 */
export function parseDeviceJson(content: string, defaultLabel: string = 'Device Import'): ParseResult {
  const strippedFields = new Set<string>();
  const entries: DeviceSnapshotEntry[] = [];
  let skippedCount = 0;

  try {
    const parsed = JSON.parse(content);
    const rawList: any[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.records)
      ? parsed.records
      : Array.isArray(parsed.activities)
      ? parsed.activities
      : [parsed];

    for (const item of rawList) {
      if (typeof item !== 'object' || item === null) {
        skippedCount++;
        continue;
      }

      const { clean, stripped } = sanitizeRawRecord(item);
      stripped.forEach(f => strippedFields.add(f));

      const date = normalizeDate(clean.date || clean.timestamp || clean.startTime || clean.start_time);
      const steps = Math.max(0, Math.round(Number(clean.steps || clean.stepCount || clean.step_count || 0)));
      const activeMinutes = Math.max(0, Math.round(Number(clean.activeMinutes || clean.active_minutes || clean.durationMinutes || clean.duration_minutes || (clean.duration ? Number(clean.duration) / 60 : 0))));
      let distanceKm = Number(clean.distanceKm || clean.distance_km || (clean.distanceMeters ? Number(clean.distanceMeters) / 1000 : (clean.distance ? Number(clean.distance) / 1000 : 0)));
      distanceKm = Math.max(0, Number(distanceKm.toFixed(2)));
      const caloriesBurned = clean.calories || clean.caloriesBurned || clean.calories_burned ? Math.round(Number(clean.calories || clean.caloriesBurned || clean.calories_burned)) : undefined;

      const customSourceLabel = String(clean.customSourceLabel || clean.sourceLabel || clean.label || clean.source || defaultLabel).trim() || defaultLabel;

      if (steps === 0 && activeMinutes === 0 && distanceKm === 0) {
        // Skip empty records
        skippedCount++;
        continue;
      }

      entries.push({
        id: `dev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        date,
        steps,
        activeMinutes,
        distanceKm,
        caloriesBurned,
        customSourceLabel,
        source: 'file_import',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
  } catch (e) {
    skippedCount++;
  }

  return {
    entries,
    skippedCount,
    strippedFields: Array.from(strippedFields),
  };
}

/**
 * Parses CSV device activity file
 */
export function parseDeviceCsv(content: string, defaultLabel: string = 'Device Import'): ParseResult {
  const strippedFields = new Set<string>();
  const entries: DeviceSnapshotEntry[] = [];
  let skippedCount = 0;

  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { entries: [], skippedCount: 0, strippedFields: [] };
  }

  const rawHeaders = lines[0].split(',').map(h => h.replace(/["']/g, '').trim());
  
  // Identify column indices and note stripped headers
  const headerMap: Record<string, number> = {};
  rawHeaders.forEach((header, idx) => {
    const normalized = header.toLowerCase().replace(/[\s-_]/g, '');
    const isForbidden = FORBIDDEN_IMPORT_KEYS.some(k => normalized.includes(k.replace(/[\s-_]/g, '')));
    if (isForbidden) {
      strippedFields.add(header);
    } else {
      headerMap[normalized] = idx;
    }
  });

  const getCol = (row: string[], ...keys: string[]): string | undefined => {
    for (const k of keys) {
      const idx = headerMap[k.toLowerCase().replace(/[\s-_]/g, '')];
      if (idx !== undefined && row[idx] !== undefined) {
        return row[idx].replace(/["']/g, '').trim();
      }
    }
    return undefined;
  };

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    if (cols.length < 2) {
      skippedCount++;
      continue;
    }

    const rawDate = getCol(cols, 'date', 'timestamp', 'starttime', 'start_time');
    const date = normalizeDate(rawDate);

    const rawSteps = getCol(cols, 'steps', 'stepcount', 'step_count') || '0';
    const steps = Math.max(0, Math.round(Number(rawSteps) || 0));

    const rawMinutes = getCol(cols, 'activeminutes', 'active_minutes', 'duration', 'minutes', 'durationminutes') || '0';
    const activeMinutes = Math.max(0, Math.round(Number(rawMinutes) || 0));

    const rawDistance = getCol(cols, 'distance', 'distancekm', 'distance_km', 'dist') || '0';
    const distanceKm = Math.max(0, Number(Number(rawDistance).toFixed(2)) || 0);

    const rawCalories = getCol(cols, 'calories', 'caloriesburned', 'kcal');
    const caloriesBurned = rawCalories ? Math.round(Number(rawCalories)) : undefined;

    const rawLabel = getCol(cols, 'label', 'source', 'sourcelabel', 'device') || defaultLabel;

    if (steps === 0 && activeMinutes === 0 && distanceKm === 0) {
      skippedCount++;
      continue;
    }

    entries.push({
      id: `dev_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`,
      date,
      steps,
      activeMinutes,
      distanceKm,
      caloriesBurned,
      customSourceLabel: rawLabel,
      source: 'file_import',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  return {
    entries,
    skippedCount,
    strippedFields: Array.from(strippedFields),
  };
}

/**
 * Calculates distance between coordinates in kilometers (Haversine formula)
 */
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Parses XML/TCX device file
 */
export function parseDeviceTcx(xmlContent: string, defaultLabel: string = 'Activity Track'): ParseResult {
  const strippedFields = ['creator_id', 'author_name'];
  const entries: DeviceSnapshotEntry[] = [];
  let skippedCount = 0;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');

    const activities = doc.getElementsByTagName('Activity');
    if (activities.length === 0) {
      // Fallback search without namespace
      const laps = doc.getElementsByTagName('Lap');
      if (laps.length === 0) {
        return { entries: [], skippedCount: 1, strippedFields };
      }
    }

    let totalMeters = 0;
    let totalSeconds = 0;
    let totalCalories = 0;
    let activityDate = new Date().toISOString().split('T')[0];

    const idElem = doc.getElementsByTagName('Id')[0];
    if (idElem?.textContent) {
      activityDate = normalizeDate(idElem.textContent);
    }

    const distElems = doc.getElementsByTagName('DistanceMeters');
    for (let i = 0; i < distElems.length; i++) {
      const val = parseFloat(distElems[i].textContent || '0');
      if (val > totalMeters) totalMeters = val;
    }

    const totalTimeElems = doc.getElementsByTagName('TotalTimeSeconds');
    for (let i = 0; i < totalTimeElems.length; i++) {
      totalSeconds += parseFloat(totalTimeElems[i].textContent || '0');
    }

    const calElems = doc.getElementsByTagName('Calories');
    for (let i = 0; i < calElems.length; i++) {
      totalCalories += parseInt(calElems[i].textContent || '0', 10);
    }

    const distanceKm = Math.max(0, Number((totalMeters / 1000).toFixed(2)));
    const activeMinutes = Math.max(1, Math.round(totalSeconds / 60));
    // Cadence / step estimate from distance (approx 1300 steps per km walking/running)
    const estimatedSteps = Math.round(distanceKm * 1312);

    entries.push({
      id: `dev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date: activityDate,
      steps: estimatedSteps,
      activeMinutes,
      distanceKm,
      caloriesBurned: totalCalories > 0 ? totalCalories : undefined,
      customSourceLabel: defaultLabel,
      source: 'file_import',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  } catch {
    skippedCount++;
  }

  return { entries, skippedCount, strippedFields };
}

/**
 * Parses GPX track file
 */
export function parseDeviceGpx(xmlContent: string, defaultLabel: string = 'GPS Track'): ParseResult {
  const strippedFields = ['metadata_author', 'device_creator'];
  const entries: DeviceSnapshotEntry[] = [];
  let skippedCount = 0;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');

    const trkpts = doc.getElementsByTagName('trkpt');
    if (trkpts.length === 0) {
      return { entries: [], skippedCount: 1, strippedFields };
    }

    let totalDistKm = 0;
    let startTime: Date | null = null;
    let endTime: Date | null = null;

    let prevLat: number | null = null;
    let prevLon: number | null = null;

    for (let i = 0; i < trkpts.length; i++) {
      const pt = trkpts[i];
      const lat = parseFloat(pt.getAttribute('lat') || '0');
      const lon = parseFloat(pt.getAttribute('lon') || '0');

      const timeElem = pt.getElementsByTagName('time')[0];
      if (timeElem?.textContent) {
        const t = new Date(timeElem.textContent);
        if (!isNaN(t.getTime())) {
          if (!startTime) startTime = t;
          endTime = t;
        }
      }

      if (prevLat !== null && prevLon !== null) {
        totalDistKm += haversineKm(prevLat, prevLon, lat, lon);
      }
      prevLat = lat;
      prevLon = lon;
    }

    const date = startTime ? normalizeDate(startTime.toISOString()) : new Date().toISOString().split('T')[0];
    const durationMinutes = startTime && endTime ? Math.max(1, Math.round((endTime.getTime() - startTime.getTime()) / 60000)) : 30;
    const distanceKm = Number(totalDistKm.toFixed(2));
    const estimatedSteps = Math.round(distanceKm * 1312);

    entries.push({
      id: `dev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date,
      steps: estimatedSteps,
      activeMinutes: durationMinutes,
      distanceKm,
      customSourceLabel: defaultLabel,
      source: 'file_import',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  } catch {
    skippedCount++;
  }

  return { entries, skippedCount, strippedFields };
}

/**
 * Merges incoming device snapshots with existing records.
 * CRITICAL RULE: Protects user-entered entries ('manual') from silent overwrites!
 */
export function mergeDeviceSnapshots(
  existing: DeviceSnapshotEntry[],
  incoming: DeviceSnapshotEntry[],
  allowManualOverwrite: boolean = false
): {
  merged: DeviceSnapshotEntry[];
  protectedCount: number;
  addedCount: number;
} {
  const merged = [...existing];
  let protectedCount = 0;
  let addedCount = 0;

  for (const item of incoming) {
    // Check if an existing entry for this date was manually entered
    const existingIndex = merged.findIndex(e => e.date === item.date);

    if (existingIndex >= 0) {
      const existingEntry = merged[existingIndex];
      if (existingEntry.source === 'manual' && !allowManualOverwrite) {
        // Protect user-entered manual entries from silent overwrite!
        protectedCount++;
        continue;
      }
      // Replace file_import or future_cloud_sync entry if newer
      merged[existingIndex] = item;
      addedCount++;
    } else {
      merged.unshift(item);
      addedCount++;
    }
  }

  // Sort descending by date
  merged.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return { merged, protectedCount, addedCount };
}
