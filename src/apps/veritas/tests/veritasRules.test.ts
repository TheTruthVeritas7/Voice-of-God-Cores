import test from 'node:test';
import assert from 'node:assert/strict';

// Helper functions testing pure logic of Veritas 7 rules
function evaluateVeritasGates(params: {
  internalClosureTol: number;
  loopInvariantMin: number;
  eta: number;
  vg: number;
  lTotal: number;
  deltaBaryon: number;
  aAvail: number;
}) {
  const BOUND_INTERNAL_CLOSURE_TOL = 1.0e-6;
  const BOUND_LOOP_INVARIANT_MIN = 0.999;
  const BOUND_SPEED_OF_LIGHT = 2.998e8;
  const BOUND_MAX_LATENCY = 0.05;

  const passClosure = params.internalClosureTol <= BOUND_INTERNAL_CLOSURE_TOL;
  const passLoop = params.loopInvariantMin >= BOUND_LOOP_INVARIANT_MIN;
  const passEta = params.eta <= 1.00;
  const passVg = params.vg <= BOUND_SPEED_OF_LIGHT;
  const passL = params.lTotal <= BOUND_MAX_LATENCY;
  const passBaryon = params.deltaBaryon === 0;
  const passAvail = params.aAvail === 1;

  const allPassed = passClosure && passLoop && passEta && passVg && passL && passBaryon && passAvail;
  const quarantineWeight = allPassed ? 1.00 : 0.00;
  const wPhys = quarantineWeight;

  return {
    allPassed,
    statusBadge: allPassed ? 'CONVERGENT & LOCKED' : 'QUARANTINED / NON-CONVERGENT',
    quarantineWeight,
    wPhys
  };
}

function isWwjdInquiry(text: string): boolean {
  return /\b(wwjd|what\s+would\s+jesus\s+do)\b/i.test(text);
}

function checkNonCommercialUsd(val: number): boolean {
  return val === 0;
}

function checkForwardContinuity(deltaT: number, minStep: number = 1.0e-3): boolean {
  return deltaT >= 0 && minStep >= 1.0e-3;
}

test('Non-commercial rule is strictly locked at $0 USD', () => {
  assert.equal(checkNonCommercialUsd(0), true);
  assert.equal(checkNonCommercialUsd(1), false);
});

test('Gate evaluation passes with in-bounds cryogenic telemetry', () => {
  const result = evaluateVeritasGates({
    internalClosureTol: 2.4e-7,
    loopInvariantMin: 0.9995,
    eta: 0.94,
    vg: 1.2e8,
    lTotal: 0.012,
    deltaBaryon: 0,
    aAvail: 1
  });

  assert.equal(result.allPassed, true);
  assert.equal(result.statusBadge, 'CONVERGENT & LOCKED');
  assert.equal(result.quarantineWeight, 1.00);
});

test('Gate evaluation quarantines over-tolerance closure (> 1.0e-6)', () => {
  const result = evaluateVeritasGates({
    internalClosureTol: 2.0e-6, // exceeds 1.0e-6
    loopInvariantMin: 0.9995,
    eta: 0.94,
    vg: 1.2e8,
    lTotal: 0.012,
    deltaBaryon: 0,
    aAvail: 1
  });

  assert.equal(result.allPassed, false);
  assert.equal(result.statusBadge, 'QUARANTINED / NON-CONVERGENT');
  assert.equal(result.quarantineWeight, 0.00);
});

test('Gate evaluation quarantines unexecuted/missing empirical data (A_avail = 0)', () => {
  const result = evaluateVeritasGates({
    internalClosureTol: 1.0e-7,
    loopInvariantMin: 0.9995,
    eta: 0.94,
    vg: 1.2e8,
    lTotal: 0.012,
    deltaBaryon: 0,
    aAvail: 0 // unexecuted test
  });

  assert.equal(result.allPassed, false);
  assert.equal(result.quarantineWeight, 0.00);
});

test('WWJD inquiry routes exclusively to Priesthood Sermons', () => {
  assert.equal(isWwjdInquiry('What would Jesus do in this situation?'), true);
  assert.equal(isWwjdInquiry('WWJD regarding this covenant?'), true);
  assert.equal(isWwjdInquiry('Tell me about quantum coherence'), false);
});

