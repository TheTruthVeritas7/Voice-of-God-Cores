import test from 'node:test';
import assert from 'node:assert/strict';

import {
  NON_COMMERCIAL_USD,
  PRESET_FREE_TEMPLATE_ID,
  PRESET_FREE_DATE,
  W_PHYS,
  INTERNAL_CLOSURE_TOL,
  LOOP_INVARIANT_MIN,
  DELTA_T_MIN,
  validateForwardContinuity,
  validateDeltaT,
  validateLoopInvariant,
  validateInternalClosure,
  sanitizeSlotLabel,
  PROFILE_SLOTS,
} from './governance';

import {
  calculateWHtR,
  calculateCompendiumEnergy,
  COMPENDIUM_ACTIVITIES,
  getNHANESWaistPercentile,
} from './fitnessMetrics';

import {
  calculateHydrationSummary,
  calculateSeasoningSodium,
  createDefaultExclusionList,
  checkIngredientConflict,
  createEmptySeasoningRatio,
} from './nutrition';

import { CORE_ITERATION_1_BASELINE } from '../data/baselineCoreIteration1';
import { COOKBOOK_RECIPES } from '../data/cookbookData';
import { NATURAL_CARE_GUIDE } from '../data/naturalCareData';
import { PRIESTHOOD_SERMONS } from '../data/wellnessSermonsData';

test('Governance & Locks: Non-Commercial and Template Presets', () => {
  assert.equal(NON_COMMERCIAL_USD, 0, 'Strict non-commercial operation must equal 0');
  assert.equal(PRESET_FREE_TEMPLATE_ID, '00000000', 'Shared template ID must be 00000000');
  assert.equal(PRESET_FREE_DATE, '00/00/0000', 'Shared template date must be 00/00/0000');
  assert.equal(W_PHYS, 0.0, 'Canonical scripture non-conflation constant W_phys must be 0.0');
});

test('Governance & Locks: Runtime Mathematical Bounds', () => {
  assert.ok(INTERNAL_CLOSURE_TOL <= 1.0e-6, 'internal_closure_tol must be <= 1.0e-6');
  assert.ok(LOOP_INVARIANT_MIN >= 0.999, 'loop_invariant_min must be >= 0.999');
  assert.ok(DELTA_T_MIN >= 1.0e-3, 'delta_t_min must be >= 1.0e-3');

  assert.equal(validateForwardContinuity(0), true);
  assert.equal(validateForwardContinuity(0.05), true);
  assert.equal(validateForwardContinuity(-0.001), false, 'Backward continuity must be rejected');

  assert.equal(validateDeltaT(0.001), true);
  assert.equal(validateDeltaT(0.0005), false);

  assert.equal(validateLoopInvariant(0.9995), true);
  assert.equal(validateLoopInvariant(0.998), false);

  assert.equal(validateInternalClosure(0.0000005), true);
  assert.equal(validateInternalClosure(0.000002), false);
});

test('Governance & Privacy: Profile Slot Isolation (Up to 3 Slots)', () => {
  assert.equal(PROFILE_SLOTS.length, 3);
  assert.equal(sanitizeSlotLabel('slot_1'), 'Profile Slot 1');
  assert.equal(sanitizeSlotLabel('slot_2'), 'Profile Slot 2');
  assert.equal(sanitizeSlotLabel('slot_3'), 'Profile Slot 3');
});

test('Physical Fitness Core: Waist-to-Height Ratio (WHtR) Calculations', () => {
  // Height 180cm, Waist 85cm -> ratio = 85/180 = 0.472 (< 0.50 Healthy Stewardship)
  const healthyAnalysis = calculateWHtR(85, 180);
  assert.equal(healthyAnalysis.ratio, 0.472);
  assert.equal(healthyAnalysis.category, 'Healthy Stewardship');
  assert.equal(healthyAnalysis.healthy, true);

  // Height 170cm, Waist 95cm -> ratio = 95/170 = 0.559 (Increased Risk)
  const riskAnalysis = calculateWHtR(95, 170);
  assert.equal(riskAnalysis.ratio, 0.559);
  assert.equal(riskAnalysis.category, 'Increased Risk');
  assert.equal(riskAnalysis.healthy, false);
  assert.ok(riskAnalysis.differenceToHealthyCm > 0);
});

