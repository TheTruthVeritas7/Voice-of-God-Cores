import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CANON_115_BOOKS } from '../data/canonicalMap';
import { DEFAULT_USER_PROFILE } from '../data/traditionsData';

// Book 116 is an optional addition outside the core canon: off by default for adults, never in Kids Mode.
test('Book 116 is toggleable and off by default', () => {
  const b = CANON_115_BOOKS.find((x) => x.id === 116);
  assert.ok(b);
  assert.equal(b!.isEnabledDefault, false);
  assert.equal(b!.isToggleable, true);
  assert.equal((DEFAULT_USER_PROFILE as any).includeBook116, false);
});

test('Kids Mode content never references Book 116', () => {
  const pub = path.resolve(process.cwd(), 'public');
  for (const f of ['kids_mode_manifest.json']) {
    const txt = fs.readFileSync(path.join(pub, f), 'utf8');
    assert.ok(!/book_116|Bridegroom|"book(_number|_id)?"\s*:\s*116\b/.test(txt), `${f} references Book 116`);
  }
  const games = JSON.parse(fs.readFileSync(path.join(pub, 'games_manifest.json'), 'utf8'));
  const kids = JSON.stringify(games.kids_mode ?? {});
  assert.ok(!/book_116|Bridegroom|"book(_number|_id)?"\s*:\s*116\b/.test(kids), 'games kids_mode references Book 116');
  assert.ok(!fs.existsSync(path.join(pub, 'book_116_generation_queue.json')), 'kids Book 116 queue must not ship');
});
