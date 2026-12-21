/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  Gamepad2,
  Grid,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Search,
  Trophy,
  Layers
} from 'lucide-react';
import {
  fetchGamesManifest,
  GamesManifestData,
  GameManifestItem,
  getFallbackSceneImage,
  paginateManifestItems,
  sampleManifestItems
} from '../services/gamesManifestService';

export const GamesModeView: React.FC = () => {
  const [manifest, setManifest] = useState<GamesManifestData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [tier, setTier] = useState<'kids' | 'adult'>('kids');
  const [poolTab, setPoolTab] = useState<'sliding' | 'memory' | 'coloring'>('sliding');
  const [page, setPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Playable Sliding Puzzle State (3x3 for kids, 4x4 for adult)
  const [puzzleDim, setPuzzleDim] = useState<3 | 4>(3);
  const [puzzleGrid, setPuzzleGrid] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  const [puzzleMoves, setPuzzleMoves] = useState<number>(0);
  const [puzzleWon, setPuzzleWon] = useState<boolean>(false);
  const [activePuzzleItem, setActivePuzzleItem] = useState<GameManifestItem | null>(null);

  // Playable Sampled Memory Match State
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchGamesManifest().then((data) => {
      if (!mounted) return;
      setManifest(data);
      if (data?.kids_mode?.sliding_puzzles?.[0]) {
        setActivePuzzleItem(data.kids_mode.sliding_puzzles[0]);
      }
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const currentModeBlock = useMemo(() => {
    if (!manifest) return null;
    return tier === 'kids' ? manifest.kids_mode : manifest.adult_mode;
  }, [manifest, tier]);

  const activePoolItems = useMemo<GameManifestItem[]>(() => {
    if (!currentModeBlock) return [];
    if (poolTab === 'sliding') return currentModeBlock.sliding_puzzles;
    if (poolTab === 'memory') return currentModeBlock.memory_match;
    return currentModeBlock.coloring_studio;
  }, [currentModeBlock, poolTab]);

  // Paginated slice (8 per page) — zero UI lag even with 1,661+ items
  const paginatedPool = useMemo(() => {
    return paginateManifestItems(activePoolItems, page, 8, searchQuery);
  }, [activePoolItems, page, searchQuery]);

  // Deterministic sampled 6-pair memory board from manifest
  const memoryCards = useMemo(() => {
    if (!currentModeBlock) return [];
    const sampled = sampleManifestItems(currentModeBlock.memory_match, 6);
    const doubled = sampled.flatMap((item, idx) => [
      { key: `${item.id}-a`, pairId: item.id, name: item.name, order: idx * 2 },
      { key: `${item.id}-b`, pairId: item.id, name: item.name, order: idx * 2 + 1 }
    ]);
    // Deterministic stable interleave
    return doubled.sort((a, b) => ((a.order * 7) % 13) - ((b.order * 7) % 13));
  }, [currentModeBlock]);

  const handleTierSwitch = (nextTier: 'kids' | 'adult') => {
    setTier(nextTier);
    setPage(1);
    const dim: 3 | 4 = nextTier === 'kids' ? 3 : 4;
    setPuzzleDim(dim);
    const total = dim * dim;
    setPuzzleGrid(Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1)));
    setPuzzleMoves(0);
    setPuzzleWon(false);
    setFlippedIndices([]);
    setMatchedKeys(new Set());
    if (manifest) {
      const first =
        nextTier === 'kids'
          ? manifest.kids_mode.sliding_puzzles[0]
          : manifest.adult_mode.sliding_puzzles[0];
      if (first) setActivePuzzleItem(first);
    }
  };

  const handleShufflePuzzle = () => {
    const size = puzzleDim;
    const total = size * size;
    const grid = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
    let emptyIdx = total - 1;

    for (let step = 0; step < 50; step++) {
      const r = Math.floor(emptyIdx / size);
      const c = emptyIdx % size;
      const neighbors: number[] = [];
      if (r > 0) neighbors.push(emptyIdx - size);
      if (r < size - 1) neighbors.push(emptyIdx + size);
      if (c > 0) neighbors.push(emptyIdx - 1);
      if (c < size - 1) neighbors.push(emptyIdx + 1);
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[emptyIdx] = grid[pick];
      grid[pick] = 0;
      emptyIdx = pick;
    }
    setPuzzleGrid(grid);
    setPuzzleMoves(0);
    setPuzzleWon(false);
  };

  const handleResetPuzzle = () => {
    const total = puzzleDim * puzzleDim;
    setPuzzleGrid(Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1)));
    setPuzzleMoves(0);
    setPuzzleWon(false);
  };

  const handleTileClick = (index: number) => {
    if (puzzleWon) return;
    const size = puzzleDim;
    const emptyIdx = puzzleGrid.indexOf(0);
    const r = Math.floor(index / size);
    const c = index % size;
    const er = Math.floor(emptyIdx / size);
    const ec = emptyIdx % size;
    const adjacent =
      (Math.abs(r - er) === 1 && c === ec) || (Math.abs(c - ec) === 1 && r === er);
    if (!adjacent) return;

    const next = [...puzzleGrid];
    next[emptyIdx] = next[index];
    next[index] = 0;
    setPuzzleGrid(next);
    setPuzzleMoves((m) => m + 1);
    const solved = next.slice(0, size * size - 1).every((val, idx) => val === idx + 1);
    if (solved) setPuzzleWon(true);
  };

  const handleMemoryCardClick = (cardIdx: number) => {
    const card = memoryCards[cardIdx];
    if (!card || matchedKeys.has(card.pairId) || flippedIndices.includes(cardIdx)) return;

    if (flippedIndices.length === 0) {
      setFlippedIndices([cardIdx]);
    } else if (flippedIndices.length === 1) {
      const firstCard = memoryCards[flippedIndices[0]];
      const pair = [flippedIndices[0], cardIdx];
      setFlippedIndices(pair);
      if (firstCard.pairId === card.pairId) {
        setMatchedKeys((prev) => new Set([...prev, card.pairId]));
        setTimeout(() => setFlippedIndices([]), 350);
      } else {
        setTimeout(() => setFlippedIndices([]), 650);
      }
    }
  };

  if (isLoading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-600/20 border-t-indigo-600 animate-spin mx-auto mb-3" />
        <p className="font-title text-sm font-bold text-indigo-950">
          Loading Paginated Scripture Games Manifest...
        </p>
      </section>
    );
  }

  return (
    <section
      className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6"
      aria-label="Scripture Games Hub"
    >
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-indigo-50 via-white to-stone-50 rounded-3xl border border-indigo-200 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-indigo-700 mb-1">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Lazy-Mounted Paginated Manifest Loader</span>
            </div>
            <h1 className="font-title text-2xl sm:text-3xl font-bold text-stone-900">
              Scripture Games & Puzzle Archive
            </h1>
            <p className="font-ui text-xs text-stone-600 mt-1">
              Kids Pool: {manifest?.counts.kids.sliding_puzzles.toLocaleString() || '1,050'} Sliding (3×3) •{' '}
              {manifest?.counts.kids.memory_match_pairs.toLocaleString() || '1,050'} Memory Pairs | Adult Pool:{' '}
              {manifest?.counts.adult.sliding_puzzles.toLocaleString() || '525'} Sliding (4×4) •{' '}
              {manifest?.counts.adult.memory_match_pairs.toLocaleString() || '525'} Memory Pairs
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-full border border-stone-200">
            <button
              onClick={() => handleTierSwitch('kids')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                tier === 'kids'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Kids Pool (3×3)
            </button>
            <button
              onClick={() => handleTierSwitch('adult')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                tier === 'adult'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Adult Pool (4×4)
            </button>
          </div>
        </div>

        {/* Game Pool Tabs & Search */}
        <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-indigo-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => {
                setPoolTab('sliding');
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                poolTab === 'sliding'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Sliding Puzzles ({currentModeBlock?.sliding_puzzles.length.toLocaleString() || 0})</span>
            </button>
            <button
              onClick={() => {
                setPoolTab('memory');
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                poolTab === 'memory'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Memory Match ({currentModeBlock?.memory_match.length.toLocaleString() || 0})</span>
            </button>
            <button
              onClick={() => {
                setPoolTab('coloring');
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                poolTab === 'coloring'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Coloring Studio Pool ({currentModeBlock?.coloring_studio.length.toLocaleString() || 0})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter manifest pool..."
              aria-label="Filter games manifest"
              className="w-full pl-8 pr-3 py-1.5 rounded-full border border-stone-300 bg-white text-xs text-stone-800 focus:outline-hidden focus:border-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* Playable Featured Stage (Sliding Puzzle or Sampled Memory Match) */}
      {poolTab === 'sliding' && (
        <div className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 flex-wrap pb-4 mb-4 border-b border-stone-100">
            <div>
              <h2 className="font-title text-lg font-bold text-stone-900">
                {activePuzzleItem?.name || 'Canonical Illumination Sliding Puzzle'}
              </h2>
              <p className="text-xs text-stone-500">
                {puzzleDim}×{puzzleDim} Interactive Board • Moves: {puzzleMoves}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShufflePuzzle}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle Puzzle</span>
              </button>
              <button
                onClick={handleResetPuzzle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex justify-center">
              <div
                className="grid gap-1.5 p-2 bg-stone-900 rounded-2xl w-full max-w-xs aspect-square"
                style={{ gridTemplateColumns: `repeat(${puzzleDim}, minmax(0, 1fr))` }}
                aria-label="Sliding puzzle board"
              >
                {puzzleGrid.map((val, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleTileClick(idx)}
                    disabled={val === 0}
                    aria-label={val === 0 ? 'Empty slot' : `Tile ${val}`}
                    className={`rounded-xl font-title font-bold text-lg transition-all flex items-center justify-center ${
                      val === 0
                        ? 'bg-stone-800/40 cursor-default'
                        : 'bg-gradient-to-br from-indigo-600 to-[#8A0303] text-white shadow-sm hover:brightness-110 cursor-pointer'
                    }`}
                  >
                    {val === 0 ? '' : val}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-7 space-y-3">
              <img
                src={getFallbackSceneImage(activePuzzleItem?.name || 'Sacred Scene', '#4338CA')}
                alt={activePuzzleItem?.name || 'Puzzle reference preview'}
                className="w-full max-w-md rounded-2xl border border-stone-200 shadow-xs"
              />
              {puzzleWon && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                  <span>Puzzle Completed in {puzzleMoves} moves!</span>
                </div>
              )}
              <p className="text-xs text-stone-600">
                Select any card from the paginated manifest gallery below to switch the active puzzle scene without loading all entries into memory.
              </p>
            </div>
          </div>
        </div>
      )}

      {poolTab === 'memory' && (
        <div className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-title text-lg font-bold text-stone-900">
                Sampled Memory Match Board (6 Pairs from {currentModeBlock?.memory_match.length.toLocaleString()} Pool)
              </h2>
              <p className="text-xs text-stone-500">
                Matched: {matchedKeys.size} / 6 pairs
              </p>
            </div>
            <button
              onClick={() => {
                setFlippedIndices([]);
                setMatchedKeys(new Set());
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Board</span>
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {memoryCards.map((card, idx) => {
              const revealed = matchedKeys.has(card.pairId) || flippedIndices.includes(idx);
              return (
                <button
                  key={card.key}
                  onClick={() => handleMemoryCardClick(idx)}
                  className={`h-24 p-2 rounded-2xl border text-center text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                    matchedKeys.has(card.pairId)
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : revealed
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-950'
                      : 'bg-[#0D1117] border-[#D4AF37]/40 text-[#D4AF37] hover:bg-stone-800'
                  }`}
                >
                  {revealed ? <span className="line-clamp-3">{card.name}</span> : <span>V7</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Paginated Manifest Gallery (8 per page) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-stone-600 px-1 flex-wrap gap-2">
          <span className="font-semibold text-stone-800">
            Paginated Manifest Page {paginatedPool.page} of {paginatedPool.totalPages} ({paginatedPool.totalItems.toLocaleString()} items)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={paginatedPool.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 font-medium cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              disabled={paginatedPool.page >= paginatedPool.totalPages}
              onClick={() => setPage((p) => Math.min(paginatedPool.totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 font-medium cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {paginatedPool.items.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePuzzleItem(item);
                if (poolTab === 'sliding') {
                  handleResetPuzzle();
                }
              }}
              className={`bg-white rounded-2xl border overflow-hidden text-left shadow-xs hover:shadow-md transition-all cursor-pointer ${
                activePuzzleItem?.id === item.id
                  ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                  : 'border-stone-200'
              }`}
            >
              <div className="aspect-video bg-stone-900">
                <img
                  src={getFallbackSceneImage(item.name, tier === 'kids' ? '#047857' : '#B45309')}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-3 space-y-1">
                <h3 className="font-title text-xs font-bold text-stone-900 truncate">
                  {item.name}
                </h3>
                <p className="text-[11px] text-stone-500 truncate">
                  {item.theme || 'Canonical Illumination'} • {item.recommended_grid || (tier === 'kids' ? '3x3' : '4x4')}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
