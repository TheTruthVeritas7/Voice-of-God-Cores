/**
 * Live With God - Multi-Cuisine Digital Cookbook
 * Cuisines: Italian, Asian, Mexican
 * Constraints:
 * - ~7 core ingredients per recipe
 * - 3-day refrigerator shelf life
 * - Freezer-friendly batch preparation
 */

export interface Recipe {
  id: string;
  name: string;
  cuisine: 'Italian' | 'Asian' | 'Mexican';
  description: string;
  coreIngredients: string[];
  refrigeratorShelfLifeDays: 3;
  freezerFriendly: boolean;
  batchPrepInstructions: string;
  estimatedSodiumMg: number;
  caloriesPerServing: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
}

export const COOKBOOK_RECIPES: Recipe[] = [
  // Italian
  {
    id: 'it_tuscan_white_bean_soup',
    name: 'Tuscan Rosemary White Bean Pottage',
    cuisine: 'Italian',
    description: 'Hearty Mediterranean stew rich in dietary fiber and clean plant protein.',
    coreIngredients: [
      'Cannellini beans',
      'Fresh rosemary',
      'Lacinato kale',
      'Extra virgin olive oil',
      'Minced garlic',
      'Vegetable broth (low sodium)',
      'Plum tomatoes',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Cook large 6-quart batch. Cool completely before portioning into airtight glass containers. Freeze up to 3 months; thaw overnight in refrigerator.',
    estimatedSodiumMg: 280,
    caloriesPerServing: 320,
    proteinG: 16,
    carbsG: 48,
    fatsG: 8,
  },
  {
    id: 'it_herb_roasted_chicken_polenta',
    name: 'Basil-Oregano Chicken with Creamy Polenta',
    cuisine: 'Italian',
    description: 'Tender chicken breast seared in cold-pressed olive oil over stone-ground polenta.',
    coreIngredients: [
      'Boneless chicken breast',
      'Stone-ground yellow polenta',
      'Fresh basil',
      'Dried wild oregano',
      'Extra virgin olive oil',
      'Garlic cloves',
      'Zucchini squash',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Pre-portion cooked sliced chicken and polenta into meal-prep blocks. Cool quickly. Freeze sealed for up to 60 days.',
    estimatedSodiumMg: 240,
    caloriesPerServing: 410,
    proteinG: 38,
    carbsG: 36,
    fatsG: 11,
  },

  // Asian
  {
    id: 'as_ginger_bok_choy_salmon',
    name: 'Ginger Steamed Wild Salmon & Baby Bok Choy',
    cuisine: 'Asian',
    description: 'Clean omega-3 powerhouse with aromatic ginger root, scallions, and brown jasmine rice.',
    coreIngredients: [
      'Wild Alaskan salmon fillets',
      'Fresh ginger root',
      'Baby bok choy',
      'Green scallions',
      'Sesame oil (toasted)',
      'Coconut aminos (low sodium)',
      'Brown jasmine rice',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Cook rice and prepare salmon portions. Pack vegetables separately. Reheat gently or steam from frozen in parchment packets.',
    estimatedSodiumMg: 260,
    caloriesPerServing: 450,
    proteinG: 34,
    carbsG: 42,
    fatsG: 15,
  },
  {
    id: 'as_edamame_shiitake_stirfry',
    name: 'Shiitake Mushroom & Shelled Edamame Bowl',
    cuisine: 'Asian',
    description: 'Savory stir-fry providing balanced amino acids and gut-healthy mushroom beta-glucans.',
    coreIngredients: [
      'Shelled organic edamame',
      'Fresh shiitake mushrooms',
      'Broccoli florets',
      'Fresh garlic',
      'Low-sodium coconut aminos',
      'Avocado oil',
      'Quinoa grain',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Stir-fry mushrooms and greens crisp-tender. Flash cool on a sheet pan, then divide into portion trays. Freeze up to 2 months.',
    estimatedSodiumMg: 210,
    caloriesPerServing: 360,
    proteinG: 22,
    carbsG: 46,
    fatsG: 10,
  },

  // Mexican
  {
    id: 'mx_black_bean_chipotle_fajita',
    name: 'Charred Bell Pepper & Black Bean Fajita Bowl',
    cuisine: 'Mexican',
    description: 'Vibrant bell peppers, slow-simmered black beans, and freshly crushed cumin.',
    coreIngredients: [
      'Black turtle beans',
      'Tricolor bell peppers',
      'Red onion',
      'Ground cumin seed',
      'Fresh cilantro',
      'Lime juice',
      'Ripe avocado',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Batch simmer black beans with cumin and roasted peppers. Freeze in 2-cup quart bags flat. Add fresh diced avocado after thawing.',
    estimatedSodiumMg: 190,
    caloriesPerServing: 350,
    proteinG: 15,
    carbsG: 52,
    fatsG: 12,
  },
  {
    id: 'mx_cumin_lime_turkey_skillet',
    name: 'Cumin-Lime Turkey & Sweet Potato Skillet',
    cuisine: 'Mexican',
    description: 'Lean ground turkey sautéed with cubed roasted sweet potatoes and fresh pico herbs.',
    coreIngredients: [
      'Lean ground turkey breast',
      'Sweet potatoes (cubed)',
      'Fresh garlic cloves',
      'Ground cumin',
      'Crushed chili pepper',
      'Extra virgin olive oil',
      'Fresh lime juice',
    ],
    refrigeratorShelfLifeDays: 3,
    freezerFriendly: true,
    batchPrepInstructions: 'Roast sweet potatoes and brown turkey together. Allow steam to dissipate before sealing. Stores in freezer for 90 days.',
    estimatedSodiumMg: 230,
    caloriesPerServing: 420,
    proteinG: 36,
    carbsG: 38,
    fatsG: 12,
  },
];
