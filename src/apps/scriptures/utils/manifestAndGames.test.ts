import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCanonProse } from './canonSanitizer';
import fs from 'node:fs';
import path from 'node:path';

test('sanitizeCanonProse strips trailing Genesis repeated artifacts', () => {
  const dirty = 'In the beginning God created the heaven and the earth. Genesis. Genesis. Genesis. Genesis.';
  const cleaned = sanitizeCanonProse(dirty);
  assert.equal(cleaned, 'In the beginning God created the heaven and the earth.');
});

test('sanitizeCanonProse handles empty or null gracefully', () => {
  assert.equal(sanitizeCanonProse(''), '');
  assert.equal(sanitizeCanonProse(null), '');
  assert.equal(sanitizeCanonProse(undefined), '');
});

test('sanitizeCanonProse preserves legitimate internal occurrences of titles', () => {
  const legitimate = 'According to the account in Genesis, the light was separated from the darkness.';
  const cleaned = sanitizeCanonProse(legitimate);
  assert.equal(cleaned, legitimate);
});

test('sanitizeCanonProse strips trailing repetitions of multiple book names', () => {
  const dirtyExodus = 'And the children of Israel went out. Exodus. Exodus. Exodus.';
  assert.equal(sanitizeCanonProse(dirtyExodus), 'And the children of Israel went out.');

  const dirtyRevelation = 'Amen. Even so, come, Lord Jesus. Revelation. Revelation.';
  assert.equal(sanitizeCanonProse(dirtyRevelation), 'Amen. Even so, come, Lord Jesus.');
});

