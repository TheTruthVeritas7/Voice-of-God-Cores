/**
 * Unit Conversion Utilities for Live With God
 * Imperial ↔ Metric toggling for Height, Weight, Waist, Suit Measurements, and Hydration.
 */

export type UnitSystem = 'imperial' | 'metric';

// Conversion constants
export const CM_PER_INCH = 2.54;
export const LBS_PER_KG = 2.20462262;
export const ML_PER_OZ = 29.5735296;

/**
 * Height conversions
 */
export function cmToInches(cm: number): number {
  if (cm <= 0) return 0;
  return Number((cm / CM_PER_INCH).toFixed(1));
}

export function inchesToCm(inches: number): number {
  if (inches <= 0) return 0;
  return Math.round(inches * CM_PER_INCH);
}

/**
 * Weight conversions
 */
export function kgToLbs(kg: number): number {
  if (kg <= 0) return 0;
  return Number((kg * LBS_PER_KG).toFixed(1));
}

export function lbsToKg(lbs: number): number {
  if (lbs <= 0) return 0;
  return Math.round(lbs / LBS_PER_KG);
}

/**
 * Waist conversions
 */
export function waistCmToInches(cm: number): number {
  return cmToInches(cm);
}

export function waistInchesToCm(inches: number): number {
  return inchesToCm(inches);
}

/**
 * Hydration volume conversions
 */
export function ozToMl(oz: number): number {
  if (oz <= 0) return 0;
  return Math.round(oz * ML_PER_OZ);
}

export function mlToOz(ml: number): number {
  if (ml <= 0) return 0;
  return Number((ml / ML_PER_OZ).toFixed(1));
}

/**
 * Formatters based on active unit system
 */
export function formatHeight(cm: number, system: UnitSystem): string {
  if (system === 'imperial') {
    const totalInches = cmToInches(cm);
    const feet = Math.floor(totalInches / 12);
    const remainingInches = Math.round(totalInches % 12);
    return `${feet}' ${remainingInches}" (${totalInches} in)`;
  }
  return `${cm} cm`;
}

export function formatWeight(kg: number, system: UnitSystem): string {
  if (system === 'imperial') {
    return `${kgToLbs(kg)} lbs`;
  }
  return `${kg} kg`;
}

export function formatWaist(cm: number, system: UnitSystem): string {
  if (system === 'imperial') {
    return `${cmToInches(cm)}"`;
  }
  return `${cm} cm`;
}

export function formatFluid(oz: number, system: UnitSystem): string {
  if (system === 'metric') {
    const ml = ozToMl(oz);
    if (ml >= 1000) {
      return `${(ml / 1000).toFixed(2)} L`;
    }
    return `${ml} mL`;
  }
  return `${oz} oz`;
}
