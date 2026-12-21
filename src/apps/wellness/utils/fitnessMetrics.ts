/**
 * Physical & Fitness Core Utilities
 * Incorporates 2024 Adult Compendium METs, ANSUR II anthropometrics,
 * NHANES BMX_L datasets, and Waist-to-Height Ratio (WHtR).
 *
 * NOTE: Strictly adheres to governance exclusion: Pure WHtR and anthropometrics.
 */

export interface SuitMeasurements {
  chestInches: number;
  sleeveInches: number;
  inseamInches: number;
  neckInches: number;
  waistInches: number;
}

export interface PhysicalMetrics {
  heightCm: number;
  weightKg: number;
  waistCm: number;
  suit: SuitMeasurements;
  lastUpdated: string;
}

export interface WHtRAnalysis {
  ratio: number;
  category: 'Below Range' | 'Healthy Stewardship' | 'Increased Risk' | 'High Attention Needed';
  healthy: boolean;
  idealWaistMaxCm: number;
  differenceToHealthyCm: number;
  explanation: string;
}

/**
 * Calculates Waist-to-Height Ratio (WHtR).
 * Evidence-based public health standard: Keeping waist circumference to less
 * than half of stature.
 */
export function calculateWHtR(waistCm: number, heightCm: number): WHtRAnalysis {
  if (heightCm <= 0 || waistCm <= 0) {
    return {
      ratio: 0,
      category: 'Healthy Stewardship',
      healthy: true,
      idealWaistMaxCm: 0,
      differenceToHealthyCm: 0,
      explanation: 'Please enter valid positive height and waist measurements.',
    };
  }

  const ratio = Number((waistCm / heightCm).toFixed(3));
  const idealWaistMaxCm = Number((heightCm * 0.499).toFixed(1));
  const differenceToHealthyCm = Number((waistCm - idealWaistMaxCm).toFixed(1));

  let category: WHtRAnalysis['category'];
  let healthy = false;
  let explanation = '';

  if (ratio < 0.40) {
    category = 'Below Range';
    healthy = true;
    explanation = 'Waist circumference is lean relative to height. Maintain adequate nourishment and strength.';
  } else if (ratio < 0.50) {
    category = 'Healthy Stewardship';
    healthy = true;
    explanation = 'Ideal stewardship balance: waist circumference is strictly less than half of height.';
  } else if (ratio < 0.60) {
    category = 'Increased Risk';
    healthy = false;
    explanation = 'Waist circumference is half or more of height. Consider adjusting waking-day activity and nutrition.';
  } else {
    category = 'High Attention Needed';
    healthy = false;
    explanation = 'Waist-to-height ratio indicates significant central adiposity. Actionable stewardship recommended.';
  }

  return {
    ratio,
    category,
    healthy,
    idealWaistMaxCm,
    differenceToHealthyCm: differenceToHealthyCm > 0 ? differenceToHealthyCm : 0,
    explanation,
  };
}

/**
 * 2024 Adult Compendium of Physical Activities (pacompendium.com)
 * Energy Expenditure (kcal) = MET × weight (kg) × duration (hours)
 */
export interface CompendiumActivity {
  id: string;
  category: string;
  description: string;
  met: number;
}

export const COMPENDIUM_ACTIVITIES: CompendiumActivity[] = [
  { id: 'walk_brisk', category: 'Walking', description: 'Walking briskly, 3.5 mph, level surface', met: 4.3 },
  { id: 'walk_stroll', category: 'Walking', description: 'Walking leisurely, 2.0 mph, firm surface', met: 2.8 },
  { id: 'walk_hills', category: 'Walking', description: 'Walking uphill, vigorous pace with incline', met: 6.0 },
  { id: 'cycling_mod', category: 'Conditioning', description: 'Bicycling, stationary or road, moderate effort 12-14 mph', met: 6.8 },
  { id: 'cycling_easy', category: 'Conditioning', description: 'Bicycling, light effort, 50-100 watts', met: 4.0 },
  { id: 'resistance_training', category: 'Conditioning', description: 'Resistance/weight training, free weights or machines', met: 5.0 },
  { id: 'calisthenics_vigorous', category: 'Conditioning', description: 'Calisthenics (pushups, pullups, squats), vigorous effort', met: 7.0 },
  { id: 'swimming_laps', category: 'Water Activities', description: 'Swimming laps, freestyle, moderate effort', met: 5.8 },
  { id: 'gardening_active', category: 'Home Activities', description: 'Active gardening, digging, raking, planting', met: 4.4 },
  { id: 'stretching_prayer', category: 'Spiritual & Mobility', description: 'Contemplative walking, gentle mobility, stretching', met: 2.5 },
  { id: 'wood_chopping', category: 'Manual Labor', description: 'Chopping wood, outdoor stewardship labor', met: 6.3 },
  { id: 'stair_climbing', category: 'Walking', description: 'Stair climbing, steady paced ascending', met: 8.0 },
];

/**
 * Calculates energy expenditure using 2024 Adult Compendium standard formula.
 */
export function calculateCompendiumEnergy(met: number, weightKg: number, durationMinutes: number): number {
  if (met <= 0 || weightKg <= 0 || durationMinutes <= 0) return 0;
  const hours = durationMinutes / 60;
  return Math.round(met * weightKg * hours);
}

/**
 * NHANES BMX_L (2021-2023) Waist Circumference Reference Percentiles (cm)
 */
export interface NHANESPercentile {
  percentile: number;
  waistCm: number;
  description: string;
}

export const NHANES_BMX_L_BENCHMARKS: NHANESPercentile[] = [
  { percentile: 10, waistCm: 76.5, description: '10th Percentile (Slender baseline)' },
  { percentile: 25, waistCm: 84.0, description: '25th Percentile' },
  { percentile: 50, waistCm: 94.2, description: '50th Percentile (Median Adult)' },
  { percentile: 75, waistCm: 104.8, description: '75th Percentile' },
  { percentile: 90, waistCm: 116.3, description: '90th Percentile' },
];

/**
 * ANSUR II Anthropometric Survey Reference Profiles
 */
export interface ANSURProfile {
  name: string;
  statureCm: number;
  chestCm: number;
  waistCm: number;
  sleeveCm: number;
  inseamCm: number;
}

export const ANSUR_II_PROFILES: ANSURProfile[] = [
  { name: 'Standard Medium Anthropometry', statureCm: 175.5, chestCm: 102.4, waistCm: 88.6, sleeveCm: 86.2, inseamCm: 82.5 },
  { name: 'Athletic Lean Anthropometry', statureCm: 182.0, chestCm: 106.0, waistCm: 84.0, sleeveCm: 90.0, inseamCm: 86.0 },
  { name: 'Compact Solid Anthropometry', statureCm: 168.0, chestCm: 98.0, waistCm: 82.0, sleeveCm: 81.5, inseamCm: 77.0 },
];

/**
 * Finds closest NHANES BMX_L percentile for a given waist circumference.
 */
export function getNHANESWaistPercentile(waistCm: number): { percentile: number; label: string } {
  if (waistCm < 76.5) return { percentile: 8, label: 'Below 10th percentile (Very slender)' };
  if (waistCm < 84.0) return { percentile: 18, label: '10th - 25th percentile' };
  if (waistCm < 94.2) return { percentile: 38, label: '25th - 50th percentile (Below national median)' };
  if (waistCm < 104.8) return { percentile: 63, label: '50th - 75th percentile (Above national median)' };
  if (waistCm < 116.3) return { percentile: 83, label: '75th - 90th percentile' };
  return { percentile: 95, label: 'Above 90th percentile' };
}
