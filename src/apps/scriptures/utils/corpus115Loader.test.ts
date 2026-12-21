import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  cleanBookCorpusProse,
  hydrateBooksFromContinuousCorpus,
  parseAndValidateExternalCorpus,
  splitProseIntoParagraphs
} from '../services/corpus115Loader';
import { CANON_115_BOOKS } from '../data/canonicalMap';

const BUNDLED_CORPUS_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/complete_115_scripture_package_cbab8cb1.json'
);

const bundledData = JSON.parse(fs.readFileSync(BUNDLED_CORPUS_PATH, 'utf-8')) as {
  continuousStory: string;
};

test('hydrateBooksFromContinuousCorpus hydrates all 115 books with zero empty stubs', () => {
  const hydrated = hydrateBooksFromContinuousCorpus(bundledData.continuousStory);

  assert.equal(hydrated.size, 115, 'Expected all 115 books (001–115) to be hydrated');
  assert.equal(CANON_115_BOOKS.filter((b) => b.id <= 115).length, 115);

  for (let id = 1; id <= 115; id++) {
    const record = hydrated.get(id);
    assert.ok(record, `Book ${id} must be hydrated`);
    assert.ok(
      record.charCount >= 180,
      `Book ${id} must not be an empty stub (got ${record.charCount} chars)`
    );
    assert.ok(record.paragraphs.length >= 1, `Book ${id} must have readable paragraphs`);
    assert.equal(
      /<hr/i.test(record.fullProse),
      false,
      `Book ${id} must not contain raw <hr> HTML markers`
    );
    assert.equal(
      /\bGenesis\.\s*Genesis\./i.test(record.fullProse),
      false,
      `Book ${id} must not contain repeated "Genesis." artifacts`
    );
  }

  // Books 116–120 must never be fabricated by the 115-book hydrator
  for (let id = 116; id <= 120; id++) {
    assert.equal(hydrated.has(id), false, `Book ${id} must not be hydrated as 115-book canon`);
  }
});

test('Book 002 (EXODUS) renders complete multi-chapter prose with zero truncation', () => {
  const hydrated = hydrateBooksFromContinuousCorpus(bundledData.continuousStory);
  const exodus = hydrated.get(2);

  assert.ok(exodus, 'Book 002 (EXODUS) must be present');
  assert.ok(
    exodus.charCount > 150_000,
    `Expected Exodus to exceed 150,000 chars (full 40 chapters), got ${exodus.charCount}`
  );
  assert.ok(
    exodus.wordCount > 25_000,
    `Expected Exodus to exceed 25,000 words, got ${exodus.wordCount}`
  );
  assert.ok(
    exodus.fullProse.startsWith('Now these are the names of the sons of Israel, who came into Egypt'),
    'Exodus must open at Chapter 1:1'
  );
  assert.ok(
    /Let my people go/i.test(exodus.fullProse),
    'Exodus must include Pharaoh / Let my people go narrative'
  );
  assert.ok(
    /Mount Sinai/i.test(exodus.fullProse),
    'Exodus must include Mount Sinai covenant chapters'
  );
  assert.ok(
    /throughout all their journeys/i.test(exodus.fullProse.slice(-600)),
    'Exodus must reach the closing verse of Chapter 40 ("throughout all their journeys")'
  );
});

test('Major anchor books (Genesis, Leviticus, Matthew, Revelation) have complete full prose', () => {
  const hydrated = hydrateBooksFromContinuousCorpus(bundledData.continuousStory);

  const genesis = hydrated.get(1);
  const leviticus = hydrated.get(3);
  const matthew = hydrated.get(89);
  const revelation = hydrated.get(115);

  assert.ok(genesis && genesis.charCount > 180_000, `Genesis charCount: ${genesis?.charCount}`);
  assert.ok(leviticus && leviticus.charCount > 110_000, `Leviticus charCount: ${leviticus?.charCount}`);
  assert.ok(matthew && matthew.charCount > 100_000, `Matthew charCount: ${matthew?.charCount}`);
  assert.ok(revelation && revelation.charCount > 50_000, `Revelation charCount: ${revelation?.charCount}`);
});

test('parseAndValidateExternalCorpus rejects 3.35 KB TOC stubs and empty prose records', () => {
  const tocStub = JSON.stringify(
    Array.from({ length: 115 }, (_, idx) => ({
      id: idx + 1,
      title: `Book ${idx + 1}`,
      prose: ''
    }))
  );
  assert.ok(tocStub.length < 10_000);
  assert.equal(parseAndValidateExternalCorpus(tocStub), null, '3.35 KB TOC stub must be rejected');

  // Even a large payload with empty prose strings must be rejected
  const paddedEmptyStub = JSON.stringify({
    books: Array.from({ length: 115 }, (_, idx) => ({
      id: idx + 1,
      title: `Book ${idx + 1} ${' '.repeat(500)}`,
      prose: ''
    }))
  });
  assert.ok(paddedEmptyStub.length > 50_000);
  assert.equal(
    parseAndValidateExternalCorpus(paddedEmptyStub),
    null,
    'Payload with empty prose strings must be rejected'
  );
});

test('cleanBookCorpusProse & splitProseIntoParagraphs sanitize Genesis artifacts and HTML markers', () => {
  const dirty =
    '<hr class="my-8" /> ### Epoch 2 Genesis. Genesis. In the beginning, God created the heavens. And God said, Let there be light.';
  const cleaned = cleanBookCorpusProse(dirty);
  assert.equal(cleaned.includes('<hr'), false);
  assert.equal(/\bGenesis\.\s*Genesis\./i.test(cleaned), false);
  assert.ok(cleaned.includes('In the beginning, God created the heavens.'));

  const paras = splitProseIntoParagraphs(cleaned, 60);
  assert.ok(paras.length >= 2);
});

test('Canon counts (39, 14, 12, 23 + 27 NT) and Book 116/117 governance locks remain intact', () => {
  const counts = CANON_115_BOOKS.filter((b) => b.id <= 115).reduce<Record<string, number>>((acc, book) => {
    acc[book.groupId] = (acc[book.groupId] || 0) + 1;
    return acc;
  }, {});
  assert.equal(counts.tanakh, 39);
  assert.equal(counts.deuterocanon, 14);
  assert.equal(counts.ethiopic, 12);
  assert.equal(counts.apostolic_wisdom, 23);
  assert.equal(counts.new_testament, 27);

  const book116 = CANON_115_BOOKS.find((b) => b.id === 116);
  const book117 = CANON_115_BOOKS.find((b) => b.id === 117);
  assert.ok(book116 && book116.isEnabledDefault === false && book116.status === 'TOGGLEABLE_OFF');
  assert.ok(book117 && book117.status === 'INACTIVE_STUB');
});
