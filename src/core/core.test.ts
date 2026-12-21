import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from './governance';
import { createProvenance, describeProvenance, MODEL_CONFIDENCE_CAP } from './provenance';
import * as wellness from '../apps/wellness/utils/governance';
import * as scripturesGov from '../apps/scriptures/utils/governanceCheck';
import * as scripturesDiag from '../apps/scriptures/utils/diagnostics';

test('core governance locks hold', () => {
  assert.equal(core.verifyCoreGovernance(), true);
});

test('all three apps share the exact same governance constants', () => {
  for (const mod of [wellness, scripturesGov, scripturesDiag] as any[]) {
    assert.equal(mod.NON_COMMERCIAL_USD, core.NON_COMMERCIAL_USD);
    assert.equal(mod.INTERNAL_CLOSURE_TOL, core.INTERNAL_CLOSURE_TOL);
    assert.equal(mod.LOOP_INVARIANT_MIN, core.LOOP_INVARIANT_MIN);
  }
  assert.equal(wellness.W_PHYS, core.W_PHYS);
  assert.equal(scripturesGov.LAYER_A_W_PHYS, core.W_PHYS);
  assert.equal(wellness.DELTA_T_MIN, core.DELTA_T_MIN);
});

test('generative model output is never verified and is confidence-capped', () => {
  const p = createProvenance('scriptures', 'generative_model', 'Gemini study answer', { confidence: 0.99, model: 'gemini-2.5-flash' });
  assert.equal(p.verified, false);
  assert.equal(p.confidence, MODEL_CONFIDENCE_CAP);
  assert.match(describeProvenance(p), /^Unverified/);
});

test('deterministic and rule-routed answers are verified', () => {
  assert.equal(createProvenance('veritas', 'deterministic_engine', 'UC1 engine').verified, true);
  assert.equal(createProvenance('scriptures', 'rule_routing', 'WWJD routed').confidence, 1);
});
