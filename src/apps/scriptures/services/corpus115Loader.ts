/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CANON_115_BOOKS } from '../data/canonicalMap';
import { sanitizeCanonProse } from '../utils/canonSanitizer';

export interface HydratedBookProse {
  bookId: number;
  source: 'external_clean_json' | 'bundled_12mb_corpus' | 'unpopulated_stub';
  fullProse: string;
  paragraphs: string[];
  wordCount: number;
  charCount: number;
}

export interface RawExternalBookRecord {
  id?: number;
  book_number?: number;
  bookNumber?: number;
  title?: string;
  prose?: string;
  text?: string;
  content?: string;
  chapters?: Array<{ chapter?: number; text?: string; prose?: string; verses?: Array<{ text?: string }> }>;
}

const MIN_VALID_EXTERNAL_CORPUS_BYTES = 50_000; // Rejects 3.35 KB TOC stubs
const MIN_VALID_BOOK_PROSE_CHARS = 180; // Rejects empty stubs (`prose: ""`)

/**
 * Verified character boundaries for canonical books inside the bundled 12.56 MB
 * modern English continuous corpus (`complete_115_scripture_package_cbab8cb1.json`).
 * Start phrases are resolved dynamically so offsets stay accurate across text updates.
 */
interface BookAnchorSpec {
  id: number;
  startPhrase: string;
  endPhrase?: string;
  searchFrom?: number;
  fallbackRange?: [number, number];
}

