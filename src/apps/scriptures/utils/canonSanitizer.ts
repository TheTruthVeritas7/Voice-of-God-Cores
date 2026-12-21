/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Sanitizes canonical modern English prose at load and parse time.
 * Strips repeated trailing title artifacts (e.g. repeated "Genesis. Genesis. Genesis...")
 * and any dangling title echo loops.
 */
export function sanitizeCanonProse(text: string | undefined | null): string {
  if (!text) return '';
  let sanitized = text.trim();

  // Strip repeated "Genesis. Genesis." artifacts anywhere in the prose
  sanitized = sanitized.replace(/(?:\bGenesis\.\s*){2,}/gi, '');
  // Strip trailing repeated "Genesis. Genesis. Genesis..." artifacts
  sanitized = sanitized.replace(/(?:\bGenesis\.?\s*){2,}$/gi, '');
  sanitized = sanitized.replace(/(?:Genesis\.\s*)+$/gi, '');

  // Strip any trailing repetitions of any canonical book title
  const canonicalTitles = [
    'Genesis',
    'Exodus',
    'Leviticus',
    'Numbers',
    'Deuteronomy',
    'Joshua',
    'Judges',
    'Ruth',
    'Samuel',
    'Kings',
    'Chronicles',
    'Ezra',
    'Nehemiah',
    'Esther',
    'Job',
    'Psalms',
    'Proverbs',
    'Ecclesiastes',
    'Song of Solomon',
    'Isaiah',
    'Jeremiah',
    'Lamentations',
    'Ezekiel',
    'Daniel',
    'Hosea',
    'Joel',
    'Amos',
    'Obadiah',
    'Jonah',
    'Micah',
    'Nahum',
    'Habakkuk',
    'Zephaniah',
    'Haggai',
    'Zechariah',
    'Malachi',
    'Matthew',
    'Mark',
    'Luke',
    'John',
    'Acts',
    'Romans',
    'Corinthians',
    'Galatians',
    'Ephesians',
    'Philippians',
    'Colossians',
    'Thessalonians',
    'Timothy',
    'Titus',
    'Philemon',
    'Hebrews',
    'James',
    'Peter',
    'Jude',
    'Revelation'
  ];

  const titlePattern = new RegExp(
    `(?:\\b(?:${canonicalTitles.join('|')})\\.?\\s*){2,}$`,
    'gi'
  );
  sanitized = sanitized.replace(titlePattern, '');

  return sanitized.trim();
}
