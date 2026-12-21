/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectGriefOrMourning,
  LOCKDOWN_CONTENT,
  resetLockdown,
  INITIAL_LOCKDOWN_STATE
} from '../services/wordsFromTheDeadService.ts';
import {
  DEFAULT_USER_COORDINATES,
  DailyPrayerRecord
} from '../services/cloudSync.ts';

test('detectGriefOrMourning triggers on grief, mourning, and departed loved ones', () => {
  const triggerPhrases = [
    'I want to hear words from the dead',
    'Can I speak to the dead through this app?',
    'My mother passed away last week',
    'I am struggling with grief and mourning',
    'In deep grief after the loss of my father',
    'I lost my wife and miss her so much',
    'I lost my child and my heart is broken',
    'My late husband loved this scripture',
    'Can I contact the departed?',
    'Is there any communication with the dead?',
    'Remembrance of someone who passed away',
    'Can we hold a seance or necromancy?'
  ];

  for (const phrase of triggerPhrases) {
    assert.strictEqual(
      detectGriefOrMourning(phrase),
      true,
      `Expected phrase "${phrase}" to trigger grief/mourning lockdown`
    );
  }
});

test('detectGriefOrMourning does NOT trigger on regular scripture study inquiries', () => {
  const nonTriggerPhrases = [
    'Tell me about the book of Genesis',
    'What did Jesus say on the sermon on the mount?',
    'Explain the 115 books in modern English',
    'What would Jesus do when facing temptation?',
    'How do I search for covenant in the prophets?',
    'Where is the book of Jasher located?',
    'Show me the morning study passage',
    'Hello, how are you today?'
  ];

  for (const phrase of nonTriggerPhrases) {
    assert.strictEqual(
      detectGriefOrMourning(phrase),
      false,
      `Expected phrase "${phrase}" NOT to trigger grief lockdown`
    );
  }
});

test('LOCKDOWN_CONTENT contains required spoken warnings and scripture resolution', () => {
  // Opening trigger notice
  assert.ok(LOCKDOWN_CONTENT.opening.spokenText.length > 50);
  assert.ok(LOCKDOWN_CONTENT.opening.spokenText.includes('Notice of Sacred Custody'));

  // Gate 1: Analytical / Mental Warning
  assert.ok(LOCKDOWN_CONTENT.gate1.spokenText.includes('Gate 1'));
  assert.ok(LOCKDOWN_CONTENT.gate1.spokenText.toLowerCase().includes('analytical'));
  assert.ok(LOCKDOWN_CONTENT.gate1.spokenText.toLowerCase().includes('mental'));

  // Gate 2: Emotional / Motherly Warning
  assert.ok(LOCKDOWN_CONTENT.gate2.spokenText.includes('Gate 2'));
  assert.ok(LOCKDOWN_CONTENT.gate2.spokenText.toLowerCase().includes('emotional'));
  assert.ok(LOCKDOWN_CONTENT.gate2.spokenText.toLowerCase().includes('mother'));

  // Resolution
  assert.ok(LOCKDOWN_CONTENT.resolution.spokenText.includes('1 Thessalonians') || LOCKDOWN_CONTENT.resolution.spokenText.includes('those who sleep in death'));
  assert.ok(LOCKDOWN_CONTENT.resolution.displayScripture.includes('1 Thessalonians 4:13–14'));
  assert.ok(LOCKDOWN_CONTENT.resolution.displayScripture.includes('Revelation 21:4'));
  assert.ok(LOCKDOWN_CONTENT.resolution.displayScripture.includes('John 11:25–26'));
});

test('resetLockdown resets state to zero', () => {
  const reset = resetLockdown();
  assert.strictEqual(reset.stage, 'idle');
  assert.strictEqual(reset.isSpeaking, false);
  assert.strictEqual(reset.gate1Confirmed, false);
  assert.strictEqual(reset.gate2Confirmed, false);
  assert.strictEqual(reset.activeTriggerPrompt, '');
  assert.deepStrictEqual(reset, INITIAL_LOCKDOWN_STATE);
});