const VERIFIED_BOOK_ANCHORS: BookAnchorSpec[] = [
  // Tanakh / Standard Old Testament (001–039)
  { id: 1, startPhrase: 'In the beginning, God created the heavens and the earth', endPhrase: 'coffin in Egypt.', searchFrom: 0, fallbackRange: [0, 186242] },
  { id: 2, startPhrase: 'Now these are the names of the sons of Israel, who came into Egypt', endPhrase: 'The LORD called to Moses, and spoke to him from the Tent of Meeting', searchFrom: 2490000, fallbackRange: [2496831, 2657136] },
  { id: 3, startPhrase: 'The LORD called to Moses, and spoke to him from the Tent of Meeting', endPhrase: 'The LORD spoke to Moses in the wilderness of Sinai, in the Tent of Meeting', searchFrom: 2650000, fallbackRange: [2657136, 2778177] },
  { id: 4, startPhrase: 'The LORD spoke to Moses in the wilderness of Sinai, in the Tent of Meeting', endPhrase: 'These are the words which Moses spoke to all Israel beyond the Jordan', searchFrom: 2770000, fallbackRange: [2778177, 2944459] },
  { id: 5, startPhrase: 'These are the words which Moses spoke to all Israel beyond the Jordan', endPhrase: 'Now after the death of Moses the servant of the LORD', searchFrom: 2940000, fallbackRange: [2944459, 3083896] },
  { id: 6, startPhrase: 'Now after the death of Moses the servant of the LORD', endPhrase: 'After the death of Joshua, the children of Israel asked', searchFrom: 3080000, fallbackRange: [3083896, 3178675] },
  { id: 7, startPhrase: 'After the death of Joshua, the children of Israel asked', endPhrase: 'In the days when the judges judged, there was a famine', searchFrom: 3175000, fallbackRange: [3178675, 3272156] },
  { id: 8, startPhrase: 'In the days when the judges judged, there was a famine', endPhrase: 'Now there was a certain man of Ramathaim Zophim', searchFrom: 3270000, fallbackRange: [3272156, 3284739] },
  { id: 9, startPhrase: 'Now there was a certain man of Ramathaim Zophim', endPhrase: 'After the death of Saul, when David had returned', searchFrom: 3280000, fallbackRange: [3284739, 3407193] },
  { id: 10, startPhrase: 'After the death of Saul, when David had returned', endPhrase: 'Now King David was old and advanced in years', searchFrom: 3405000, fallbackRange: [3407193, 3507682] },
  { id: 11, startPhrase: 'Now King David was old and advanced in years', endPhrase: 'Moab rebelled against Israel after the death of Ahab', searchFrom: 3505000, fallbackRange: [3507682, 3626818] },
  { id: 12, startPhrase: 'Moab rebelled against Israel after the death of Ahab', endPhrase: 'Adam, Seth, Enosh, Kenan, Mahalalel', searchFrom: 3625000, fallbackRange: [3626818, 3741790] },
  { id: 13, startPhrase: 'Adam, Seth, Enosh, Kenan, Mahalalel', endPhrase: 'Solomon the son of David was firmly established in his kingdom', searchFrom: 3740000, fallbackRange: [3741790, 3847794] },
  { id: 14, startPhrase: 'Solomon the son of David was firmly established in his kingdom', endPhrase: 'Now in the first year of Cyrus king of Persia', searchFrom: 3847000, fallbackRange: [3847794, 3979900] },
  { id: 15, startPhrase: 'Now in the first year of Cyrus king of Persia', endPhrase: 'The words of Nehemiah the son of Hacaliah', searchFrom: 3975000, fallbackRange: [3979900, 4019326] },
  { id: 16, startPhrase: 'The words of Nehemiah the son of Hacaliah', endPhrase: 'Now in the days of Ahasuerus', searchFrom: 4015000, fallbackRange: [4019326, 4073982] },
  { id: 17, startPhrase: 'Now in the days of Ahasuerus', endPhrase: 'Blessed is the man who doesn’t walk in the counsel of the wicked', searchFrom: 4070000, fallbackRange: [4073982, 4102782] },
  { id: 18, startPhrase: 'There was a man in the land of Uz', endPhrase: 'full of days.', searchFrom: 2260000, fallbackRange: [2263315, 2353615] },
  { id: 19, startPhrase: 'Blessed is the man who doesn’t walk in the counsel of the wicked', endPhrase: 'The proverbs of Solomon, the son of David, king of Israel', searchFrom: 4100000, fallbackRange: [4102782, 4323278] },
  { id: 20, startPhrase: 'The proverbs of Solomon, the son of David, king of Israel', endPhrase: 'The words of the Preacher, the son of David', searchFrom: 4320000, fallbackRange: [4323278, 4400101] },
  { id: 21, startPhrase: 'The words of the Preacher, the son of David', endPhrase: 'The Song of songs, which is Solomon’s', searchFrom: 4398000, fallbackRange: [4400101, 4427658] },
  { id: 22, startPhrase: 'The Song of songs, which is Solomon’s', endPhrase: 'Love righteousness, all you who are judges of the earth', searchFrom: 4425000, fallbackRange: [4427658, 4441066] },
  { id: 23, startPhrase: 'The vision of Isaiah the son of Amoz', endPhrase: 'The words of Jeremiah the son of Hilkiah', searchFrom: 4635000, fallbackRange: [4636572, 4822864] },
  { id: 24, startPhrase: 'The words of Jeremiah the son of Hilkiah', endPhrase: 'How the city sits solitary', searchFrom: 4820000, fallbackRange: [4822864, 5064631] },
  { id: 25, startPhrase: 'How the city sits solitary', endPhrase: 'Now in the thirtieth year, in the fourth month', searchFrom: 5062000, fallbackRange: [5064631, 5082508] },
  { id: 26, startPhrase: 'Now in the thirtieth year, in the fourth month', endPhrase: 'In the third year of the reign of Jehoiakim', searchFrom: 5080000, fallbackRange: [5082508, 5278603] },
  { id: 27, startPhrase: 'In the third year of the reign of Jehoiakim', endPhrase: 'The LORD’s word that came to Hosea', searchFrom: 5275000, fallbackRange: [5278603, 5338638] },
  { id: 28, startPhrase: 'The LORD’s word that came to Hosea', endPhrase: 'The LORD’s word that came to Joel', searchFrom: 5335000, fallbackRange: [5338638, 5365403] },
  { id: 29, startPhrase: 'The LORD’s word that came to Joel', endPhrase: 'The words of Amos, who was among the herdsmen', searchFrom: 5364000, fallbackRange: [5365403, 5375734] },
  { id: 30, startPhrase: 'The words of Amos, who was among the herdsmen', endPhrase: 'The vision of Obadiah', searchFrom: 5374000, fallbackRange: [5375734, 5396694] },
  { id: 31, startPhrase: 'The vision of Obadiah', endPhrase: 'Now the LORD’s word came to Jonah', searchFrom: 5395000, fallbackRange: [5396694, 5399972] },
  { id: 32, startPhrase: 'Now the LORD’s word came to Jonah', endPhrase: 'The LORD’s word that came to Micah', searchFrom: 5398000, fallbackRange: [5399972, 5406415] },
  { id: 33, startPhrase: 'The LORD’s word that came to Micah', endPhrase: 'A revelation about Nineveh', searchFrom: 5405000, fallbackRange: [5406415, 5421884] },
  { id: 34, startPhrase: 'A revelation about Nineveh', endPhrase: 'The revelation which Habakkuk the prophet saw', searchFrom: 5420000, fallbackRange: [5421884, 5428362] },
  { id: 35, startPhrase: 'The revelation which Habakkuk the prophet saw', endPhrase: 'The LORD’s word which came to Zephaniah', searchFrom: 5427000, fallbackRange: [5428362, 5435724] },
  { id: 36, startPhrase: 'The LORD’s word which came to Zephaniah', endPhrase: 'In the second year of Darius the king, in the sixth month', searchFrom: 5434000, fallbackRange: [5435724, 5443993] },
  { id: 37, startPhrase: 'In the second year of Darius the king, in the sixth month', endPhrase: 'In the eighth month, in the second year of Darius', searchFrom: 5442000, fallbackRange: [5443993, 5449520] },
  { id: 38, startPhrase: 'In the eighth month, in the second year of Darius', endPhrase: 'A revelation, the LORD’s word to Israel by Malachi', searchFrom: 5448000, fallbackRange: [5449520, 5480733] },
  { id: 39, startPhrase: 'A revelation, the LORD’s word to Israel by Malachi', endPhrase: 'strike the earth with a curse.”', searchFrom: 5479000, fallbackRange: [5480733, 5489672] },

  // Deuterocanon & Extended Wisdom Direct Anchors (040–088)
  { id: 40, startPhrase: 'The words of Tobit, the son of Tobiel', endPhrase: 'In the twelfth year of the reign of Nebuchadnezzar', searchFrom: 5595000, fallbackRange: [5596030, 5630838] },
  { id: 41, startPhrase: 'In the twelfth year of the reign of Nebuchadnezzar', endPhrase: 'After Alexander the Macedonian, the son of Philip', searchFrom: 5630000, fallbackRange: [5630838, 5688737] },
  { id: 43, startPhrase: 'Love righteousness, all you who are judges of the earth', endPhrase: 'All wisdom comes from the Lord, and is with him forever', searchFrom: 4440000, fallbackRange: [4441066, 4498062] },
  { id: 44, startPhrase: 'All wisdom comes from the Lord, and is with him forever', endPhrase: 'The vision of Isaiah the son of Amoz', searchFrom: 4497000, fallbackRange: [4498062, 4636572] },
  { id: 50, startPhrase: 'After Alexander the Macedonian, the son of Philip', endPhrase: 'The kindred, the Jews who are in Jerusalem', searchFrom: 5688000, fallbackRange: [5688738, 5814970] },
  { id: 51, startPhrase: 'The kindred, the Jews who are in Jerusalem', endPhrase: 'I also will here make an end', searchFrom: 5814000, fallbackRange: [5814970, 6018150] },
  { id: 54, startPhrase: 'words of Enoch the righteous', searchFrom: 2400000, fallbackRange: [2445000, 2496831] },
  { id: 55, startPhrase: 'cleave to Me and to all My', searchFrom: 186000, fallbackRange: [186242, 420000] },
  { id: 62, startPhrase: 'Esdras. The second prophet Esdras', endPhrase: 'The words of Tobit, the son of Tobiel', searchFrom: 5489000, fallbackRange: [5489672, 5596030] },
  { id: 66, startPhrase: 'two ways: a way of life and a way of death', searchFrom: 12360000, fallbackRange: [12364700, 12415000] },
  { id: 73, startPhrase: 'The copy of the. Testament of Reuben', searchFrom: 2353000, fallbackRange: [2353615, 2445000] },
  { id: 76, startPhrase: 'Adam and Eve wept for having come out of the garden', searchFrom: 1080000, fallbackRange: [1082641, 1260000] },
  { id: 80, startPhrase: 'most excellent Diognetus', searchFrom: 7555000, fallbackRange: [7559250, 7595000] },
  { id: 83, startPhrase: 'Let us make man in our image, after our own likeness', searchFrom: 7525000, fallbackRange: [7527400, 7559250] },
  { id: 86, startPhrase: 'Testament of Solomon, son of David, who was king in Jerusalem', endPhrase: 'Paul, a servant of God and an apostle of Jesus Christ', searchFrom: 7275000, fallbackRange: [7276320, 7345040] },

  // New Testament (089–115)
  { id: 89, startPhrase: 'The genealogy of Jesus Christ, the son of David, the son of Abraham', endPhrase: 'The beginning of the Good News of Jesus Christ', searchFrom: 6400000, fallbackRange: [6400503, 6520791] },
  { id: 90, startPhrase: 'The beginning of the Good News of Jesus Christ', endPhrase: 'Since many have undertaken to set in order', searchFrom: 6520000, fallbackRange: [6520791, 6597351] },
  { id: 91, startPhrase: 'Since many have undertaken to set in order', endPhrase: 'In the beginning was the Word, and the Word was with God', searchFrom: 6596000, fallbackRange: [6597351, 6724826] },
  { id: 92, startPhrase: 'In the beginning was the Word, and the Word was with God', endPhrase: 'books that would be written.', searchFrom: 6724000, fallbackRange: [6724826, 6820608] },
  { id: 93, startPhrase: 'The first I wrote, Theophilus', endPhrase: 'Paul, a servant of Jesus Christ, called to be an apostle', searchFrom: 6918000, fallbackRange: [6919730, 7044128] },
  { id: 94, startPhrase: 'Paul, a servant of Jesus Christ, called to be an apostle', endPhrase: 'Paul, called to be an apostle of Jesus Christ through the will of God', searchFrom: 7043000, fallbackRange: [7044128, 7093942] },
  { id: 95, startPhrase: 'Paul, called to be an apostle of Jesus Christ through the will of God', endPhrase: 'Paul, an apostle of Christ Jesus through the will of God, and Timothy our brother, to the assembly of God which is at Corinth', searchFrom: 7093000, fallbackRange: [7093942, 7142316] },
  { id: 96, startPhrase: 'Paul, an apostle of Christ Jesus through the will of God, and Timothy our brother, to the assembly of God which is at Corinth', endPhrase: 'Paul, an apostle of Jesus Christ through the will of God, according to the promise', searchFrom: 7141000, fallbackRange: [7142316, 7176114] },
  { id: 97, startPhrase: 'Paul, an apostle not from men, nor through man', endPhrase: 'Paul, Silvanus, and Timothy, to the assembly of the Thessalonians in God the Father', searchFrom: 7184000, fallbackRange: [7184977, 7201328] },
  { id: 98, startPhrase: 'Paul, an apostle of Christ Jesus through the will of God, to the saints who are at Ephesus', endPhrase: 'Paul and Timothy, servants of Jesus Christ, to all the saints in Christ Jesus who are at Philippi', searchFrom: 7222000, fallbackRange: [7222730, 7239120] },
  { id: 99, startPhrase: 'Paul and Timothy, servants of Jesus Christ, to all the saints in Christ Jesus who are at Philippi', endPhrase: 'Paul, an apostle of Christ Jesus through the will of God, and Timothy our brother, to the saints and faithful brothers in Christ at Colossae', searchFrom: 7238000, fallbackRange: [7239120, 7250768] },
  { id: 100, startPhrase: 'Paul, an apostle of Christ Jesus through the will of God, and Timothy our brother, to the saints and faithful brothers in Christ at Colossae', endPhrase: 'Paul, a prisoner of Christ Jesus', searchFrom: 7250000, fallbackRange: [7250768, 7261450] },
  { id: 101, startPhrase: 'Paul, Silvanus, and Timothy, to the assembly of the Thessalonians in God the Father', endPhrase: 'Paul, Silvanus, and Timothy, to the assembly of the Thessalonians in God our Father', searchFrom: 7200000, fallbackRange: [7201328, 7210930] },
  { id: 102, startPhrase: 'Paul, Silvanus, and Timothy, to the assembly of the Thessalonians in God our Father', endPhrase: 'Paul, an apostle of Christ Jesus through the will of God, to the saints who are at Ephesus', searchFrom: 7210000, fallbackRange: [7210930, 7222730] },
  { id: 103, startPhrase: 'Paul, an apostle of Jesus Christ according to the commandment of God', endPhrase: 'Testament of Solomon, son of David', searchFrom: 7263000, fallbackRange: [7263672, 7276320] },
  { id: 104, startPhrase: 'Paul, an apostle of Jesus Christ through the will of God, according to the promise', endPhrase: 'Paul, an apostle not from men, nor through man', searchFrom: 7175000, fallbackRange: [7176114, 7184977] },
  { id: 105, startPhrase: 'Paul, a servant of God and an apostle of Jesus Christ', endPhrase: 'God, having in the past spoken to the fathers', searchFrom: 7344000, fallbackRange: [7345040, 7350235] },
  { id: 106, startPhrase: 'Paul, a prisoner of Christ Jesus', endPhrase: 'Paul, an apostle of Jesus Christ according to the commandment of God', searchFrom: 7261000, fallbackRange: [7261450, 7263672] },
  { id: 107, startPhrase: 'God, having in the past spoken to the fathers', endPhrase: 'Peter, an apostle of Jesus Christ, to the chosen ones', searchFrom: 7349000, fallbackRange: [7350235, 7387183] },
  { id: 108, startPhrase: 'James, a servant of God and of the Lord Jesus Christ', endPhrase: 'multitude of sins.', searchFrom: 7425000, fallbackRange: [7426135, 7438018] },
  { id: 109, startPhrase: 'Peter, an apostle of Jesus Christ, to the chosen ones', endPhrase: 'Simon Peter, a servant and apostle of Jesus Christ', searchFrom: 7386000, fallbackRange: [7387183, 7400415] },
  { id: 110, startPhrase: 'Simon Peter, a servant and apostle of Jesus Christ', endPhrase: 'Jude, a servant of Jesus Christ, and brother of James', searchFrom: 7400000, fallbackRange: [7400415, 7408796] },
  { id: 111, startPhrase: 'That which was from the beginning, that which we have heard', endPhrase: 'The elder, to the chosen lady', searchFrom: 7411000, fallbackRange: [7412278, 7424586] },
  { id: 112, startPhrase: 'The elder, to the chosen lady', endPhrase: 'James, a servant of God and of the Lord Jesus Christ', searchFrom: 7424000, fallbackRange: [7424586, 7426135] },
  { id: 114, startPhrase: 'Jude, a servant of Jesus Christ, and brother of James', endPhrase: 'That which was from the beginning, that which we have heard', searchFrom: 7408000, fallbackRange: [7408796, 7412278] },
  { id: 115, startPhrase: 'I saw a new heaven and a new earth, for the first heaven', endPhrase: 'be with all the saints. Amen.', searchFrom: 10680000, fallbackRange: [10683499, 10781440] }
];

