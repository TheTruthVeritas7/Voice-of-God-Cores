/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runScriptureSelfVerification,
  getCurrentDailyStudySlot,
  NON_COMMERCIAL_USD,
  INTERNAL_CLOSURE_TOL,
  LOOP_INVARIANT_MIN,
  DELTA_T
} from './governanceCheck';
import { TRADITION_CATEGORIES } from '../data/traditionsData';

test('runScriptureSelfVerification passes with non_commercial_usd = 0', () => {
  const defaultTradition = TRADITION_CATEGORIES[1].denominations[0];
  const result = runScriptureSelfVerification('ucug', defaultTradition, false);
  assert.equal(result.passed, true);
  assert.equal(result.non_commercial_usd, 0);
  assert.equal(result.preset_free_initial, true);
  assert.equal(result.internal_closure_tol <= 1.0e-6, true);
  assert.equal(result.loop_invariant_min >= 0.999, true);
  assert.equal(result.Delta_t >= 0, true);
  assert.equal(result.delta_t_min >= 1.0e-3, true);
  assert.equal(result.seed_slots_capped_verified, true);
  assert.equal(result.zero_0_00_verified, true);
  assert.equal(result.layer_separation_verified, true);
  assert.equal(result.wwjd_routed_to_sermons, true);
  assert.match(result.logMessage, /\[SCRIPTURE SELF-VERIFY & ALIGN PASS\]/);
});

test('runScriptureSelfVerification correctly validates scholar_only mode', () => {
  const christianityCategory = TRADITION_CATEGORIES.find((c) => c.id === 'christianity');
  const scholarTradition = christianityCategory?.denominations.find(
    (d) => d.id === 'contemporary_study_bibles'
  );
  assert.ok(scholarTradition);
  assert.equal(scholarTradition.no_free_publication_available, true);

  const result = runScriptureSelfVerification('world_religion', scholarTradition, true);
  assert.equal(result.passed, true);
  assert.equal(result.scholar_only_resolved, true);
});

test('getCurrentDailyStudySlot correctly identifies morning, midday, pre-bed slots', () => {
  const morningDate = new Date(2026, 11, 14, 7, 30);
  assert.equal(getCurrentDailyStudySlot(morningDate), 'morning');

  const middayDate = new Date(2026, 11, 14, 12, 45);
  assert.equal(getCurrentDailyStudySlot(middayDate), 'midday');

  const dinnerFamilyWindowDate = new Date(2026, 11, 14, 19, 0);
  // Dinner is kept open for family/community; late evening transitions to pre-bed
  const preBedLateDate = new Date(2026, 11, 14, 21, 45);
  assert.equal(getCurrentDailyStudySlot(preBedLateDate), 'pre_bed');
});
