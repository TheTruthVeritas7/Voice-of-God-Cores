/**
 * Physical Fitness Spectrum Baseline Schema & Seed
 * Verified Clean Document: Dec 18, 2026 core_iteration_1 version
 * Matches Firestore baseline document: live_with_god_physical_baseline/core_iteration_1
 * Integrates 69.6 KB wellbeing_stewardship.db schema
 *
 * NOTE: Strictly pure WHtR and anthropometric measurements.
 */

export interface CoreIteration1Baseline {
  documentId: 'core_iteration_1';
  schemaVersion: '2026.12.18-core_iteration_1';
  metadataSource: 'Physical Fitness/Non-food Allergy METADATA';
  fileSpecification: '1 KB Clean Core Schema';
  dbSchemaVersion: 'wellbeing_stewardship.db-v69.6k-dec14';
  timestamp: '2026-12-18T00:00:00Z';
  baselineRanges: {
    heightCmRange: [150, 205];
    waistToHeightRatioBands: {
      healthyCeiling: 0.50;
      attentionBoundary: 0.60;
    };
    nhanesBmxLReferenceYear: '2021-2023';
    ansurIiStandardEdition: '2012-2024';
    compendiumActivitiesCount: 1114;
    compendiumHeadingsCount: 22;
  };
  stewardshipPrinciples: {
    nonCommercialUsd: 0;
    canonicalScriptureNonConflation: true;
    wPhys: 0.0;
  };
  defaultBaselineValues: {
    heightCm: 178;
    weightKg: 75;
    waistCm: 84;
    chestInches: 40;
    sleeveInches: 34;
    inseamInches: 32;
    neckInches: 15.5;
    waistInches: 33;
  };
}

export const CORE_ITERATION_1_BASELINE: CoreIteration1Baseline = {
  documentId: 'core_iteration_1',
  schemaVersion: '2026.12.18-core_iteration_1',
  metadataSource: 'Physical Fitness/Non-food Allergy METADATA',
  fileSpecification: '1 KB Clean Core Schema',
  dbSchemaVersion: 'wellbeing_stewardship.db-v69.6k-dec14',
  timestamp: '2026-12-18T00:00:00Z',
  baselineRanges: {
    heightCmRange: [150, 205],
    waistToHeightRatioBands: {
      healthyCeiling: 0.50,
      attentionBoundary: 0.60,
    },
    nhanesBmxLReferenceYear: '2021-2023',
    ansurIiStandardEdition: '2012-2024',
    compendiumActivitiesCount: 1114,
    compendiumHeadingsCount: 22,
  },
  stewardshipPrinciples: {
    nonCommercialUsd: 0,
    canonicalScriptureNonConflation: true,
    wPhys: 0.0,
  },
  defaultBaselineValues: {
    heightCm: 178,
    weightKg: 75,
    waistCm: 84,
    chestInches: 40,
    sleeveInches: 34,
    inseamInches: 32,
    neckInches: 15.5,
    waistInches: 33,
  },
};