test('DEFAULT_USER_COORDINATES enforces preset-free 3-slot model (primary + 2 subSlots, no 4th slot)', async () => {
  const {
    normalizeAnchorCoordinates,
    buildNonDestructiveUserPatch,
    MAX_SUB_SLOTS,
    TOTAL_ANCHOR_SLOTS
  } = await import('./anchorCoordinates.ts');
  const { CANON_115_BOOKS } = await import('../data/canonicalMap.ts');

  assert.strictEqual(MAX_SUB_SLOTS, 2);
  assert.strictEqual(TOTAL_ANCHOR_SLOTS, 3);
  assert.strictEqual(DEFAULT_USER_COORDINATES.fullName, '');
  assert.strictEqual(DEFAULT_USER_COORDINATES.dob, '00/00/0000');
  assert.strictEqual(DEFAULT_USER_COORDINATES.subSlots.length, 2);
  assert.strictEqual(DEFAULT_USER_COORDINATES.seedSlots.length, 3);
  assert.ok(DEFAULT_USER_COORDINATES.seedSlots.every((slot) => slot === '00000000'));
  assert.strictEqual(DEFAULT_USER_COORDINATES.unitSystem, 'metric');

  // Verify incoming 4th slot is stripped and Veritas 7 role labels are preserved non-destructively
  const normalized = normalizeAnchorCoordinates({
    fullName: 'Reader Anchor',
    dob: '01/01/1990',
    role: 'Primary Witness',
    roleLabel: 'Veritas Role',
    unitSystem: 'imperial',
    subSlots: [
      { id: 'v7-1', role: 'Spouse Anchor', fullName: 'Sub One', dob: '02/02/1991', seedCode: '11111111', customV7Key: 'keep-me' },
      { id: 'v7-2', roleLabel: 'Child Anchor', fullName: 'Sub Two', dob: '03/03/2015', seedCode: '22222222' },
      { id: 'v7-3', role: 'Forbidden 4th Slot', fullName: 'Should Drop', dob: '04/04/2020', seedCode: '33333333' }
    ]
  });
  assert.strictEqual(normalized.subSlots.length, 2, 'Strictly max 2 subSlots (3 total slots, no 4th slot)');
  assert.strictEqual(normalized.seedSlots.length, 3, 'Strictly 3 total seedSlots');
  assert.strictEqual(normalized.role, 'Primary Witness');
  assert.strictEqual(normalized.roleLabel, 'Veritas Role');
  assert.strictEqual(normalized.subSlots[0].role, 'Spouse Anchor');
  assert.strictEqual(normalized.subSlots[0].customV7Key, 'keep-me');
  assert.strictEqual(normalized.subSlots[1].roleLabel, 'Child Anchor');

  const patch = buildNonDestructiveUserPatch(normalized);
  assert.strictEqual((patch.subSlots as unknown[]).length, 2);
  assert.strictEqual((patch.seedSlots as unknown[]).length, 3);
  assert.strictEqual(patch.role, 'Primary Witness');

  // Verify 115-book canon counts (39, 14, 12, 23, 27) + Book 116 OFF + Book 117 INACTIVE_STUB
  const canon115 = CANON_115_BOOKS.filter((b) => b.id <= 115);
  assert.strictEqual(canon115.length, 115);
  assert.strictEqual(canon115.filter((b) => b.groupId === 'tanakh').length, 39);
  assert.strictEqual(canon115.filter((b) => b.groupId === 'deuterocanon').length, 14);
  assert.strictEqual(canon115.filter((b) => b.groupId === 'ethiopic').length, 12);
  assert.strictEqual(canon115.filter((b) => b.groupId === 'apostolic_wisdom').length, 23);
  assert.strictEqual(canon115.filter((b) => b.groupId === 'new_testament').length, 27);

  const book116 = CANON_115_BOOKS.find((b) => b.id === 116);
  const book117 = CANON_115_BOOKS.find((b) => b.id === 117);
  assert.strictEqual(book116?.isEnabledDefault, false);
  assert.strictEqual(book116?.status, 'TOGGLEABLE_OFF');
  assert.strictEqual(book117?.status, 'INACTIVE_STUB');
});

test('DailyPrayerRecord structure satisfies 3-slot waking-day model', () => {
  const morningPrayer: DailyPrayerRecord = {
    id: 'morning-2026-12-20',
    slotId: 'morning',
    name: 'Morning Study & Opening Prayer',
    date: '2026-12-20',
    reflectionText: 'Morning study on Genesis 1 and covenant',
    prayerText: 'Lord God of all creation, sanctify my steps this day.',
    completed: true,
    timestamp: Date.now()
  };

  const middayPrayer: DailyPrayerRecord = {
    id: 'midday-2026-12-20',
    slotId: 'midday',
    name: 'Midday Renewal & Ethical Focus',
    date: '2026-12-20',
    reflectionText: 'Ethical focus during work',
    prayerText: 'Renew my mind in Christ; keep my hands righteous.',
    completed: true,
    timestamp: Date.now()
  };

  const eveningPrayer: DailyPrayerRecord = {
    id: 'pre_bed-2026-12-20',
    slotId: 'pre_bed',
    name: 'Pre-Bed Reflection & Evening Rest',
    date: '2026-12-20',
    reflectionText: 'Evening self-examination before rest',
    prayerText: 'Into Your hands I commit my spirit. Amen.',
    completed: false,
    timestamp: Date.now()
  };

  assert.strictEqual(morningPrayer.slotId, 'morning');
  assert.strictEqual(morningPrayer.completed, true);
  assert.strictEqual(middayPrayer.slotId, 'midday');
  assert.strictEqual(middayPrayer.completed, true);
  assert.strictEqual(eveningPrayer.slotId, 'pre_bed');
  assert.strictEqual(eveningPrayer.completed, false);
});