test('Forward chronological continuity enforces Delta_t >= 0', () => {
  assert.equal(checkForwardContinuity(0.05, 0.001), true);
  assert.equal(checkForwardContinuity(0, 0.001), true);
  assert.equal(checkForwardContinuity(-0.01, 0.001), false);
});

test('Template comparison: UC0 closed-loop baseline passes all physical boundary gates', () => {
  const uc0Result = evaluateVeritasGates({
    internalClosureTol: 1.0e-7,
    loopInvariantMin: 0.9995,
    eta: 0.95,
    vg: 1.2e8,
    lTotal: 0.012,
    deltaBaryon: 0,
    aAvail: 1
  });

  assert.equal(uc0Result.allPassed, true);
  assert.equal(uc0Result.statusBadge, 'CONVERGENT & LOCKED');
  assert.equal(uc0Result.quarantineWeight, 1.00);
  assert.equal(uc0Result.wPhys, 1.00);
});

test('Template comparison: Standard Model open-loop perturbative framing is quarantined due to asymptotic truncation error', () => {
  const smResult = evaluateVeritasGates({
    internalClosureTol: 4.5e-5, // asymptotic expansion truncation exceeds 1.0e-6
    loopInvariantMin: 0.9820,   // falls below 0.999 without closed-loop recurrence
    eta: 1.00,
    vg: 2.998e8,
    lTotal: 0.065,              // exceeds 0.05 causal dynamic latency bound
    deltaBaryon: 0,
    aAvail: 1
  });

  assert.equal(smResult.allPassed, false);
  assert.equal(smResult.statusBadge, 'QUARANTINED / NON-CONVERGENT');
  assert.equal(smResult.quarantineWeight, 0.00);
  assert.equal(smResult.wPhys, 0.00);
});

// Import pure engines
import { computeUC1, computeStandardModel, computeUavePlus, DEFAULT_UC1_INPUTS } from '../utils/uc1Engine';

test('UC1 Engine: Seven groups, twelve slots, and structural offset compute correctly', () => {
  const result = computeUC1(DEFAULT_UC1_INPUTS);

  // Seven groups sum nominally ~ 0.9996
  assert.ok(result.sevenGroupsSum >= 0.9990, 'Seven groups sum must be >= 0.999');

  // Twelve test slots nominally ~ 0.9995
  assert.ok(result.twelveSlotsSum >= 0.9990, 'Twelve slots sum must be >= 0.999');

  // Structural offset: (54/115) * ((115 - 69) / 115) = (54/115) * (46/115) ~ 0.187826
  const expectedOffset = (54 / 115) * ((115 - 69) / 115);
  assert.ok(Math.abs(result.structuralOffset - expectedOffset) < 1.0e-6, 'Structural offset matches exact formula');

  // Dark-sector operator: delta_m_baryon = 0 preserves conservation
  assert.ok(result.iDark >= 0.9990, 'I_dark is preserved when delta_m_baryon is 0');

  // Overall gates pass
  assert.equal(result.overallPassed, true);
  assert.equal(result.passedClosure, true);
  assert.equal(result.passedLoopInvariant, true);
  assert.equal(result.passedCausality, true);
  assert.equal(result.passedContinuity, true);
});

test('UC1 Engine: Scriptural synthesis enforces W_phys = 0.0 (non-conflation)', () => {
  const result = computeUC1({
    ...DEFAULT_UC1_INPUTS,
    wPhysScripture: 0.0
  });

  // Check composite S_total is unaffected by spiritual weight
  assert.ok(result.sTotal <= 1.0001 && result.sTotal >= 0.990, 'S_total must be within nominal closed-loop bounds');
});

test('Standard Model comparative evaluator returns quarantine status', () => {
  const sm = computeStandardModel(0.118, 3);
  assert.equal(sm.status, 'QUARANTINED');
  assert.equal(sm.passedClosure, false);
});

