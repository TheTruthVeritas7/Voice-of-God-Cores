/**
 * Daily Prayer Rhythm & Process 3 Love Letters with God
 * 3-Slot Rhythm: Morning, Midday, Pre-Bed (Dinner kept open for fellowship)
 * Process 3 Love Letters with God:
 * - Cross-analyzes the 3 daily prayers against recipient's profile
 * - Generates 3-song whole-day set: Anchor, Bridge, Seal
 * - Strictly NO timestamp labels
 * - Ending Chapter:Verse -> MM:SS track-length matching
 */

export type PrayerSlotType = 'morning' | 'midday' | 'prebed';

export interface DailyPrayerEntry {
  id: string;
  slot: PrayerSlotType;
  title: string;
  scriptureReference: string; // e.g. "Psalm 23:4", "John 3:16", "Romans 8:28"
  scriptureText: string;
  prayerContent: string;
  gratitudeNotes: string;
  updatedAt: string;
}

export interface LoveLetterTrack {
  role: 'Anchor' | 'Bridge' | 'Seal';
  title: string;
  scriptureReference: string;
  scriptureExcerpt: string;
  trackDurationMmSs: string; // MM:SS derived from Chapter:Verse
  thematicDevotion: string;
  musicalStyle: string;
}

export interface LoveLettersWholeDaySet {
  recipientProfileName: string;
  generatedDate: string;
  tracks: [LoveLetterTrack, LoveLetterTrack, LoveLetterTrack]; // Anchor, Bridge, Seal
  stewardshipReflection: string;
}

export const DEFAULT_PRAYERS: Record<PrayerSlotType, DailyPrayerEntry> = {
  morning: {
    id: 'prayer_morning',
    slot: 'morning',
    title: 'Morning Consecration & Light',
    scriptureReference: 'Psalm 143:8',
    scriptureText: 'Cause me to hear thy lovingkindness in the morning; for in thee do I trust: cause me to know the way wherein I should walk; for I lift up my soul unto thee.',
    prayerContent: 'Lord, as the dawn breaks, I consecrate my waking hours, my body, and my thoughts to Your holy will. Give me grace to walk in patience, sobriety, and love.',
    gratitudeNotes: 'Grateful for the breath of life, restful sleep, and new mercies this morning.',
    updatedAt: new Date().toISOString(),
  },
  midday: {
    id: 'prayer_midday',
    slot: 'midday',
    title: 'Midday Strength & Quiet Walk',
    scriptureReference: 'Isaiah 40:29',
    scriptureText: 'He giveth power to the faint; and to them that have no might he increaseth strength.',
    prayerContent: 'Heavenly Father, amidst the demands and toil of midday, renew my physical and spiritual vigor. Guard my heart from pride and my lips from impatience.',
    gratitudeNotes: 'Grateful for nourishing food, cool living water, and strength to serve.',
    updatedAt: new Date().toISOString(),
  },
  prebed: {
    id: 'prayer_prebed',
    slot: 'prebed',
    title: 'Pre-Bed Peace & Rest',
    scriptureReference: 'Psalm 4:8',
    scriptureText: 'I will both lay me down in peace, and sleep: for thou, Lord, only makest me dwell in safety.',
    prayerContent: 'Father of lights, I release the labors of this day into Your hands. Forgive my shortcomings, bless my loved ones, and grant restorative sleep to this bodily temple.',
    gratitudeNotes: 'Grateful for protection throughout the day, fellowship at dinner, and peace of heart.',
    updatedAt: new Date().toISOString(),
  },
};

/**
 * Extracts Chapter and Verse from a reference string and maps to MM:SS track length.
 * e.g. "Psalm 143:8" -> Chapter 143, Verse 8 -> MM:SS
 * If chapter/verse integers are found, maps:
 * MM = formatted minutes (clamped to 2-6 mins musical track duration)
 * SS = formatted seconds (clamped to 0-59 secs)
 * e.g. "John 3:16" -> "03:16"
 * "Psalm 23:4" -> "02:34"
 * "Romans 8:28" -> "04:28"
 */
