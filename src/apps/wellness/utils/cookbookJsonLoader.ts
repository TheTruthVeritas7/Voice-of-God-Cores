/**
 * Client-side Cookbook JSON Loader & Validator
 * Enforces Italian / Asian / Mexican cuisine schema, ~7 core ingredients,
 * 3-day refrigerator window, and freezerFriendly boolean flag.
 */

import { Recipe } from '../data/cookbookData';

export interface CookbookLoadResult {
  recipes: Recipe[];
  skippedCount: number;
  warnings: string[];
}

const VALID_CUISINES = new Set(['Italian', 'Asian', 'Mexican']);

function normalizeCuisine(raw: unknown): 'Italian' | 'Asian' | 'Mexican' | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === 'italian') return 'Italian';
  if (cleaned === 'asian') return 'Asian';
  if (cleaned === 'mexican') return 'Mexican';
  return null;
}

export function parseCookbookJson(jsonContent: string): CookbookLoadResult {
  const recipes: Recipe[] = [];
  const warnings: string[] = [];
  let skippedCount = 0;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonContent);
  } catch {
    return {
      recipes: [],
      skippedCount: 1,
      warnings: ['Invalid JSON syntax. Upload a valid recipe array or object with a "recipes" array.'],
    };
  }

  const rawList: unknown[] = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as Record<string, unknown>).recipes)
    ? ((parsed as Record<string, unknown>).recipes as unknown[])
    : [parsed];

  rawList.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      skippedCount++;
      return;
    }

    const r = item as Record<string, unknown>;
    const name = typeof r.name === 'string' ? r.name.trim() : '';
    const cuisine = normalizeCuisine(r.cuisine);

    const rawIngredients = Array.isArray(r.coreIngredients)
      ? r.coreIngredients
      : Array.isArray(r.ingredients)
      ? r.ingredients
      : [];

    const cleanedIngredients = rawIngredients
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .map((x) => x.trim());

    if (!name || !cuisine || cleanedIngredients.length === 0) {
      skippedCount++;
      warnings.push(`Entry ${idx + 1} skipped: requires name, cuisine (Italian/Asian/Mexican), and coreIngredients.`);
      return;
    }

    if (cleanedIngredients.length > 7) {
      warnings.push(`"${name}" trimmed from ${cleanedIngredients.length} to 7 core ingredients.`);
    }

    const coreIngredients = cleanedIngredients.slice(0, 7);
    const idSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32);
    const cuisinePrefix = cuisine.slice(0, 2).toLowerCase();

    recipes.push({
      id: `${cuisinePrefix}_custom_${idSlug}_${idx}`,
      name,
      cuisine,
      description:
        typeof r.description === 'string' && r.description.trim()
          ? r.description.trim()
          : `${cuisine} stewardship dish with ${coreIngredients.length} core ingredients.`,
      coreIngredients,
      refrigeratorShelfLifeDays: 3, // Strictly enforced 3-day fridge window
      freezerFriendly: typeof r.freezerFriendly === 'boolean' ? r.freezerFriendly : true,
      batchPrepInstructions:
        typeof r.batchPrepInstructions === 'string' && r.batchPrepInstructions.trim()
          ? r.batchPrepInstructions.trim()
          : 'Cool thoroughly before sealing in airtight glass containers. Refrigerate up to 3 days.',
      estimatedSodiumMg: Math.max(0, Math.round(Number(r.estimatedSodiumMg ?? r.sodiumMg ?? 250) || 0)),
      caloriesPerServing: Math.max(0, Math.round(Number(r.caloriesPerServing ?? r.calories ?? 380) || 0)),
      proteinG: Math.max(0, Math.round(Number(r.proteinG ?? 20) || 0)),
      carbsG: Math.max(0, Math.round(Number(r.carbsG ?? 40) || 0)),
      fatsG: Math.max(0, Math.round(Number(r.fatsG ?? 10) || 0)),
    });
  });

  if (recipes.length === 0 && warnings.length === 0) {
    warnings.push('No valid recipes found in the uploaded JSON file.');
  }

  return { recipes, skippedCount, warnings };
}

export function isValidCuisine(value: string): value is 'Italian' | 'Asian' | 'Mexican' {
  return VALID_CUISINES.has(value);
}

export const SAMPLE_COOKBOOK_JSON = JSON.stringify(
  {
    recipes: [
      {
        name: 'Lemon Herb Grilled Sea Bass',
        cuisine: 'Italian',
        description: 'Light Mediterranean skillet fish with steamed greens and olive oil.',
        coreIngredients: [
          'Wild sea bass fillet',
          'Fresh lemon',
          'Extra virgin olive oil',
          'Flat-leaf parsley',
          'Garlic clove',
          'Green beans',
          'Black pepper',
        ],
        refrigeratorShelfLifeDays: 3,
        freezerFriendly: true,
        estimatedSodiumMg: 210,
        caloriesPerServing: 340,
        proteinG: 32,
        carbsG: 12,
        fatsG: 18,
        batchPrepInstructions: 'Cool fish completely before sealing; store up to 3 days chilled or freeze up to 60 days.',
      },
    ],
  },
  null,
  2
);
