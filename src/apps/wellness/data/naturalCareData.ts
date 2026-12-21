/**
 * Live With God - Natural Homemade Soaps, Shampoos & Conditioners Companion Guide
 * Non-toxic, plant-based bodily stewardship recipes with core botanical ingredients.
 */

export interface NaturalCareFormula {
  id: string;
  category: 'Soap' | 'Shampoo' | 'Conditioner';
  name: string;
  description: string;
  keyIngredients: string[];
  preparationTimeMinutes: number;
  curingOrSettingTimeDays: number;
  phTarget: string;
  instructions: string[];
  stewardshipNotes: string;
}

export const NATURAL_CARE_GUIDE: NaturalCareFormula[] = [
  {
    id: 'castile_olive_soap',
    category: 'Soap',
    name: 'Pure Castile Olive Oil Body Bar',
    description: 'Gentle, traditional 100% cold-process olive oil soap bar suitable for sensitive skin.',
    keyIngredients: [
      'Extra virgin olive oil (cold-pressed)',
      'Distilled water',
      'Food-grade sodium hydroxide (lye)',
      'Dried lavender blossoms',
    ],
    preparationTimeMinutes: 45,
    curingOrSettingTimeDays: 28,
    phTarget: '8.5 - 9.0 (Mild botanical cleanser)',
    instructions: [
      'Measure chilled distilled water into heat-safe container; slowly stir in sodium hydroxide until dissolved in a well-ventilated area.',
      'Allow lye solution and pure olive oil to cool to 100°F - 110°F.',
      'Pour lye solution into olive oil and blend with stick blender until light trace is reached.',
      'Fold in dried lavender blossoms, pour into silicone mold, insulate for 24 hours, then unmold and cure for 4 weeks.',
    ],
    stewardshipNotes: 'Free of synthetic detergents, parabens, phthalates, and artificial fragrances.',
  },
  {
    id: 'rosemary_aloe_shampoo',
    category: 'Shampoo',
    name: 'Herbal Rosemary & Aloe Clarifying Shampoo',
    description: 'pH-balanced liquid botanical shampoo supporting scalp circulation and gentle cleansing.',
    keyIngredients: [
      'Liquid Castile soap base (unscented)',
      'Fresh rosemary leaf infusion (steeped tea)',
      'Pure aloe vera gel (inner leaf)',
      'Golden jojoba oil',
      'Vegetable glycerin',
    ],
    preparationTimeMinutes: 20,
    curingOrSettingTimeDays: 0,
    phTarget: '5.5 - 6.0 (Natural scalp acid mantle)',
    instructions: [
      'Brew 1 cup strong organic rosemary tea using distilled boiling water; strain completely and cool to room temperature.',
      'Whisk cooled rosemary infusion with pure aloe vera gel and vegetable glycerin until smooth.',
      'Slowly incorporate liquid Castile soap and jojoba oil, stirring gently to avoid premature foam.',
      'Pour into dark glass pump bottle. Shake gently before each use.',
    ],
    stewardshipNotes: 'Biodegradable formula safe for graywater systems; rosemary stimulates hair follicle vitality.',
  },
  {
    id: 'argan_chamomile_conditioner',
    category: 'Conditioner',
    name: 'Argan & German Chamomile Moisture Conditioner',
    description: 'Deeply moisturizing leave-in or rinse-out botanical hair conditioner for softness and manageability.',
    keyIngredients: [
      'Cold-pressed virgin argan oil',
      'German chamomile flower infusion',
      'Raw unrefined shea butter',
      'Organic apple cider vinegar (diluted)',
      'Fractionated coconut oil',
    ],
    preparationTimeMinutes: 25,
    curingOrSettingTimeDays: 0,
    phTarget: '4.5 - 5.0 (Cuticle-sealing acidic balance)',
    instructions: [
      'Gently melt raw shea butter with argan and fractionated coconut oil in a warm double boiler.',
      'Whisk chamomile tea infusion and a splash of raw apple cider vinegar into the warmed oils until an emulsion forms.',
      'Allow emulsion to cool into a smooth, silky lotion.',
      'Apply to damp ends after cleansing; leave for 3 minutes before rinsing with cool water.',
    ],
    stewardshipNotes: 'Nourishes the natural protein structure of hair without microplastics or silicones.',
  },
];