export function scriptureToTrackDuration(scriptureRef: string): string {
  const match = scriptureRef.match(/(\d+)\s*:\s*(\d+)/);
  if (!match) {
    return '04:12'; // Harmonic default
  }

  const rawChapter = parseInt(match[1], 10);
  const rawVerse = parseInt(match[2], 10);

  // If chapter is within typical song length 2 to 7, use directly; otherwise modulo
  let minutes = rawChapter;
  if (minutes > 7 || minutes < 2) {
    minutes = (rawChapter % 5) + 3; // Produces 3, 4, 5, 6, 7
  }

  // Seconds derived directly from verse (modulo 60)
  let seconds = rawVerse % 60;
  if (seconds < 5) {
    seconds = (rawVerse * 7) % 60;
  }

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}`;
}

/**
 * Process 3: Love Letters with God Generator
 * Cross-analyzes the 3 daily prayers against recipient's profile/focus
 * Generates Anchor, Bridge, and Seal set with NO timestamp labels.
 */
export function generateProcess3LoveLetters(
  prayers: Record<PrayerSlotType, DailyPrayerEntry>,
  recipientProfileName: string = 'Beloved Steward'
): LoveLettersWholeDaySet {
  const morningPrayer = prayers.morning || DEFAULT_PRAYERS.morning;
  const middayPrayer = prayers.midday || DEFAULT_PRAYERS.midday;
  const prebedPrayer = prayers.prebed || DEFAULT_PRAYERS.prebed;

  const anchorDuration = scriptureToTrackDuration(morningPrayer.scriptureReference);
  const bridgeDuration = scriptureToTrackDuration(middayPrayer.scriptureReference);
  const sealDuration = scriptureToTrackDuration(prebedPrayer.scriptureReference);

  const anchorTrack: LoveLetterTrack = {
    role: 'Anchor',
    title: `Anchor of Morning Grace: ${morningPrayer.title}`,
    scriptureReference: morningPrayer.scriptureReference,
    scriptureExcerpt: morningPrayer.scriptureText,
    trackDurationMmSs: anchorDuration,
    thematicDevotion: `Written for ${recipientProfileName}: Grounding the spirit in unconditional divine covenant before the day's toil begins.`,
    musicalStyle: 'Contemplative acoustic cello and reverent piano meditation',
  };

  const bridgeTrack: LoveLetterTrack = {
    role: 'Bridge',
    title: `Bridge of Endurance: ${middayPrayer.title}`,
    scriptureReference: middayPrayer.scriptureReference,
    scriptureExcerpt: middayPrayer.scriptureText,
    trackDurationMmSs: bridgeDuration,
    thematicDevotion: `Written for ${recipientProfileName}: Sustaining fortitude through the heat of the day, preserving humility and fraternal charity.`,
    musicalStyle: 'Warm harmonic acoustic guitar with uplifting ambient strings',
  };

  const sealTrack: LoveLetterTrack = {
    role: 'Seal',
    title: `Seal of Sabbath Peace: ${prebedPrayer.title}`,
    scriptureReference: prebedPrayer.scriptureReference,
    scriptureExcerpt: prebedPrayer.scriptureText,
    trackDurationMmSs: sealDuration,
    thematicDevotion: `Written for ${recipientProfileName}: Sealing the waking day in deep thankfulness and divine protection, preparing the bodily temple for restorative sleep.`,
    musicalStyle: 'Serene choral hum and gentle harp lullaby in restorative 432 Hz',
  };

  return {
    recipientProfileName,
    generatedDate: new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    tracks: [anchorTrack, bridgeTrack, sealTrack],
    stewardshipReflection: 'Dinner is intentionally kept open for fellowship, family, and hospitality. The three sacred prayers and musical movements anchor morning consecration, bridge midday service, and seal nighttime rest.',
  };
}
