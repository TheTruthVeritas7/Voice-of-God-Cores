import { StoryChunk, SearchMatch } from '../types/scripture';

/**
 * Sanitizes repeated word-echo artifacts such as "Genesis. Genesis.",
 * "Ruth. Ruth.", "Joel. Joel.", or "Word. Word." and normalizes whitespace.
 */
export function sanitizeScriptureText(text: string): string {
  if (!text) return '';

  let sanitized = text;

  // 1. Remove repeated word-echo artifacts: e.g. "Ruth. Ruth." -> "Ruth."
  sanitized = sanitized.replace(/\b([A-Za-z0-9]+)\.\s+\1\./g, '$1.');

  // 2. Remove case-insensitive repeated word-dot artifacts: e.g. "genesis. Genesis." -> "Genesis."
  sanitized = sanitized.replace(/\b([A-Za-z0-9]+)\.\s+([A-Za-z0-9]+)\./g, (match, p1, p2) => {
    if (p1.toLowerCase() === p2.toLowerCase()) {
      return p2 + '.';
    }
    return match;
  });

  // 3. Remove stuttered word repetitions: "the the" -> "the", "and and" -> "and"
  sanitized = sanitized.replace(/\b(the|and|from|in|that|with|for|to|of)\s+\1\b/gi, '$1');

  // 4. Normalize awkward spacing before punctuation: "word ." -> "word."
  sanitized = sanitized.replace(/\s+([.,;:!?])/g, '$1');

  // 5. Normalize multiple spaces
  sanitized = sanitized.replace(/[ \t]{2,}/g, ' ');

  return sanitized;
}

/**
 * Validates whether an Epoch boundary falls cleanly at a sentence end and new sentence start.
 * Per specification:
 * "Render subtle, thin blood-red (#8A0303) horizontal rule dividers with the epoch title
 * (Epochs 2 through 9 only—no divider before Epoch 1 since 'THE BEGINNING' opens it,
 * and no divider after Epoch 9 since 'THE END' closes it) ONLY IF the boundary falls cleanly
 * at a complete sentence ending and new sentence beginning. If an epoch boundary occurs
 * mid-sentence or interrupts prose flow, omit the divider automatically so narrative
 * rhythm remains seamless."
 */
export function shouldRenderEpochDivider(beforeText: string, afterText: string): boolean {
  if (!beforeText || !afterText) return false;

  const trimmedBefore = beforeText.trim();
  const trimmedAfter = afterText.trim();

  // Sentence ending check: ends with period, question mark, or exclamation mark (optional closing quote)
  const endsCleanly = /[.!?]['"”’]?$/.test(trimmedBefore);

  // Sentence beginning check: starts with capital letter, digit, or opening quotation
  const startsCleanly = /^[A-Z0-9“"‘'—]/.test(trimmedAfter);

  return endsCleanly && startsCleanly;
}

/**
 * Parses continuous story text containing embedded `<hr .../> ### Epoch N` markers,
 * verifies sentence boundary conditions for epoch dividers, and splits text into
 * natural paragraph chunks for smooth browser rendering and search match jumping.
 */
export function parseAndChunkContinuousStory(
  rawContinuousStory: string,
  wordsPerChunk: number = 120
): StoryChunk[] {
  if (!rawContinuousStory) return [];

  // Match: <hr style="..." /> ### Epoch N
  // or <hr ... /> ### Epoch N
  const epochMarkerRegex = /<hr[^>]*\/>\s*###\s*Epoch\s*(\d+)/gi;

  const rawSegments: { text: string; epochNumber: number; isDividerEligibleAtStart: boolean }[] = [];
  let lastIndex = 0;
  let currentEpoch = 1;
  let nextEpochDividerEligible = false;
  let match: RegExpExecArray | null;

  while ((match = epochMarkerRegex.exec(rawContinuousStory)) !== null) {
    const segmentText = rawContinuousStory.slice(lastIndex, match.index);
    const nextEpochNum = parseInt(match[1], 10);
    const afterMatchText = rawContinuousStory.slice(match.index + match[0].length, match.index + match[0].length + 100);

    // Check sentence boundary
    const canRenderDivider = shouldRenderEpochDivider(segmentText, afterMatchText);

    rawSegments.push({
      text: segmentText,
      epochNumber: currentEpoch,
      isDividerEligibleAtStart: nextEpochDividerEligible
    });

    currentEpoch = nextEpochNum;
    nextEpochDividerEligible = canRenderDivider;
    lastIndex = match.index + match[0].length;
  }

  // Push remaining text after final epoch marker
  if (lastIndex < rawContinuousStory.length) {
    rawSegments.push({
      text: rawContinuousStory.slice(lastIndex),
      epochNumber: currentEpoch,
      isDividerEligibleAtStart: nextEpochDividerEligible
    });
  }

  const chunks: StoryChunk[] = [];
  let chunkId = 0;

  for (let sIdx = 0; sIdx < rawSegments.length; sIdx++) {
    const segment = rawSegments[sIdx];
    const cleanSegment = sanitizeScriptureText(segment.text);
    if (!cleanSegment.trim()) continue;

    // Split segment into sentences
    // Match sentence terminators followed by whitespace or quote
    const sentences = cleanSegment.match(/[^.!?]+[.!?]+['"”’]?(\s+|$)|[^.!?]+$/g) || [cleanSegment];

    let currentParagraphSentences: string[] = [];
    let currentWordCount = 0;
    let isFirstInSegment = true;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      if (!sentence) continue;

      const sentenceWords = sentence.split(/\s+/).length;
      currentParagraphSentences.push(sentence);
      currentWordCount += sentenceWords;

      // When target words reached or final sentence in segment
      if (currentWordCount >= wordsPerChunk || i === sentences.length - 1) {
        const paragraphText = currentParagraphSentences.join(' ');
        chunks.push({
          id: chunkId++,
          text: paragraphText,
          epochNumber: segment.epochNumber,
          isEpochStart: isFirstInSegment,
          // Only show divider for Epochs 2 through 9 if boundary is clean
          renderEpochDivider: isFirstInSegment && segment.epochNumber >= 2 && segment.epochNumber <= 9 && segment.isDividerEligibleAtStart
        });

        isFirstInSegment = false;
        currentParagraphSentences = [];
        currentWordCount = 0;
      }
    }
  }

  return chunks;
}

/**
 * Searches across chunks and returns match offsets and snippets
 */
export function searchScripture(chunks: StoryChunk[], query: string): SearchMatch[] {
  if (!query || !query.trim()) return [];

  const trimmed = query.trim();
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'gi');
  const results: SearchMatch[] = [];

  let matchIndex = 0;

  for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
    const chunk = chunks[cIdx];
    let m: RegExpExecArray | null;
    while ((m = regex.exec(chunk.text)) !== null) {
      const start = Math.max(0, m.index - 40);
      const end = Math.min(chunk.text.length, m.index + m[0].length + 40);
      const snippet = (start > 0 ? '...' : '') + chunk.text.slice(start, end) + (end < chunk.text.length ? '...' : '');

      results.push({
        chunkIndex: cIdx,
        offset: m.index,
        length: m[0].length,
        snippet,
        matchIndex: matchIndex++
      });
    }
  }

  return results;
}
