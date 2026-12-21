/**
 * Live With God - WWJD & Priesthood Sermons
 * Strictly routes all WWJD queries to authentic Priesthood Sermons
 * Enforces canonical scripture non-conflation (W_phys = 0.0).
 */

export interface PriesthoodSermon {
  id: string;
  theme: string;
  canonicalScripture: string;
  sermonTitle: string;
  wwjdPrompt: string;
  sermonExhortation: string;
  actionableStewardship: string;
}

export const PRIESTHOOD_SERMONS: PriesthoodSermon[] = [
  {
    id: 'sermon_bodily_temple',
    theme: 'The Living Temple of God',
    canonicalScripture: '1 Corinthians 6:19-20 — "What? know ye not that your body is the temple of the Holy Ghost which is in you, which ye have of God, and ye are not your own? For ye are bought with a price: therefore glorify God in your body, and in your spirit, which are God\'s."',
    sermonTitle: 'Consecrating the Vessel of the Spirit',
    wwjdPrompt: 'What Would Jesus Do when caring for physical health and daily bodily energy?',
    sermonExhortation: 'Our Lord walked hundreds of leagues, fasted with devotion, took quiet rest on the mountain, and treated the physical body not as an instrument of vanity or pride, but as an altar of holy service. We care for our health so we may have strength to visit the fatherless, feed the hungry, and serve with tireless charity.',
    actionableStewardship: 'Maintain clean nourishment, drink pure water, and guard physical vitality so that your hands are ready to do good works today.',
  },
  {
    id: 'sermon_temperance_mindfulness',
    theme: 'Temperance and Daily Bread',
    canonicalScripture: 'Proverbs 23:1-3 & Matthew 6:11 — "Give us this day our daily bread."',
    sermonTitle: 'Freedom from Gluttony and Excess',
    wwjdPrompt: 'What Would Jesus Do when seated at the table with abundant food and drink?',
    sermonExhortation: 'Jesus broke bread with thanksgiving, ate simply among disciples, and taught us to pray for daily sufficiency rather than hoarding or overindulgence. Food is a gift from the Creator to sustain life, not a master to rule our desires.',
    actionableStewardship: 'Eat slowly with prayer and thanksgiving; stop before fullness turns into sluggishness; choose natural herbs and low-sodium seasonings.',
  },
  {
    id: 'sermon_living_water',
    theme: 'Purity, Water and Cleansing',
    canonicalScripture: 'John 4:14 — "Whosoever drinketh of the water that I shall give him shall never thirst; but the water that I shall give him shall be in him a well of water springing up into everlasting life."',
    sermonTitle: 'The Pure Waters of Life and Body',
    wwjdPrompt: 'What Would Jesus Do when thirsting in the heat of midday labor?',
    sermonExhortation: 'At Jacob’s well, Jesus revealed that physical thirst points our souls toward divine righteousness. As water washes the dust from the pilgrim’s feet, pure water restores the living cells of our physical being.',
    actionableStewardship: 'Diligently hydrate with clean water throughout waking hours; let each cup remind you of the fountain of living water.',
  },
  {
    id: 'sermon_labor_and_sabbath_rest',
    theme: 'Honest Labor & Holy Rest',
    canonicalScripture: 'Mark 6:31 — "Come ye yourselves apart into a desert place, and rest a while."',
    sermonTitle: 'Rhythm of Faithful Labor and Rest',
    wwjdPrompt: 'What Would Jesus Do when exhausted from overwhelming crowds and ceaseless labor?',
    sermonExhortation: 'The Master worked tirelessly healing and preaching, yet He repeatedly withdrew to solitary wilderness places to pray and renew His spirit. Stewardship requires balance: vigorous activity in its season, followed by deep restorative Sabbath rest.',
    actionableStewardship: 'Engage in active physical movement (walking, carrying, working) during the day, and protect quiet prayerful rest before sleep.',
  },
  {
    id: 'sermon_humility_over_vanity',
    theme: 'Humility vs. Carnal Vanity',
    canonicalScripture: '1 Samuel 16:7 — "The Lord seeth not as man seeth; for man looketh on the outward appearance, but the Lord looketh on the heart."',
    sermonTitle: 'Fitness Without Pride',
    wwjdPrompt: 'What Would Jesus Do regarding physical fitness benchmarks and bodily measurements?',
    sermonExhortation: 'Worldly cultures worship fleshly beauty, muscular dominance, and superficial numbers. Priesthood stewardship measures physical condition strictly for functional health, longevity, and endurance in service, repudiating pride and self-worship.',
    actionableStewardship: 'Keep physical baselines private; measure waist-to-height ratio to protect cardiovascular longevity, never for outward boasting.',
  },
];
