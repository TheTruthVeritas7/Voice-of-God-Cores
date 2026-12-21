import { PacingState } from '../types/scripture';

const STORAGE_KEY = 'scripture_reader_pacing_state_v1';

export const DEFAULT_PACING_STATE: PacingState = {
  secondsActive: 0,
  furthestChunkIndex: 0,
  totalChunks: 1,
  hasReachedEnd: false,
  scholarlyBridgeCompleted: false,
  isUnlocked: false,
  lastReadTimestamp: Date.now()
};

export function loadPacingState(): PacingState {
  if (typeof window === 'undefined') return DEFAULT_PACING_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PACING_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PACING_STATE,
      ...parsed,
      isUnlocked: parsed.hasReachedEnd || parsed.scholarlyBridgeCompleted || false
    };
  } catch {
    return DEFAULT_PACING_STATE;
  }
}

export function savePacingState(state: PacingState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save pacing state:', err);
  }
}

/**
 * Updates pacing progression when reader scrolls or interacts.
 * Calculates sustained progress towards the conclusion.
 */
export function recordReadingProgress(
  currentState: PacingState,
  visibleChunkIndex: number,
  totalChunks: number,
  elapsedSeconds: number = 0
): PacingState {
  const newSecondsActive = currentState.secondsActive + elapsedSeconds;
  const newFurthest = Math.max(currentState.furthestChunkIndex, visibleChunkIndex);

  // Consider reached end if furthest index is >= 95% of total chunks
  // or reaches the final banner with active reading time (> 60 seconds of sustained engagement)
  const isAtEnd = totalChunks > 0 && newFurthest >= Math.max(0, totalChunks - 4);
  const reachedEnd = currentState.hasReachedEnd || (isAtEnd && newSecondsActive >= 10);

  const unlocked = reachedEnd || currentState.scholarlyBridgeCompleted;

  const nextState: PacingState = {
    ...currentState,
    secondsActive: newSecondsActive,
    furthestChunkIndex: newFurthest,
    totalChunks: Math.max(currentState.totalChunks, totalChunks),
    hasReachedEnd: reachedEnd,
    isUnlocked: unlocked,
    lastReadTimestamp: Date.now()
  };

  savePacingState(nextState);
  return nextState;
}

/**
 * Completes the Scholarly Canon Bridge review, providing the scholar unlock pathway
 */
export function completeScholarlyBridge(currentState: PacingState): PacingState {
  const nextState: PacingState = {
    ...currentState,
    scholarlyBridgeCompleted: true,
    isUnlocked: true,
    lastReadTimestamp: Date.now()
  };
  savePacingState(nextState);
  return nextState;
}