test('manifests exist and contain exact verified pool counts', () => {
  const kidsManifestPath = path.resolve('public/kids_mode_manifest.json');
  const adultManifestPath = path.resolve('public/adult_mode_manifest.json');
  const gamesManifestPath = path.resolve('public/games_manifest.json');

  assert.ok(fs.existsSync(kidsManifestPath), 'kids_mode_manifest.json exists');
  assert.ok(fs.existsSync(adultManifestPath), 'adult_mode_manifest.json exists');
  assert.ok(fs.existsSync(gamesManifestPath), 'games_manifest.json exists');

  const kidsData = JSON.parse(fs.readFileSync(kidsManifestPath, 'utf8'));
  const adultData = JSON.parse(fs.readFileSync(adultManifestPath, 'utf8'));
  const gamesData = JSON.parse(fs.readFileSync(gamesManifestPath, 'utf8'));

  // Kids Mode Verified Counts in manifest and games_manifest
  assert.equal(kidsData.pools.sliding_puzzles, 1050, 'Kids sliding puzzles pool must be 1,050');
  assert.equal(kidsData.pools.memory_match_pairs, 1050, 'Kids memory match pool must be 1,050');
  assert.equal(kidsData.pools.coloring_studio_pages, 1661, 'Kids coloring studio pool must be 1,661');
  assert.equal(kidsData.pools.recommended_grid, '3x3', 'Kids recommended grid must be 3x3');
  assert.equal(kidsData.counts.scenes, 495, 'Kids scenes count must be 495');
  assert.equal(kidsData.counts.coloring_pages, 495, 'Kids coloring pages count must be 495');
  assert.equal(kidsData.counts.thumbnails, 495, 'Kids thumbnails count must be 495');
  assert.equal(kidsData.assets?.length, 495, 'Kids assets array must have 495 items');
  assert.equal(kidsData.story_planners?.length, 30, 'Kids story planners must have 30 items');

  // Kids category breakdown (creation, noah, maps, characters, general_scenes)
  const kidsCategories = kidsData.assets.reduce((acc: Record<string, number>, item: { category: string }) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  assert.equal(kidsCategories['creation'], 50, 'Kids Creation count must be 50');
  assert.equal(kidsCategories['noah'], 26, 'Kids Noah count must be 26');
  assert.equal(kidsCategories['maps'], 89, 'Kids Maps count must be 89');
  assert.equal(kidsCategories['characters'], 30, 'Kids Characters count must be 30');
  assert.equal(kidsCategories['general_scenes'], 300, 'Kids General Scenes count must be 300');

  // Adult Mode Verified Counts in manifest and games_manifest
  assert.equal(adultData.pools.sliding_puzzles, 525, 'Adult sliding puzzles pool must be 525');
  assert.equal(adultData.pools.memory_match_pairs, 525, 'Adult memory match pool must be 525');
  assert.equal(adultData.pools.coloring_studio_pages, 1251, 'Adult coloring studio pool must be 1,251');
  assert.equal(adultData.pools.recommended_grid, '4x4', 'Adult recommended grid must be 4x4');
  assert.equal(adultData.counts.scenes, 495, 'Adult scenes count must be 495');
  assert.equal(adultData.counts.coloring_pages, 495, 'Adult coloring pages count must be 495');
  assert.equal(adultData.counts.thumbnails, 495, 'Adult thumbnails count must be 495');
  assert.equal(adultData.assets?.length, 495, 'Adult assets array must have 495 items');
  assert.equal(adultData.story_planners?.length, 30, 'Adult story planners must have 30 items');

  // Adult category breakdown
  const adultCategories = adultData.assets.reduce((acc: Record<string, number>, item: { category: string }) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  assert.equal(adultCategories['creation'], 50, 'Adult Creation count must be 50');
  assert.equal(adultCategories['noah'], 26, 'Adult Noah count must be 26');
  assert.equal(adultCategories['maps'], 89, 'Adult Maps count must be 89');
  assert.equal(adultCategories['characters'], 30, 'Adult Characters count must be 30');
  assert.equal(adultCategories['general_scenes'], 300, 'Adult General Scenes count must be 300');

  // Games manifest checks
  assert.equal(gamesData.counts.kids.sliding_puzzles, 1050, 'games_manifest kids sliding_puzzles must be 1,050');
  assert.equal(gamesData.counts.kids.memory_match_pairs, 1050, 'games_manifest kids memory_match_pairs must be 1,050');
  assert.equal(gamesData.counts.kids.coloring_studio_pages, 1661, 'games_manifest kids coloring_studio_pages must be 1,661');
  assert.equal(gamesData.counts.adult.sliding_puzzles, 525, 'games_manifest adult sliding_puzzles must be 525');
  assert.equal(gamesData.counts.adult.memory_match_pairs, 525, 'games_manifest adult memory_match_pairs must be 525');
  assert.equal(gamesData.counts.adult.coloring_studio_pages, 1251, 'games_manifest adult coloring_studio_pages must be 1,251');
});

test('KIDS_ASSETS is wired with full 495 coloring pages and not the 8-item placeholder', async () => {
  const { KIDS_ASSETS } = await import('../data/kidsModeAssets');
  assert.equal(KIDS_ASSETS.coloringPages.length, 495, 'KIDS_ASSETS.coloringPages must contain 495 items');
  assert.equal(KIDS_ASSETS.storyPlanners.length, 30, 'KIDS_ASSETS.storyPlanners must contain 30 items');
  assert.notEqual(KIDS_ASSETS.coloringPages.length, 8, 'KIDS_ASSETS must NOT be the 8-item placeholder');
});

test('sliding puzzle adjacency and win condition calculations', () => {
  // Test 3x3 grid
  const winGrid3 = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  const isWon3 = winGrid3.slice(0, 8).every((v, i) => v === i + 1);
  assert.equal(isWon3, true, '3x3 sorted grid triggers win');

  const unWonGrid3 = [1, 2, 3, 4, 5, 6, 8, 7, 0];
  const isNotWon3 = unWonGrid3.slice(0, 8).every((v, i) => v === i + 1);
  assert.equal(isNotWon3, false, '3x3 unsorted grid does not trigger win');

  // Test 4x4 grid
  const winGrid4 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  const isWon4 = winGrid4.slice(0, 15).every((v, i) => v === i + 1);
  assert.equal(isWon4, true, '4x4 sorted grid triggers win');

  // Adjacency check in 3x3
  const size = 3;
  const emptyIndex = 8; // row 2, col 2
  const emptyRow = Math.floor(emptyIndex / size);
  const emptyCol = emptyIndex % size;

  // Neighbor index 7 (row 2, col 1) should be adjacent
  const neighborIndex = 7;
  const nRow = Math.floor(neighborIndex / size);
  const nCol = neighborIndex % size;
  const isAdj = (Math.abs(nRow - emptyRow) === 1 && nCol === emptyCol) ||
                (Math.abs(nCol - emptyCol) === 1 && nRow === emptyRow);
  assert.equal(isAdj, true, 'Tile at index 7 is adjacent to index 8');

  // Non-neighbor index 0 (row 0, col 0) should NOT be adjacent
  const farIndex = 0;
  const fRow = Math.floor(farIndex / size);
  const fCol = farIndex % size;
  const isFarAdj = (Math.abs(fRow - emptyRow) === 1 && fCol === emptyCol) ||
                   (Math.abs(fCol - emptyCol) === 1 && fRow === emptyRow);
  assert.equal(isFarAdj, false, 'Tile at index 0 is not adjacent to index 8');
});

test('sanitizeCanonProse strips inline repeated Genesis. artifacts', () => {
  const dirty = 'Genesis. Genesis. Genesis. In the beginning God created the heaven and the earth.';
  assert.equal(
    sanitizeCanonProse(dirty),
    'In the beginning God created the heaven and the earth.'
  );
});

test('paginateManifestItems and sampleManifestItems slice large game pools cleanly', async () => {
  const { paginateManifestItems, sampleManifestItems } = await import('../services/gamesManifestService');
  const pool = Array.from({ length: 1050 }, (_, idx) => ({
    id: `puzzle_${idx + 1}`,
    name: idx % 2 === 0 ? `Creation Scene ${idx + 1}` : `Noah Ark ${idx + 1}`,
    theme: idx % 2 === 0 ? 'creation' : 'noah',
  }));

  const page1 = paginateManifestItems(pool, 1, 8, '');
  assert.equal(page1.items.length, 8);
  assert.equal(page1.totalItems, 1050);
  assert.equal(page1.totalPages, Math.ceil(1050 / 8));
  assert.equal(page1.items[0].id, 'puzzle_1');

  const filtered = paginateManifestItems(pool, 2, 8, 'noah');
  assert.equal(filtered.totalItems, 525);
  assert.equal(filtered.page, 2);
  assert.equal(filtered.items.length, 8);
  assert.ok(filtered.items.every((item) => item.theme === 'noah'));

  const clamped = paginateManifestItems(pool, 9999, 8, '');
  assert.equal(clamped.page, clamped.totalPages);

  const sampled = sampleManifestItems(pool, 6);
  assert.equal(sampled.length, 6);
  assert.equal(sampled[0].id, 'puzzle_1');
  assert.notEqual(sampled[0].id, sampled[5].id);
});

