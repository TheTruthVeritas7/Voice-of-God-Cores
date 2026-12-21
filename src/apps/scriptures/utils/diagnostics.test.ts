/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runSubApp1DiagnosticCheck, NON_COMMERCIAL_USD, INTERNAL_CLOSURE_TOL, LOOP_INVARIANT_MIN, DELTA_T } from './diagnostics';
import { DEFAULT_USER_PROFILE } from '../data/traditionsData';

test('runSubApp1DiagnosticCheck passes all 5 core acceptance criteria', () => {
  const result = runSubApp1DiagnosticCheck(DEFAULT_USER_PROFILE);

  assert.equal(result.passed, true);
  assert.equal(result.non_commercial_usd, 0);
  assert.equal(NON_COMMERCIAL_USD, 0);
  assert.ok(INTERNAL_CLOSURE_TOL <= 1.0e-6);
  assert.ok(LOOP_INVARIANT_MIN >= 0.999);
  assert.ok(DELTA_T >= 0);
  assert.equal(result.zero_0_00_verified, true);
  assert.equal(result.zero_internal_ids_verified, true);
  assert.ok(result.logMessage.includes('[SUBAPP 1 CHECK PASS]'));
});

test('runSubApp1DiagnosticCheck verifies scholar_only fallback cleanly', () => {
  const scholarProfile = {
    ...DEFAULT_USER_PROFILE,
    tier: 'world_religion' as const,
    selectedTraditionId: 'contemporary_study_bibles'
  };
  const result = runSubApp1DiagnosticCheck(scholarProfile);
  assert.equal(result.passed, true);
  assert.equal(result.scholar_only_resolved, true);
});

test('runSubApp1DiagnosticCheck verifies Atheist tier open exploration', () => {
  const atheistProfile = {
    ...DEFAULT_USER_PROFILE,
    tier: 'atheist' as const,
    selectedTraditionId: 'atheist_comparative'
  };
  const result = runSubApp1DiagnosticCheck(atheistProfile);
  assert.equal(result.passed, true);
  assert.equal(result.active_tier, 'atheist');
});
