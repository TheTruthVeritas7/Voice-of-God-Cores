import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PACING_STATE,
  recordReadingProgress,
  completeScholarlyBridge
} from './pacing';

test('recordReadingProgress tracks furthest chunk and active seconds', () => {
  const initial = { ...DEFAULT_PACING_STATE, totalChunks: 100 };
  const step1 = recordReadingProgress(initial, 25, 100, 15);

  assert.equal(step1.furthestChunkIndex, 25);
  assert.equal(step1.secondsActive, 15);
  assert.equal(step1.hasReachedEnd, false);
  assert.equal(step1.isUnlocked, false);
});

test('recordReadingProgress unlocks upon reaching final chunk with sustained time', () => {
  const initial = { ...DEFAULT_PACING_STATE, totalChunks: 100, secondsActive: 30 };
  const stepEnd = recordReadingProgress(initial, 98, 100, 5);

  assert.equal(stepEnd.hasReachedEnd, true);
  assert.equal(stepEnd.isUnlocked, true);
});

test('completeScholarlyBridge unlocks without needing end-to-end reading', () => {
  const initial = { ...DEFAULT_PACING_STATE, furthestChunkIndex: 5, secondsActive: 10 };
  const bridgeComplete = completeScholarlyBridge(initial);

  assert.equal(bridgeComplete.scholarlyBridgeCompleted, true);
  assert.equal(bridgeComplete.isUnlocked, true);
});
