import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeScriptureText,
  shouldRenderEpochDivider,
  parseAndChunkContinuousStory,
  searchScripture
} from './textProcessing';

test('sanitizeScriptureText strips repeated word-echo artifacts', () => {
  const input = "Genesis. Genesis. In the beginning. Ruth. Ruth. Esau went forth.";
  const result = sanitizeScriptureText(input);
  assert.equal(result.includes("Genesis. Genesis."), false);
  assert.equal(result.includes("Ruth. Ruth."), false);
  assert.match(result, /Genesis\./);
  assert.match(result, /Ruth\./);
});

test('sanitizeScriptureText normalizes duplicate words and awkward punctuation spaces', () => {
  const input = "And the the word was with God . Esau said to to Jacob .";
  const result = sanitizeScriptureText(input);
  assert.equal(result.includes("the the"), false);
  assert.equal(result.includes("God ."), false);
  assert.match(result, /God\./);
});

test('shouldRenderEpochDivider requires complete sentence ending and starting', () => {
  // Clean sentence ending and clean new sentence start
  assert.equal(
    shouldRenderEpochDivider(
      "Blessed be the name of the Lord.",
      "In those days there was peace."
    ),
    true
  );

  // Ending with quote
  assert.equal(
    shouldRenderEpochDivider(
      "He said, “Peace be with you.”",
      "Then they rejoiced."
    ),
    true
  );

  // Incomplete sentence ending (comma or mid-sentence)
  assert.equal(
    shouldRenderEpochDivider(
      "and while they were walking,",
      "they saw a great light."
    ),
    false
  );

  // Mid-sentence continuation (starts with lowercase)
  assert.equal(
    shouldRenderEpochDivider(
      "The prophet spoke.",
      "and the people listened."
    ),
    false
  );
});

test('parseAndChunkContinuousStory handles epoch dividers and chunking', () => {
  const sample = `The light shone in the darkness. <hr style="border: none;" /> ### Epoch 2 And God spoke to Moses. He gave them the commandments.`;
  const chunks = parseAndChunkContinuousStory(sample, 5);

  assert.ok(chunks.length >= 2);
  const epoch2Chunk = chunks.find(c => c.epochNumber === 2);
  assert.ok(epoch2Chunk);
  assert.equal(epoch2Chunk.isEpochStart, true);
  assert.equal(epoch2Chunk.renderEpochDivider, true);
});

test('searchScripture finds matches and returns correct index snippets', () => {
  const sampleChunks = [
    { id: 0, text: 'In the beginning God created the heavens and the earth.' },
    { id: 1, text: 'The earth was without form and void. Darkness was upon the deep.' },
    { id: 2, text: 'God said, Let there be light: and there was light.' }
  ];

  const matches = searchScripture(sampleChunks, 'earth');
  assert.equal(matches.length, 2);
  assert.equal(matches[0].chunkIndex, 0);
  assert.equal(matches[1].chunkIndex, 1);
  assert.equal(matches[0].matchIndex, 0);
  assert.equal(matches[1].matchIndex, 1);
});