test('Physical Fitness Core: 2024 Adult Compendium METs Calculations', () => {
  // Bicycling moderate effort (MET = 6.8), weight 75kg, 30 minutes (0.5 hr)
  // kcal = 6.8 * 75 * 0.5 = 255 kcal
  const energy = calculateCompendiumEnergy(6.8, 75, 30);
  assert.equal(energy, 255);

  assert.ok(COMPENDIUM_ACTIVITIES.length >= 10);
  const briskWalk = COMPENDIUM_ACTIVITIES.find(a => a.id === 'walk_brisk');
  assert.ok(briskWalk);
  assert.equal(briskWalk.met, 4.3);
});

test('Physical Fitness Core: NHANES BMX_L Reference Benchmarks', () => {
  const p1 = getNHANESWaistPercentile(80);
  assert.equal(p1.percentile, 18);

  const p2 = getNHANESWaistPercentile(90);
  assert.equal(p2.percentile, 38);
});

test('Waking-Day Hydration: Dual-Source Tap Water vs Alkaline Mineral Water Distinction', () => {
  const hydro = calculateHydrationSummary(32, 32);
  assert.equal(hydro.totalOz, 64);
  assert.equal(hydro.tapPercent, 50);
  assert.equal(hydro.alkalinePercent, 50);
  assert.equal(hydro.status, 'Adequate');

  const optimalHydro = calculateHydrationSummary(48, 64);
  assert.equal(optimalHydro.totalOz, 112);
  assert.equal(optimalHydro.status, 'Optimal Stewardship');
});

test('Nutrition: Custom Low-Sodium Seasoning Ratio Calculator (e.g. 3:1:1:1)', () => {
  const blend = createEmptySeasoningRatio();
  assert.equal(blend.ratioString, '3:1:1:1');
  const result = calculateSeasoningSodium(blend);
  assert.equal(result.totalParts, 6); // 3 + 1 + 1 + 1 = 6
  // (3*0 + 1*368 + 1*1 + 1*2) / 6 = 371 / 6 = ~62 mg per gram
  assert.ok(result.averageSodiumPerGram < 100);
  assert.ok(result.reductionPercentage > 80, 'Custom blend achieves >80% sodium reduction');
});

test('Allergy & Dietary Exclusion Engine: Default Empty List and Dynamic Filtering', () => {
  // Preset-free: default must be strictly empty
  const defaultExclusions = createDefaultExclusionList();
  assert.deepEqual(defaultExclusions, []);

  const sampleIngredients = ['Cannellini beans', 'Fresh rosemary', 'Extra virgin olive oil', 'Garlic cloves'];

  // Empty exclusions produces no conflict
  const checkEmpty = checkIngredientConflict(sampleIngredients, defaultExclusions);
  assert.equal(checkEmpty.hasConflict, false);
  assert.equal(checkEmpty.conflictingIngredients.length, 0);

  // Dynamic user-added exclusion e.g. ['garlic']
  const userExclusions = ['garlic'];
  const checkConflict = checkIngredientConflict(sampleIngredients, userExclusions);
  assert.equal(checkConflict.hasConflict, true);
  assert.deepEqual(checkConflict.conflictingIngredients, ['Garlic cloves']);
});

test('Verified Clean Schemas: Core Iteration 1 Baseline & 69.6 KB DB', () => {
  assert.equal(CORE_ITERATION_1_BASELINE.documentId, 'core_iteration_1');
  assert.equal(CORE_ITERATION_1_BASELINE.schemaVersion, '2026.12.18-core_iteration_1');
  assert.equal(CORE_ITERATION_1_BASELINE.dbSchemaVersion, 'wellbeing_stewardship.db-v69.6k-dec14');
  assert.equal(CORE_ITERATION_1_BASELINE.stewardshipPrinciples.nonCommercialUsd, 0);
  assert.equal(CORE_ITERATION_1_BASELINE.stewardshipPrinciples.wPhys, 0.0);
});

