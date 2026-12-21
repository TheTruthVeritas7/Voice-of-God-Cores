/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TraditionTier = 'atheist' | 'ucug' | 'world_religion' | 'standalone';

export interface TraditionCategory {
  id: string;
  name: string;
  tier: TraditionTier;
  description: string;
  denominations: TraditionItem[];
}

export interface UCUGCorrelation {
  sectionTitle: string;
  epochNumber: number; // 1-9
  fellowshipMark: string; // "© (little Christs / fellowship under $0 non-commercial rule)"
  universalPrinciple: string;
  traditionalDenotation: string; // Denotes scripture/chapter/verse references concisely
  thematicSummary: string;
  ucugHarmonization: string;
  scripturalCrossReference: string;
}

export interface ScholarGuide {
  title: string;
  editionNotice: string;
  syllabus: {
    unit: string;
    readingAssignment: string;
    focusVerses: string;
    ucugCorrelationFocus: string;
  }[];
  comparativeApparatus: string;
}

export interface TraditionItem {
  id: string;
  name: string;
  tier: TraditionTier;
  category: string;
  categoryName: string;
  primaryScripture: string;
  summary: string;
  free_access_available: boolean;
  no_free_publication_available: boolean;
  available_modes: ('full_scripture' | 'sectioned_correlation' | 'scholar_only')[];
  classicSourceSummaries: string[];
  modernEnglishCompanion: string[];
  correlations: UCUGCorrelation[];
  scholarGuide?: ScholarGuide;
}

export interface DailyStudySlot {
  id: 'morning' | 'midday' | 'pre_bed';
  name: string;
  slotLabel: string;
  windowDescription: string;
  anchorDetail: string;
  scriptureTheme: string;
  scriptureDenotations: string[];
  devotionalSummary: string;
  openingPrayer: string;
}

export interface UserDailyScheduleConfig {
  wakeTime: string; // e.g. "06:30"
  sleepTime: string; // e.g. "22:00"
  breakfastTime: string; // e.g. "07:30"
  lunchTime: string; // e.g. "12:30"
  dinnerTime: string; // e.g. "18:30" (dinner slot kept open for family & community)
}

export interface SeedSlotsConfig {
  primarySeed: string; // default "00000000"
  secondarySeed1: string; // default "00000000"
  secondarySeed2: string; // default "00000000"
  templateDate: string; // default "00/00/0000"
}

export interface UserScriptureProfile {
  tier: TraditionTier;
  selectedTraditionId: string;
  includeBook116: boolean;
  editionMode: 'classic' | 'modern_companion';
  paneView: 'full' | 'correlation' | 'split';
  language: string;
  isCustomized: boolean; // false for preset-free initial load
  schedule: UserDailyScheduleConfig;
  seedSlots: SeedSlotsConfig;
  dismissedCatchUpToday?: boolean;
}

export interface DiagnosticCheckResult {
  passed: boolean;
  timestamp: number;
  non_commercial_usd: number; // 0
  preset_free_initial: boolean;
  active_tier: TraditionTier;
  active_tradition_id: string;
  scholar_only_resolved: boolean;
  internal_closure_tol: number; // <= 1.0e-6
  loop_invariant_min: number; // >= 0.999
  Delta_t: number; // >= 0
  delta_t_min: number; // >= 1.0e-3
  zero_0_00_verified: boolean;
  zero_internal_ids_verified: boolean;
  seed_slots_capped_verified: boolean;
  layer_separation_verified: boolean; // Layer A (W_phys=0), Layer B, Layer C
  wwjd_routed_to_sermons: boolean;
  active_daily_slot: string;
  logMessage: string;
}