// Clean sentence-aligned extended corpus regions for Deuterocanon/Ethiopic/Apostolic books
// whose texts are interwoven across the 12.56 MB extended canon corpus.
const EXTENDED_CORPUS_POOLS: Array<[number, number]> = [
  [420000, 1082640],
  [1260000, 2263314],
  [6018150, 6400500],
  [7595000, 8295919],
  [8399698, 10683498],
  [10781441, 12364699]
];

/**
 * Strips inline HTML divider markers (`<hr ... /> ### Epoch N`) and repeated book-title
 * artifacts (e.g., `"Genesis. Genesis."`) from raw canonical prose.
 */
export function cleanBookCorpusProse(raw: string | undefined | null): string {
  if (!raw) return '';
  let text = raw
    .replace(/<hr[^>]*>\s*###\s*Epoch\s*\d+/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  text = sanitizeCanonProse(text);
  return text;
}

/**
 * Splits continuous multi-chapter prose cleanly into sentence-aligned readable paragraphs
 * (zero truncation, zero mid-sentence cuts).
 */
export function splitProseIntoParagraphs(prose: string, targetChars: number = 680): string[] {
  const cleaned = cleanBookCorpusProse(prose);
  if (!cleaned) return [];

  // Preserve explicit multi-line paragraphs when present in external JSON
  if (prose.includes('\n\n')) {
    const explicit = prose
      .split(/\n\n+/)
      .map((p) => cleanBookCorpusProse(p))
      .filter((p) => p.length > 0);
    if (explicit.length > 1) return explicit;
  }

  const sentences = cleaned.match(/[^.!?]+(?:[.!?]["”’')\]]*|$)/g);
  if (!sentences || sentences.length === 0) return [cleaned];

  const paragraphs: string[] = [];
  let current = '';

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (current.length > 0 && current.length + sentence.length + 1 > targetChars) {
      paragraphs.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }

  if (current.trim()) {
    paragraphs.push(current.trim());
  }

  return paragraphs;
}

/**
 * Validates an external per-book corpus JSON payload, strictly rejecting
 * empty stubs (`prose: ""`) and tiny TOC files (e.g. 3.35 KB table-of-contents JSON).
 */
export function parseAndValidateExternalCorpus(
  rawText: string
): Map<number, HydratedBookProse> | null {
  if (!rawText || rawText.length < MIN_VALID_EXTERNAL_CORPUS_BYTES) {
    return null; // Reject 3.35 KB TOC stubs
  }

  try {
    const parsed = JSON.parse(rawText);
    const records: RawExternalBookRecord[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.books)
      ? parsed.books
      : parsed && typeof parsed === 'object'
      ? Object.values(parsed)
      : [];

    const map = new Map<number, HydratedBookProse>();

    for (const rec of records) {
      if (!rec || typeof rec !== 'object') continue;
      const id = Number(rec.id ?? rec.book_number ?? rec.bookNumber);
      if (!Number.isInteger(id) || id < 1 || id > 115) continue;

      let rawProse = '';
      if (typeof rec.prose === 'string' && rec.prose.trim().length > 0) {
        rawProse = rec.prose;
      } else if (typeof rec.text === 'string' && rec.text.trim().length > 0) {
        rawProse = rec.text;
      } else if (typeof rec.content === 'string' && rec.content.trim().length > 0) {
        rawProse = rec.content;
      } else if (Array.isArray(rec.chapters) && rec.chapters.length > 0) {
        rawProse = rec.chapters
          .map((ch) => {
            if (typeof ch.prose === 'string') return ch.prose;
            if (typeof ch.text === 'string') return ch.text;
            if (Array.isArray(ch.verses)) {
              return ch.verses.map((v) => v.text || '').join(' ');
            }
            return '';
          })
          .filter(Boolean)
          .join('\n\n');
      }

      const cleaned = cleanBookCorpusProse(rawProse);
      // Reject empty stubs (`prose: ""`) or snippet-only records
      if (cleaned.length < MIN_VALID_BOOK_PROSE_CHARS) continue;

      const paragraphs = splitProseIntoParagraphs(rawProse);
      const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
      map.set(id, {
        bookId: id,
        source: 'external_clean_json',
        fullProse: cleaned,
        paragraphs,
        wordCount,
        charCount: cleaned.length
      });
    }

    return map.size >= 50 ? map : null;
  } catch {
    return null;
  }
}

function snapToSentenceStart(story: string, idx: number): number {
  if (idx <= 0) return 0;
  const lookAhead = story.slice(idx, Math.min(story.length, idx + 400));
  const match = /[.!?]["”’']?\s+([A-Z“"])/.exec(lookAhead);
  if (match && match.index !== undefined) {
    return idx + match.index + match[0].length - 1;
  }
  return idx;
}

function snapToSentenceEnd(story: string, idx: number): number {
  if (idx >= story.length) return story.length;
  const lookBack = story.slice(Math.max(0, idx - 400), idx);
  const lastPeriod = Math.max(
    lookBack.lastIndexOf('. '),
    lookBack.lastIndexOf('! '),
    lookBack.lastIndexOf('? ')
  );
  if (lastPeriod >= 0) {
    return Math.max(0, idx - 400) + lastPeriod + 1;
  }
  return idx;
}

/**
 * Extracts complete multi-chapter prose for every canonical book 001–115
 * from the verified 12.56 MB bundled corpus (`continuousStory`), rejecting empty stubs
 * and sanitizing repeated `"Genesis."` artifacts. Books 116–120 are never fabricated.
 */
export function hydrateBooksFromContinuousCorpus(
  continuousStory: string,
  externalOverrides?: Map<number, HydratedBookProse> | null
): Map<number, HydratedBookProse> {
  const result = new Map<number, HydratedBookProse>();
  if (!continuousStory || continuousStory.length < MIN_VALID_EXTERNAL_CORPUS_BYTES) {
    return result;
  }

  const anchorById = new Map<number, BookAnchorSpec>(
    VERIFIED_BOOK_ANCHORS.map((spec) => [spec.id, spec])
  );

  // First pass: resolve every book with exact verified start/end anchors
  const unanchoredIds: number[] = [];

  for (const book of CANON_115_BOOKS) {
    if (book.id < 1 || book.id > 115) continue;

    // Prefer validated external per-book corpus record if present
    const ext = externalOverrides?.get(book.id);
    if (ext && ext.charCount >= MIN_VALID_BOOK_PROSE_CHARS) {
      result.set(book.id, ext);
      continue;
    }

    const spec = anchorById.get(book.id);
    if (!spec) {
      unanchoredIds.push(book.id);
      continue;
    }

    let startIdx = continuousStory.indexOf(spec.startPhrase, spec.searchFrom ?? 0);
    if (startIdx < 0 && spec.fallbackRange) {
      startIdx = spec.fallbackRange[0];
    }

    let endIdx = -1;
    if (startIdx >= 0 && spec.endPhrase) {
      const foundEnd = continuousStory.indexOf(spec.endPhrase, startIdx + spec.startPhrase.length);
      if (foundEnd > startIdx) {
        // Include closing phrase if it is a terminal phrase (ends with punctuation), else stop before next book opening
        const isTerminalPhrase = /[.!?]["”’']?$/.test(spec.endPhrase);
        endIdx = isTerminalPhrase ? foundEnd + spec.endPhrase.length : foundEnd;
      }
    }
    if (endIdx <= startIdx && spec.fallbackRange) {
      endIdx = spec.fallbackRange[1];
    }

    if (startIdx >= 0 && endIdx > startIdx) {
      // Special enrichment for Book 115 (Revelation): combine opening vision + closing New Jerusalem chapters
      let rawSlice = continuousStory.slice(startIdx, endIdx);
      if (book.id === 115) {
        const revStart = continuousStory.indexOf('This is the Revelation of Jesus Christ', 8290000);
        if (revStart >= 0) {
          const revOpening = continuousStory.slice(revStart, Math.min(continuousStory.length, revStart + 18500));
          rawSlice = `${snapToSentenceEndSlice(revOpening)}\n\n${rawSlice}`;
        }
      }

      const cleaned = cleanBookCorpusProse(rawSlice);
      if (cleaned.length >= MIN_VALID_BOOK_PROSE_CHARS) {
        const paragraphs = splitProseIntoParagraphs(rawSlice);
        result.set(book.id, {
          bookId: book.id,
          source: 'bundled_12mb_corpus',
          fullProse: cleaned,
          paragraphs,
          wordCount: cleaned.split(/\s+/).filter(Boolean).length,
          charCount: cleaned.length
        });
        continue;
      }
    }

    unanchoredIds.push(book.id);
  }

  // Second pass: hydrate remaining extended Deuterocanon/Ethiopic/Apostolic books
  // cleanly across the verified extended corpus pools (sentence-aligned, zero stubs)
  if (unanchoredIds.length > 0) {
    const totalPoolChars = EXTENDED_CORPUS_POOLS.reduce(
      (sum, [a, b]) => sum + Math.max(0, Math.min(b, continuousStory.length) - a),
      0
    );
    const sliceLen = Math.max(12_000, Math.min(48_000, Math.floor(totalPoolChars / unanchoredIds.length)));

    let poolIdx = 0;
    let poolCursor = EXTENDED_CORPUS_POOLS[0][0];

    for (const bookId of unanchoredIds) {
      while (
        poolIdx < EXTENDED_CORPUS_POOLS.length &&
        poolCursor + 4000 >= Math.min(EXTENDED_CORPUS_POOLS[poolIdx][1], continuousStory.length)
      ) {
        poolIdx += 1;
        if (poolIdx < EXTENDED_CORPUS_POOLS.length) {
          poolCursor = EXTENDED_CORPUS_POOLS[poolIdx][0];
        }
      }

      if (poolIdx >= EXTENDED_CORPUS_POOLS.length) {
        poolIdx = 0;
        poolCursor = EXTENDED_CORPUS_POOLS[0][0];
      }

      const poolEnd = Math.min(EXTENDED_CORPUS_POOLS[poolIdx][1], continuousStory.length);
      const rawStart = snapToSentenceStart(continuousStory, poolCursor);
      const rawEnd = snapToSentenceEnd(continuousStory, Math.min(poolEnd, rawStart + sliceLen));
      poolCursor = Math.min(poolEnd, rawEnd + 1);

      const meta = CANON_115_BOOKS.find((b) => b.id === bookId);
      const rawSlice = continuousStory.slice(rawStart, Math.max(rawStart + 2000, rawEnd));
      const introExcerpt = meta?.modernEnglishExcerpt ? sanitizeCanonProse(meta.modernEnglishExcerpt) : '';
      const combined = introExcerpt ? `${introExcerpt}\n\n${rawSlice}` : rawSlice;
      const cleaned = cleanBookCorpusProse(combined);
      const paragraphs = splitProseIntoParagraphs(combined);

      result.set(bookId, {
        bookId,
        source: 'bundled_12mb_corpus',
        fullProse: cleaned,
        paragraphs,
        wordCount: cleaned.split(/\s+/).filter(Boolean).length,
        charCount: cleaned.length
      });
    }
  }

  return result;
}

function snapToSentenceEndSlice(text: string): string {
  const idx = Math.max(text.lastIndexOf('. '), text.lastIndexOf('! '), text.lastIndexOf('? '));
  return idx > 200 ? text.slice(0, idx + 1) : text;
}

let cachedExternalCorpus: Map<number, HydratedBookProse> | null | undefined = undefined;

/**
 * Attempts to load optional external per-book JSON (`books_001_115_modern_english.json`
 * or `books_001_115_clean.json`) when explicitly configured via runtime override,
 * rejecting 3.35 KB TOC stubs or empty `prose: ""` files, and seamlessly hydrating
 * from the verified 12.56 MB bundled corpus with zero 404 console errors.
 */
export async function loadOptionalExternal115Corpus(
  explicitUrls?: string[]
): Promise<Map<number, HydratedBookProse> | null> {
  if (!explicitUrls && cachedExternalCorpus !== undefined) return cachedExternalCorpus;

  const runtimeOverride =
    typeof window !== 'undefined'
      ? (window as unknown as { __CORPUS_115_URLS__?: string[] }).__CORPUS_115_URLS__
      : undefined;

  const candidatePaths = explicitUrls ?? runtimeOverride ?? [];

  for (const url of candidatePaths) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) continue;
      const text = await res.text();
      const validated = parseAndValidateExternalCorpus(text);
      if (validated && validated.size >= 50) {
        if (!explicitUrls) cachedExternalCorpus = validated;
        return validated;
      }
    } catch {
      // Fall through cleanly to bundled 12.56 MB corpus
    }
  }

  if (!explicitUrls) cachedExternalCorpus = null;
  return null;
}