test('Cookbook: Multi-Cuisine, 7 Core Ingredients, 3-Day Shelf Life, Freezer Friendly', () => {
  assert.ok(COOKBOOK_RECIPES.length >= 6);
  for (const recipe of COOKBOOK_RECIPES) {
    assert.equal(recipe.refrigeratorShelfLifeDays, 3);
    assert.equal(recipe.freezerFriendly, true);
    assert.ok(recipe.coreIngredients.length <= 7, `${recipe.name} has <= 7 core ingredients`);
    assert.ok(['Italian', 'Asian', 'Mexican'].includes(recipe.cuisine));
  }
});

import {
  cmToInches,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  ozToMl,
  mlToOz,
  formatHeight,
  formatWeight,
  formatFluid,
} from './unitConversions';

import {
  DEFAULT_PRAYERS,
  generateProcess3LoveLetters,
  scriptureToTrackDuration,
} from './dailyPrayersAndLoveLetters';
import { parseDeviceJson, parseDeviceCsv, mergeDeviceSnapshots, DeviceSnapshotEntry } from './deviceImport';

test('Natural Care & WWJD Priesthood Sermons Hooks', () => {
  assert.ok(NATURAL_CARE_GUIDE.length >= 3);
  assert.ok(PRIESTHOOD_SERMONS.length >= 5);
  for (const sermon of PRIESTHOOD_SERMONS) {
    assert.ok(sermon.wwjdPrompt.includes('What Would Jesus Do'));
    assert.ok(sermon.canonicalScripture.length > 0);
  }
});

test('Unit Conversion Toggle: Imperial ↔ Metric Bi-directional Accuracy', () => {
  // Height: 178 cm -> 70.1 in; 70 in -> 178 cm
  assert.equal(cmToInches(178), 70.1);
  assert.equal(inchesToCm(70), 178);
  assert.equal(formatHeight(178, 'metric'), '178 cm');
  assert.ok(formatHeight(178, 'imperial').includes('70.1 in'));

  // Weight: 75 kg -> 165.3 lbs; 165 lbs -> 75 kg
  assert.equal(kgToLbs(75), 165.3);
  assert.equal(lbsToKg(165), 75);
  assert.equal(formatWeight(75, 'metric'), '75 kg');
  assert.equal(formatWeight(75, 'imperial'), '165.3 lbs');

  // Hydration: 32 oz -> 946 mL; 946 mL -> 32.0 oz
  assert.equal(ozToMl(32), 946);
  assert.equal(mlToOz(946), 32);
  assert.equal(formatFluid(32, 'imperial'), '32 oz');
  assert.equal(formatFluid(32, 'metric'), '946 mL');
});

test('Daily Prayer & Process 3 Love Letters with God: Whole-Day Set & Scripture Duration', () => {
  // 3-Slot rhythm
  assert.ok(DEFAULT_PRAYERS.morning);
  assert.ok(DEFAULT_PRAYERS.midday);
  assert.ok(DEFAULT_PRAYERS.prebed);

  // Ending Chapter:Verse -> MM:SS track-length matching
  assert.equal(scriptureToTrackDuration('John 3:16'), '03:16');
  assert.equal(scriptureToTrackDuration('Proverbs 4:23'), '04:23');
  assert.equal(scriptureToTrackDuration('Romans 8:28'), '06:28'); // (8%5)+3 = 6 -> 06:28
  assert.match(scriptureToTrackDuration('Psalm 143:8'), /^\d{2}:\d{2}$/);

  // Process 3 Love Letters generator
  const set = generateProcess3LoveLetters(DEFAULT_PRAYERS, 'Veritas Steward');
  assert.equal(set.tracks.length, 3);
  assert.equal(set.tracks[0].role, 'Anchor');
  assert.equal(set.tracks[1].role, 'Bridge');
  assert.equal(set.tracks[2].role, 'Seal');

  // Strictly NO timestamp labels in the tracks
  for (const track of set.tracks) {
    assert.match(track.trackDurationMmSs, /^\d{2}:\d{2}$/);
    assert.equal(/am|pm|\b(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]\s*(am|pm)/i.test(track.title), false);
    assert.equal(/am|pm/i.test(track.role), false);
  }
});

