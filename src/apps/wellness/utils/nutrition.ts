/**
 * Waking-Day Nutrition, Hydration & Dietary Exclusion Engine
 * Supports macro & sodium tracking, dual-source Tap Water vs Smartwater Alkaline distinction,
 * customizable multi-salt seasoning ratio tracker, and generic preset-free exclusion engine.
 */

export interface WakingDayNutrition {
  date: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  sodiumMg: number;
  tapWaterOz: number;
  smartwaterAlkalineOz: number;
  /** Optional legacy mirror kept synced for backward read compatibility */
  alkalineWaterOz?: number;
}

export interface SeasoningBlendComponent {
  name: string;
  parts: number;
  sodiumPerGramMg: number;
}

export interface CustomSeasoningRatio {
  name: string;
  ratioString: string;
  components: SeasoningBlendComponent[];
}

export function calculateHydrationSummary(tapWaterOz: number, smartwaterAlkalineOz: number): {
  totalOz: number;
  totalLiters: number;
  tapPercent: number;
  smartwaterPercent: number;
  alkalinePercent: number;
  status: 'Needs Hydration' | 'Adequate' | 'Optimal Stewardship';
} {
  const safeTap = Math.max(0, Number(tapWaterOz) || 0);
  const safeSmartwater = Math.max(0, Number(smartwaterAlkalineOz) || 0);
  const totalOz = safeTap + safeSmartwater;
  const totalLiters = Number((totalOz * 0.0295735).toFixed(2));
  const tapPercent = totalOz > 0 ? Math.round((safeTap / totalOz) * 100) : 0;
  const smartwaterPercent = totalOz > 0 ? Math.round((safeSmartwater / totalOz) * 100) : 0;

  let status: 'Needs Hydration' | 'Adequate' | 'Optimal Stewardship' = 'Needs Hydration';
  if (totalOz >= 96) {
    status = 'Optimal Stewardship';
  } else if (totalOz >= 64) {
    status = 'Adequate';
  }

  return {
    totalOz,
    totalLiters,
    tapPercent,
    smartwaterPercent,
    alkalinePercent: smartwaterPercent,
    status,
  };
}

export function calculateSeasoningSodium(blend: CustomSeasoningRatio): {
  totalParts: number;
  averageSodiumPerGram: number;
  reductionPercentage: number;
} {
  const totalParts = blend.components.reduce((sum, c) => sum + (c.parts || 0), 0);
  if (totalParts <= 0) {
    return { totalParts: 0, averageSodiumPerGram: 388, reductionPercentage: 0 };
  }

  const weightedSodium = blend.components.reduce((sum, c) => sum + (c.parts * c.sodiumPerGramMg), 0);
  const averageSodiumPerGram = Math.round(weightedSodium / totalParts);
  const reductionPercentage = Math.max(0, Math.round(((388 - averageSodiumPerGram) / 388) * 100));

  return {
    totalParts,
    averageSodiumPerGram,
    reductionPercentage,
  };
}

export function createEmptySeasoningRatio(): CustomSeasoningRatio {
  return {
    name: 'Custom Mineral Blend',
    ratioString: '3:1:1:1',
    components: [
      { name: 'Potassium Chloride Salt Alternative', parts: 3, sodiumPerGramMg: 0 },
      { name: 'Pink Himalayan / Mineral Salt', parts: 1, sodiumPerGramMg: 368 },
      { name: 'Pure Garlic Powder', parts: 1, sodiumPerGramMg: 1 },
      { name: 'Dried Garden Herbs & Onion', parts: 1, sodiumPerGramMg: 2 },
    ],
  };
}

/**
 * Generic, preset-free Allergy & Dietary Exclusion Engine.
 * Strictly empty list [] by default.
 */
export function createDefaultExclusionList(): string[] {
  return [];
}

export function checkIngredientConflict(ingredients: string[], exclusions: string[]): {
  hasConflict: boolean;
  conflictingIngredients: string[];
} {
  if (!exclusions || exclusions.length === 0) {
    return { hasConflict: false, conflictingIngredients: [] };
  }

  const conflicting: string[] = [];
  const normalizedExclusions = exclusions.map((e) => e.trim().toLowerCase()).filter(Boolean);

  for (const ingredient of ingredients) {
    const normalizedIng = ingredient.toLowerCase();
    for (const excl of normalizedExclusions) {
      if (normalizedIng.includes(excl) || excl.includes(normalizedIng)) {
        conflicting.push(ingredient);
        break;
      }
    }
  }

  return {
    hasConflict: conflicting.length > 0,
    conflictingIngredients: Array.from(new Set(conflicting)),
  };
}