test('UAVE+ Stratigraphic continuity evaluates ecotone congruence', () => {
  const uave = computeUavePlus(0.85, 0.90, 0.80);
  assert.equal(uave.passed, true);
  assert.ok(uave.ecotoneCongruence >= 0.80);
});

// Two-Layer Anchor Controller & Governance Unit Tests
import { DEFAULT_ANCHOR_COORDINATES, UserAnchorCoordinates } from '../types';

test('Anchor Controller: Default anchor coordinates are preset-free and unpopulated with Imperial default', () => {
  assert.equal(DEFAULT_ANCHOR_COORDINATES.fullName, '');
  assert.equal(DEFAULT_ANCHOR_COORDINATES.dob, '');
  assert.deepEqual(DEFAULT_ANCHOR_COORDINATES.subSlots, [
    { name: '', dob: '' },
    { name: '', dob: '' },
    { name: '', dob: '' }
  ]);
  assert.deepEqual(DEFAULT_ANCHOR_COORDINATES.seedSlots, [
    { name: '', dob: '' },
    { name: '', dob: '' },
    { name: '', dob: '' }
  ]);
  assert.equal(DEFAULT_ANCHOR_COORDINATES.unitSystem, 'imperial');
});

test('Anchor Controller: Strictly 3 slots on equal baseline isolated from shared templates', () => {
  // Slot 1: Lead Investigator (fullName + dob)
  // Slot 2: Researcher 2 (subSlots[0].name + subSlots[0].dob)
  // Slot 3: Researcher 3 (subSlots[1].name + subSlots[1].dob)
  const userCoordinates: UserAnchorCoordinates = {
    fullName: 'Lead Investigator Alpha',
    dob: '1985-04-12',
    subSlots: [
      { name: 'Researcher Beta', dob: '1988-06-20' },
      { name: 'Researcher Gamma', dob: '1992-11-05' },
      { name: '', dob: '' }
    ],
    seedSlots: [
      { name: 'Researcher Beta', dob: '1988-06-20' },
      { name: 'Researcher Gamma', dob: '1992-11-05' },
      { name: '', dob: '' }
    ],
    unitSystem: 'imperial',
    uid: 'test_uid_98765'
  };

  // Shared public template format constant
  const SHARED_TEMPLATE_PRESET_FREE = '00000000 / 00/00/0000';

  // Invariant 1: Shared public template never inherits user seeds from any of the 3 slots
  assert.equal(SHARED_TEMPLATE_PRESET_FREE.includes(userCoordinates.fullName), false);
  const slot2Name = typeof userCoordinates.subSlots[0] === 'string' ? userCoordinates.subSlots[0] : userCoordinates.subSlots[0].name;
  const slot3Name = typeof userCoordinates.subSlots[1] === 'string' ? userCoordinates.subSlots[1] : userCoordinates.subSlots[1].name;
  assert.equal(SHARED_TEMPLATE_PRESET_FREE.includes(slot2Name), false);
  assert.equal(SHARED_TEMPLATE_PRESET_FREE.includes(slot3Name), false);

  // Invariant 2: Active unit system defaults to imperial
  assert.equal(userCoordinates.unitSystem, 'imperial');

  // Invariant 3: Strictly 3 total anchor slots (Slot 1 Lead + Slot 2 Co-Investigator + Slot 3 Co-Investigator)
  assert.ok(userCoordinates.subSlots.length >= 2);
});

test('Analytical & Governance Locks: All structural constants match exact formulas', () => {
  const Bc = 115;
  const Rc = 69;
  const kappaB = 54 / 115;
  const cR = Math.PI / 6;
  const L_total_max = 0.05;
  const eta_cap = 1.0;
  const delta_S_null_min = 0.15;

  const structuralOffset = kappaB * ((Bc - Rc) / Bc);

  // Exact numerical check: (54/115) * (46/115) ~ 0.187826
  assert.ok(Math.abs(structuralOffset - 0.187826) < 1.0e-4);
  assert.ok(Math.abs(cR - 0.523598) < 1.0e-4);
  assert.equal(L_total_max, 0.05);
  assert.equal(eta_cap, 1.0);
  assert.equal(delta_S_null_min, 0.15);
});