test('Base Device Activity Import: JSON/CSV parsing, field stripping & overwrite protection', () => {
  // Test JSON import with forbidden keys
  const dirtyJson = JSON.stringify([
    {
      date: '2026-12-20',
      steps: 8520,
      activeMinutes: 45,
      distanceKm: 6.2,
      caloriesBurned: 420,
      bmi: 24.5, // FORBIDDEN: must be stripped!
      skinfold_mm: 12, // FORBIDDEN: must be stripped!
      uuid: 'user_internal_999', // FORBIDDEN: must be stripped!
      full_name: 'John Doe', // FORBIDDEN: must be stripped!
      customSourceLabel: 'Trail Run',
    },
  ]);

  const jsonResult = parseDeviceJson(dirtyJson, 'Test Device');
  assert.equal(jsonResult.entries.length, 1);
  assert.equal(jsonResult.entries[0].steps, 8520);
  assert.equal(jsonResult.entries[0].activeMinutes, 45);
  assert.equal(jsonResult.entries[0].distanceKm, 6.2);
  assert.equal(jsonResult.entries[0].source, 'file_import');
  assert.ok(jsonResult.strippedFields.includes('bmi'));
  assert.ok(jsonResult.strippedFields.includes('skinfold_mm'));
  assert.ok(jsonResult.strippedFields.includes('uuid'));
  assert.ok(jsonResult.strippedFields.includes('full_name'));
  assert.equal((jsonResult.entries[0] as any).bmi, undefined);
  assert.equal((jsonResult.entries[0] as any).skinfold_mm, undefined);

  // Test CSV import
  const dirtyCsv = `date,steps,active_minutes,distance_km,calories,bmi,user_id,device
2026-12-19,10240,60,7.5,510,23.1,id_123,Outdoor Walk`;
  const csvResult = parseDeviceCsv(dirtyCsv, 'CSV Device');
  assert.equal(csvResult.entries.length, 1);
  assert.equal(csvResult.entries[0].steps, 10240);
  assert.ok(csvResult.strippedFields.includes('bmi'));
  assert.ok(csvResult.strippedFields.includes('user_id'));

  // Test Overwrite Protection for user-entered manual entries
  const existingManual: DeviceSnapshotEntry = {
    id: 'manual_1',
    date: '2026-12-20',
    steps: 9000,
    activeMinutes: 50,
    distanceKm: 6.5,
    customSourceLabel: 'Manual Pedometer',
    source: 'manual', // User-entered!
    timestamp: '10:00 AM',
  };

  const incomingImport: DeviceSnapshotEntry = {
    id: 'import_1',
    date: '2026-12-20', // Same date!
    steps: 3000,
    activeMinutes: 15,
    distanceKm: 2.0,
    customSourceLabel: 'File Sync',
    source: 'file_import',
    timestamp: '11:00 AM',
  };

  // When allowManualOverwrite is false, existing manual entry must NOT be overwritten!
  const mergeResult = mergeDeviceSnapshots([existingManual], [incomingImport], false);
  assert.equal(mergeResult.protectedCount, 1);
  assert.equal(mergeResult.merged[0].steps, 9000); // Protected!
  assert.equal(mergeResult.merged[0].source, 'manual');
});

import {
  createPresetFreeAnchorProfile,
  getSlotAnchorDetails,
  mergeLocalAndRemoteAnchor,
  normalizeSubSlots,
} from './anchorSchema';
import { parseCookbookJson, SAMPLE_COOKBOOK_JSON } from './cookbookJsonLoader';

test('Shared Anchor Schema: Exact users/{uid} subSlots (2 secondary, 3 total) & non-destructive merge', () => {
  const empty = createPresetFreeAnchorProfile('uid_test');
  assert.equal(empty.fullName, '00000000');
  assert.equal(empty.dob, '00/00/0000');
  assert.equal(empty.subSlots.length, 2);
  assert.equal(empty.unitSystem, 'imperial');
  assert.deepEqual(empty.allergies, []);

  // Even if caller supplies 4 items, clamp strictly to 2 secondary subSlots (3 total slots)
  const clamped = normalizeSubSlots([
    { name: 'Second', date: '01/02/1990' },
    { name: 'Third', date: '03/04/1995' },
    { name: 'FourthBlocked', date: '05/06/2000' },
  ]);
  assert.equal(clamped.length, 2);
  assert.equal(clamped[0].name, 'Second');
  assert.equal(clamped[1].name, 'Third');

  // Non-destructive merge: local configured values win over preset-free remote
  const local = {
    ...createPresetFreeAnchorProfile('uid_1'),
    fullName: 'Primary Member',
    dob: '04/12/1988',
    subSlots: [
      { name: 'Family Slot', date: '07/20/1992' },
      { name: '00000000', date: '00/00/0000' },
    ] as [{ name: string; date: string }, { name: string; date: string }],
    allergies: ['peanuts'],
    unitSystem: 'metric' as const,
  };
  const remote = {
    ...createPresetFreeAnchorProfile('uid_1'),
    allergies: ['dairy'],
  };

  const { merged, shouldPushToRemote } = mergeLocalAndRemoteAnchor(local, remote, 'uid_1');
  assert.equal(shouldPushToRemote, true);
  assert.equal(merged.fullName, 'Primary Member');
  assert.equal(merged.dob, '04/12/1988');
  assert.equal(merged.subSlots[0].name, 'Family Slot');
  assert.equal(merged.subSlots[1].name, '00000000');
  assert.ok(merged.allergies.includes('peanuts'));
  assert.ok(merged.allergies.includes('dairy'));

  assert.equal(getSlotAnchorDetails(merged, 'slot_1').displayName, 'Primary Member');
  assert.equal(getSlotAnchorDetails(merged, 'slot_2').displayName, 'Family Slot');
  assert.equal(getSlotAnchorDetails(merged, 'slot_3').displayName, 'Slot 3');
});

test('Cookbook JSON Loader: Validates Italian/Asian/Mexican, 7-ingredient cap, 3-day fridge', () => {
  const sampleResult = parseCookbookJson(SAMPLE_COOKBOOK_JSON);
  assert.equal(sampleResult.recipes.length, 1);
  assert.equal(sampleResult.recipes[0].cuisine, 'Italian');
  assert.equal(sampleResult.recipes[0].refrigeratorShelfLifeDays, 3);
  assert.equal(sampleResult.recipes[0].freezerFriendly, true);
  assert.ok(sampleResult.recipes[0].coreIngredients.length <= 7);

  // Over-7 ingredients trimmed cleanly; invalid cuisine skipped
  const mixed = JSON.stringify([
    {
      name: 'Excess Ingredients Bowl',
      cuisine: 'Asian',
      coreIngredients: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'],
      freezerFriendly: false,
    },
    {
      name: 'Invalid Cuisine Dish',
      cuisine: 'French',
      coreIngredients: ['butter'],
    },
  ]);
  const res = parseCookbookJson(mixed);
  assert.equal(res.recipes.length, 1);
  assert.equal(res.recipes[0].coreIngredients.length, 7);
  assert.equal(res.recipes[0].freezerFriendly, false);
  assert.equal(res.skippedCount, 1);
});


