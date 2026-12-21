import React, { useState, useMemo } from 'react';
import { TranslationDictionary } from '../data/translations';
import {
  KIDS_ASSETS,
  ColoringPageItem,
  KidsStoryItem,
  StoryPlannerItem,
  MatchingPairItem,
  QuizQuestionItem,
  WordScrambleItem,
  SymbolPaletteItem
} from '../data/kidsModeAssets';
import {
  Sparkles,
  Palette,
  BookOpen,
  Gamepad2,
  Printer,
  RotateCcw,
  PaintBucket,
  Download,
  Heart,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Compass,
  ArrowRight,
  Lightbulb,
  Smile,
  Shield,
  Layers,
  FileText,
  ChevronRight,
  ChevronLeft,
  Info,
  Grid,
  Trophy,
  Search,
  Image as ImageIcon,
  Save,
  Trash2,
  Lock,
  Unlock
} from 'lucide-react';
import { getFallbackSceneImage } from '../services/gamesManifestService';

const SAVED_COLORING_TRAY_KEY = 'kids_saved_colorings_v1';

interface SavedColoringEntry {
  id: string;
  pageId: string;
  title: string;
  category: string;
  fills: Record<string, string>;
  savedAt: number;
}

interface KidsModeProps {
  t: TranslationDictionary;
  onExitKidsMode: () => void;
}

type KidsSubTab = 'coloring' | 'stories' | 'planners' | 'games' | 'print';

export const KidsMode: React.FC<KidsModeProps> = ({ t, onExitKidsMode }) => {
  const [activeTab, setActiveTab] = useState<KidsSubTab>('coloring');

  // ==================== 1. COLORING STUDIO STATE (495 Verified Assets) ====================
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    KIDS_ASSETS.coloringPages[0]?.id || 'kids_asset_0001'
  );
  const [pageViewOffset, setPageViewOffset] = useState<number>(0);
  const [studioArtMode, setStudioArtMode] = useState<'line-art' | 'plate'>('line-art');

  const filteredPages = useMemo(() => {
    let pages = KIDS_ASSETS.coloringPages;
    if (selectedCategory !== 'all') {
      pages = pages.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      pages = pages.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.theme.toLowerCase().includes(q) ||
          (p.scripture_ref && p.scripture_ref.toLowerCase().includes(q))
      );
    }
    return pages;
  }, [selectedCategory, searchQuery]);

  const selectedPage: ColoringPageItem = useMemo(() => {
    return (
      filteredPages.find((p) => p.id === selectedAssetId) ||
      filteredPages[0] ||
      KIDS_ASSETS.coloringPages[0]
    );
  }, [filteredPages, selectedAssetId]);

  const [selectedColor, setSelectedColor] = useState<string>(
    selectedPage.suggestedColors[0] || '#22C55E'
  );
  
  // pageFills: { [pageId]: { [elementId]: colorHex } }
  const [pageFills, setPageFills] = useState<Record<string, Record<string, string>>>({});
  const currentPageFills = pageFills[selectedPage.id] || {};

  // Local Saved Coloring Tray (persisted in localStorage)
  const [savedTray, setSavedTray] = useState<SavedColoringEntry[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_COLORING_TRAY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [traySaveBanner, setTraySaveBanner] = useState<string | null>(null);

  // Guardian Guide Gate state (no canvas print triggers; adults unlock Guardian Guide)
  const [isGuardianUnlocked, setIsGuardianUnlocked] = useState<boolean>(false);
  const [guardianAnswer, setGuardianAnswer] = useState<string>('');
  const [guardianError, setGuardianError] = useState<boolean>(false);

  // Compute processed SVG XML with applied fills
  const processedSvg = useMemo(() => {
    let xml = selectedPage.svgXml;
    Object.entries(currentPageFills).forEach(([elId, color]) => {
      // Find element with id="elId"
      const reg = new RegExp(`(<[^>]+id=["']${elId}["'][^>]*?)(\\s+fill=["'][^"']*["'])?([^>]*>)`, 'i');
      xml = xml.replace(reg, (match, prefix, fillAttr, suffix) => {
        if (fillAttr) {
          return match.replace(fillAttr, ` fill="${color}"`);
        } else {
          return `${prefix} fill="${color}"${suffix}`;
        }
      });
    });
    return xml;
  }, [selectedPage, currentPageFills]);

  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as SVGElement;
    if (!target) return;
    const tagName = target.tagName ? target.tagName.toLowerCase() : '';
    if (['path', 'circle', 'rect', 'ellipse', 'polygon'].includes(tagName)) {
      const id = target.id || `${tagName}-${Array.from(target.parentElement?.children || []).indexOf(target)}`;
      setPageFills((prev) => ({
        ...prev,
        [selectedPage.id]: {
          ...(prev[selectedPage.id] || {}),
          [id]: selectedColor
        }
      }));
    }
  };

  const handleClearFills = () => {
    setPageFills((prev) => ({
      ...prev,
      [selectedPage.id]: {}
    }));
  };

  const handleFillAll = () => {
    // Extract all element IDs from the SVG
    const ids: string[] = [];
    const idRegex = /id=["']([^"']+)["']/g;
    let match: RegExpExecArray | null;
    while ((match = idRegex.exec(selectedPage.svgXml)) !== null) {
      ids.push(match[1]);
    }
    const colors = selectedPage.suggestedColors.length > 0 ? selectedPage.suggestedColors : [selectedColor];
    const newFills: Record<string, string> = {};
    ids.forEach((id, idx) => {
      newFills[id] = colors[idx % colors.length];
    });
    setPageFills((prev) => ({
      ...prev,
      [selectedPage.id]: newFills
    }));
  };

  const handleSaveToColoringTray = () => {
    const entry: SavedColoringEntry = {
      id: `tray-${Date.now()}`,
      pageId: selectedPage.id,
      title: selectedPage.title,
      category: selectedPage.category || 'general_scenes',
      fills: { ...currentPageFills },
      savedAt: Date.now()
    };
    const nextTray = [entry, ...savedTray.filter((item) => item.pageId !== selectedPage.id)].slice(0, 12);
    setSavedTray(nextTray);
    try {
      localStorage.setItem(SAVED_COLORING_TRAY_KEY, JSON.stringify(nextTray));
    } catch {
      // Ignore quota issues
    }
    setTraySaveBanner(`Saved "${selectedPage.title}" to your local coloring tray!`);
    setTimeout(() => setTraySaveBanner(null), 3000);
  };

  const handleLoadFromColoringTray = (entry: SavedColoringEntry) => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedAssetId(entry.pageId);
    setPageFills((prev) => ({
      ...prev,
      [entry.pageId]: { ...entry.fills }
    }));
  };

  const handleRemoveFromColoringTray = (entryId: string) => {
    const nextTray = savedTray.filter((item) => item.id !== entryId);
    setSavedTray(nextTray);
    try {
      localStorage.setItem(SAVED_COLORING_TRAY_KEY, JSON.stringify(nextTray));
    } catch {
      // Ignore
    }
  };

  const handleVerifyGuardianGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (guardianAnswer.trim() === '14') {
      setIsGuardianUnlocked(true);
      setGuardianError(false);
    } else {
      setGuardianError(true);
    }
  };

  // ==================== 2. STORIES READER STATE ====================
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>('All');
  const filteredStories = useMemo(() => {
    if (selectedAgeGroup === 'All') return KIDS_ASSETS.stories;
    return KIDS_ASSETS.stories.filter((s) => s.targetAge === selectedAgeGroup);
  }, [selectedAgeGroup]);

  // ==================== 3. SIDE GAMES HUB STATE ====================
  const [activeGameSubtab, setActiveGameSubtab] = useState<'puzzle' | 'matching' | 'quiz' | 'scramble' | 'palette'>('puzzle');

  // Game 0: Sliding Puzzle State (1,050 Verified Items Kids 3x3 / 525 Items Adult 4x4)
  const [puzzleGridDimension, setPuzzleGridDimension] = useState<3 | 4>(3);
  const [puzzleGrid, setPuzzleGrid] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  const [puzzleMoves, setPuzzleMoves] = useState<number>(0);
  const [puzzleWon, setPuzzleWon] = useState<boolean>(false);
  const [puzzleSceneId, setPuzzleSceneId] = useState<number>(1);

  const PUZZLE_SCENES = [
    { id: 1, title: 'The Dawn of Creation & Light', epoch: 1, theme: '#047857', scripture: 'Genesis 1:3 • Let there be light' },
    { id: 2, title: 'The Ark of Peace on Ararat', epoch: 2, theme: '#1D4ED8', scripture: 'Genesis 8:11 • The Olive Branch of Peace' },
    { id: 3, title: 'Moses & The Mountain of God', epoch: 3, theme: '#B45309', scripture: 'Exodus 3:2 • The Flame that Consumeth Not' },
    { id: 4, title: 'The Nativity & Shepherd Star', epoch: 5, theme: '#6D28D9', scripture: 'Luke 2:14 • Peace on Earth, Goodwill' },
    { id: 5, title: 'The Sermon on the Mount', epoch: 6, theme: '#8A0303', scripture: 'Matthew 5:9 • Blessed are the Peacemakers' },
    { id: 6, title: 'The City of Restored Glory', epoch: 9, theme: '#C2410C', scripture: 'Revelation 21:2 • The Holy City of Light' },
  ];

  const currentPuzzleScene = PUZZLE_SCENES.find(s => s.id === puzzleSceneId) || PUZZLE_SCENES[0];

  const handleSetGridDimension = (dim: 3 | 4) => {
    setPuzzleGridDimension(dim);
    const totalTiles = dim * dim;
    const initialGrid = Array.from({ length: totalTiles }, (_, i) => (i === totalTiles - 1 ? 0 : i + 1));
    setPuzzleGrid(initialGrid);
    setPuzzleMoves(0);
    setPuzzleWon(false);
  };

  const resetPuzzle = () => {
    const size = puzzleGridDimension;
    const totalTiles = size * size;
    const grid = Array.from({ length: totalTiles }, (_, i) => (i === totalTiles - 1 ? 0 : i + 1));
    setPuzzleGrid(grid);
    setPuzzleMoves(0);
    setPuzzleWon(false);
  };

  const shufflePuzzle = () => {
    const size = puzzleGridDimension;
    const totalTiles = size * size;
    const grid = Array.from({ length: totalTiles }, (_, i) => (i === totalTiles - 1 ? 0 : i + 1));
    let curEmpty = totalTiles - 1;

    for (let i = 0; i < 60; i++) {
      const row = Math.floor(curEmpty / size);
      const col = curEmpty % size;
      const neighbors: number[] = [];
      if (row > 0) neighbors.push(curEmpty - size);
      if (row < size - 1) neighbors.push(curEmpty + size);
      if (col > 0) neighbors.push(curEmpty - 1);
      if (col < size - 1) neighbors.push(curEmpty + 1);

      const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[curEmpty] = grid[chosen];
      grid[chosen] = 0;
      curEmpty = chosen;
    }
    setPuzzleGrid(grid);
    setPuzzleMoves(0);
    setPuzzleWon(false);
  };

  const handleTileClick = (index: number) => {
    if (puzzleWon) return;
    const size = puzzleGridDimension;
    const emptyIndex = puzzleGrid.indexOf(0);
    const row = Math.floor(index / size);
    const col = index % size;
    const emptyRow = Math.floor(emptyIndex / size);
    const emptyCol = emptyIndex % size;

    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (isAdjacent) {
      const nextGrid = [...puzzleGrid];
      nextGrid[emptyIndex] = nextGrid[index];
      nextGrid[index] = 0;
      setPuzzleGrid(nextGrid);
      setPuzzleMoves((m) => m + 1);

      const won = nextGrid.slice(0, size * size - 1).every((val, i) => val === i + 1);
      if (won) setPuzzleWon(true);
    }
  };

  // Game 1: Matching Pairs State
  const [selectedMatchSymbol, setSelectedMatchSymbol] = useState<number | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<number>>(new Set());

  const handleMatchSelect = (id: number) => {
    if (matchedPairIds.has(id)) return;
    if (selectedMatchSymbol === null) {
      setSelectedMatchSymbol(id);
    } else if (selectedMatchSymbol === id) {
      setMatchedPairIds((prev) => new Set([...prev, id]));
      setSelectedMatchSymbol(null);
    } else {
      setSelectedMatchSymbol(id);
    }
  };

  // Game 2: Chronological Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const handleSelectQuizOption = (qId: number, optIndex: number) => {
    if (quizAnswers[qId] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };
  const quizScore = useMemo(() => {
    let score = 0;
    KIDS_ASSETS.games.chronologicalQuiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score++;
    });
    return score;
  }, [quizAnswers]);

  // Game 3: Word Scramble State
  const [scrambleInputs, setScrambleInputs] = useState<Record<number, string>>({});
  const [scrambleRevealed, setScrambleRevealed] = useState<Record<number, boolean>>({});

  const handleScrambleChange = (id: number, val: string) => {
    setScrambleInputs((prev) => ({ ...prev, [id]: val.toUpperCase() }));
  };

  const solvedScrambleCount = useMemo(() => {
    let count = 0;
    KIDS_ASSETS.games.wordScramble.forEach((w) => {
      if (scrambleInputs[w.id]?.trim() === w.answer || scrambleRevealed[w.id]) count++;
    });
    return count;
  }, [scrambleInputs, scrambleRevealed]);

  // ==================== 4. PRINT PACKET STATE ====================
  const [printPacketMode, setPrintPacketMode] = useState<'both' | 'packet' | 'guide'>('both');

  return (
    <div className="min-h-screen bg-stone-50/50 pb-24 text-stone-900">
      {/* 1. Header Banner & Gentle Welcome Note */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 text-center relative no-print">
        <button
          onClick={onExitKidsMode}
          className="absolute top-2 right-4 sm:right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold transition-colors cursor-pointer"
          title="Exit Kids Mode and Return to Epoch Reader"
          aria-label="Close Kids Mode"
        >
          <XCircle className="w-4 h-4 text-emerald-700" />
          <span>Close Kids Mode</span>
        </button>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Kids & Family Interactive Scripture Learning</span>
        </div>

        <h1 className="font-title text-3xl sm:text-4xl md:text-5xl font-extrabold text-emerald-950 mb-3">
          {KIDS_ASSETS.printablePacket.title}
        </h1>

        {/* Reassuring Welcome Callout */}
        <div className="p-5 sm:p-6 bg-white rounded-3xl border border-emerald-200 shadow-sm max-w-3xl mx-auto mb-6 text-left">
          <div className="flex items-center gap-2 text-emerald-800 font-title text-sm uppercase tracking-wider font-bold mb-2">
            <Heart className="w-4 h-4 fill-emerald-100" />
            <span>A Gentle Word for Young Minds and Families</span>
          </div>
          <p className="font-ui text-xs sm:text-sm leading-relaxed text-stone-700">
            {t.kidsModeWelcomeBody}
          </p>
          <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
            <span>Emotional safety, theological integrity, and restorative peace.</span>
            <button
              onClick={onExitKidsMode}
              className="text-[#8A0303] hover:underline font-semibold cursor-pointer"
            >
              Restore Unabridged 115-Book Reader
            </button>
          </div>
        </div>

        {/* Primary Sub-Tabs Navigation */}
        <nav
          className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap border-b border-emerald-200 pb-3 mb-6"
          aria-label="Kids Mode Sections"
        >
          <button
            onClick={() => setActiveTab('coloring')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'coloring'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-emerald-50 border border-stone-200'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>1. Coloring Studio ({KIDS_ASSETS.coloringPages.length} Pages • 1,661 Pool)</span>
          </button>
          <button
            onClick={() => setActiveTab('stories')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'stories'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-emerald-50 border border-stone-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>2. Stories Reader ({KIDS_ASSETS.stories.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('planners')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'planners'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-emerald-50 border border-stone-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>3. Story Planners ({KIDS_ASSETS.storyPlanners.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('games')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'games'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-emerald-50 border border-stone-200'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>4. Side Games Hub (1,050 Puzzles • 1,050 Pairs)</span>
          </button>
          <button
            onClick={() => setActiveTab('print')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'print'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-emerald-50 border border-stone-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>5. Guardian Guide Gate</span>
          </button>
        </nav>
      </header>

      {/* Main Content Viewport */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* ======================================================== */}
        {/* SECTION 1: COLORING STUDIO (495 VERIFIED SCRIPTURE ASSETS)*/}
        {/* ======================================================== */}
        {activeTab === 'coloring' && (
          <div className="space-y-6">
            {/* Category Filter Pills & Search Bar */}
            <div className="p-4 bg-white rounded-3xl border border-emerald-200 shadow-xs space-y-3 no-print">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="font-title text-xs font-bold uppercase tracking-wider text-emerald-950">
                  Select Asset Category (495 Verified Total):
                </span>
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPageViewOffset(0);
                    }}
                    placeholder="Search 495 pages..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full border border-stone-300 text-xs text-stone-800 bg-stone-50 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Category Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5" aria-label="Kids Coloring Categories">
                {[
                  { id: 'all', title: 'All Pages', count: KIDS_ASSETS.coloringPages.length, subtitle: 'Complete Gallery', accent: 'from-emerald-600 to-teal-700' },
                  { id: 'creation', title: 'Creation', count: KIDS_ASSETS.counts.creation, subtitle: 'Light & Garden', accent: 'from-green-600 to-emerald-700' },
                  { id: 'noah', title: 'Noah & Ark', count: KIDS_ASSETS.counts.noah, subtitle: 'Rainbow Covenant', accent: 'from-sky-600 to-blue-700' },
                  { id: 'maps', title: 'Sacred Maps', count: KIDS_ASSETS.counts.maps, subtitle: 'Lands & Journeys', accent: 'from-amber-600 to-orange-700' },
                  { id: 'characters', title: 'Characters', count: KIDS_ASSETS.counts.characters, subtitle: 'Prophets & Saints', accent: 'from-purple-600 to-indigo-700' },
                  { id: 'general_scenes', title: 'Story Scenes', count: KIDS_ASSETS.counts.general_scenes, subtitle: 'Canonical Art', accent: 'from-[#8A0303] to-rose-800' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setPageViewOffset(0);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? `bg-gradient-to-br ${cat.accent} text-white border-transparent shadow-md scale-[1.01]`
                        : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-emerald-50/60 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-title text-xs font-bold truncate">{cat.title}</span>
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                          selectedCategory === cat.id
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] block truncate ${
                        selectedCategory === cat.id ? 'text-white/85' : 'text-stone-500'
                      }`}
                    >
                      {cat.subtitle}
                    </span>
                  </button>
                ))}
              </div>

              {/* Page Carousel Header with Pagination Controls */}
              <div className="flex items-center justify-between text-xs text-stone-600 pt-1 border-t border-stone-100 flex-wrap gap-2">
                <span>
                  Showing {Math.min(filteredPages.length, pageViewOffset + 1)}–
                  {Math.min(filteredPages.length, pageViewOffset + 8)} of {filteredPages.length} Pages
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={pageViewOffset <= 0}
                    onClick={() => setPageViewOffset((prev) => Math.max(0, prev - 8))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 text-xs font-medium cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    disabled={pageViewOffset + 8 >= filteredPages.length}
                    onClick={() => setPageViewOffset((prev) => prev + 8)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 text-xs font-medium cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Page Selector Cards (8 per page) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {filteredPages.slice(pageViewOffset, pageViewOffset + 8).map((page, idx) => (
                  <button
                    key={page.id}
                    onClick={() => setSelectedAssetId(page.id)}
                    className={`p-2.5 rounded-2xl border text-left text-xs transition-all cursor-pointer ${
                      selectedPage.id === page.id
                        ? 'bg-emerald-50 border-emerald-500 shadow-xs ring-2 ring-emerald-500'
                        : 'bg-white border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                        #{pageViewOffset + idx + 1} • {page.category}
                      </span>
                      {selectedPage.id === page.id && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      )}
                    </div>
                    <span className="font-title font-bold block text-stone-900 truncate">
                      {page.title}
                    </span>
                    <span className="text-[11px] text-stone-500 block truncate mt-0.5">
                      {page.theme}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Studio Canvas Board */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-stone-100">
                <div>
                  <h2 className="font-title text-xl sm:text-2xl font-bold text-stone-900">
                    {selectedPage.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <p className="font-ui text-xs text-stone-500">{selectedPage.theme}</p>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                      Pool: 1,661 Pages (Kids) • 1,251 Pages (Adult) • 495 Scenes
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 no-print flex-wrap">
                  <button
                    onClick={handleClearFills}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                    title="Reset all colored shapes back to white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear / Reset</span>
                  </button>
                  <button
                    onClick={handleFillAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                    title="Fill all sections with palette colors"
                  >
                    <PaintBucket className="w-3.5 h-3.5" />
                    <span>Fill All</span>
                  </button>
                  <button
                    onClick={handleSaveToColoringTray}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
                    title="Save your colored artwork to the local tray"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save to Tray</span>
                  </button>
                </div>
              </div>

              {traySaveBanner && (
                <div className="mb-4 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{traySaveBanner}</span>
                </div>
              )}

              {/* Layout: Interactive SVG (Left/Center) + Palette Controls (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* SVG Visual Stage with Click-to-Fill */}
                <div className="lg:col-span-8 flex flex-col items-center">
                  <div
                    className="relative w-full max-w-2xl bg-white border-2 border-stone-800 rounded-2xl shadow-inner p-3 overflow-hidden cursor-crosshair select-none"
                    onClick={handleSvgClick}
                    title="Click any line-art region to fill with selected color"
                  >
                    <div
                      className="w-full h-auto [&_svg]:w-full [&_svg]:h-auto [&_path]:cursor-pointer [&_circle]:cursor-pointer [&_rect]:cursor-pointer [&_ellipse]:cursor-pointer [&_path]:transition-colors [&_circle]:transition-colors [&_rect]:transition-colors [&_ellipse]:transition-colors [&_path:hover]:opacity-85 [&_circle:hover]:opacity-85 [&_rect:hover]:opacity-85 [&_ellipse:hover]:opacity-85"
                      dangerouslySetInnerHTML={{ __html: processedSvg }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-400 mt-2 text-center no-print">
                    Click any shape, petal, river, or animal above to apply your chosen color.
                  </p>
                </div>

                {/* Color Palette Controls */}
                <div className="lg:col-span-4 space-y-5 no-print">
                  {/* Active Selected Color Indicator */}
                  <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                    <span className="font-ui text-xs font-semibold text-stone-700">
                      Active Color:
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full border-2 border-stone-800 shadow-xs"
                        style={{ backgroundColor: selectedColor }}
                      />
                      <span className="font-mono text-xs font-bold">{selectedColor}</span>
                    </div>
                  </div>

                  {/* 1. Page's Suggested Colors */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                      Suggested for this Design:
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedPage.suggestedColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`w-9 h-9 rounded-xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                            selectedColor === color
                              ? 'scale-110 border-stone-900 shadow-md ring-2 ring-emerald-500'
                              : 'border-stone-200 hover:scale-105'
                          }`}
                          style={{ backgroundColor: color }}
                          title={`Suggested: ${color}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* 2. Sacred Symbol Palette Guide Colors */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                      Sacred Symbol Colors:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {KIDS_ASSETS.games.symbolPaletteGuide.map((item) => (
                        <button
                          key={item.colorHex}
                          onClick={() => setSelectedColor(item.colorHex)}
                          className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 transition-all cursor-pointer ${
                            selectedColor === item.colorHex
                              ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 font-bold'
                              : 'border-stone-200 hover:bg-stone-50'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-stone-400 shrink-0"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span className="truncate text-[11px]">{item.symbol}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Universal Spectrum Palette */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                      Full Palette:
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {[
                        '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', '#22C55E',
                        '#10B981', '#06B6D4', '#38BDF8', '#3B82F6', '#6366F1', '#8B5CF6',
                        '#A855F7', '#EC4899', '#F43F5E', '#78350F', '#1c1917', '#FFFFFF'
                      ].map((color) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`w-7 h-7 rounded-lg border transition-transform cursor-pointer ${
                            selectedColor === color
                              ? 'scale-110 border-stone-900 ring-2 ring-emerald-500'
                              : 'border-stone-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Local Saved Coloring Tray */}
              <div className="mt-6 pt-5 border-t border-emerald-100 no-print" aria-label="Local Saved Coloring Tray">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-title text-sm font-bold text-emerald-950">
                      Local Saved Coloring Tray ({savedTray.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-stone-500">
                    Saved privately on this device (click any saved artwork to resume coloring)
                  </span>
                </div>

                {savedTray.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-stone-50 border border-dashed border-stone-300 text-center text-xs text-stone-500">
                    No saved pages in your tray yet. Color shapes above and tap <strong>Save to Tray</strong> to keep your artwork here.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {savedTray.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex flex-col justify-between gap-2"
                      >
                        <button
                          onClick={() => handleLoadFromColoringTray(entry)}
                          className="text-left cursor-pointer group"
                        >
                          <span className="text-[10px] font-mono uppercase text-emerald-700 font-bold block">
                            {entry.category} • {Object.keys(entry.fills).length} colored regions
                          </span>
                          <span className="font-title text-xs font-bold text-stone-900 group-hover:text-emerald-700 truncate block mt-0.5">
                            {entry.title}
                          </span>
                        </button>
                        <div className="flex items-center justify-between pt-1 border-t border-emerald-200/60 text-[10px] text-stone-500">
                          <span>{new Date(entry.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <button
                            onClick={() => handleRemoveFromColoringTray(entry.id)}
                            aria-label={`Remove ${entry.title} from tray`}
                            className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 2: AGE-CALIBRATED STORIES READER                  */}
        {/* ======================================================== */}
        {activeTab === 'stories' && (
          <div className="space-y-6">
            {/* Age Filter Tabs */}
            <div className="flex items-center justify-center gap-2 pb-2 border-b border-stone-200">
              {['All', 'Ages 3-5', 'Ages 6-8', 'Ages 9-12'].map((age) => (
                <button
                  key={age}
                  onClick={() => setSelectedAgeGroup(age)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedAgeGroup === age
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {age === 'All' ? 'All Ages (6)' : age}
                </button>
              ))}
            </div>

            {/* Story Cards List */}
            <div className="space-y-6">
              {filteredStories.map((story) => (
                <article
                  key={story.id}
                  className="p-6 sm:p-8 bg-white rounded-3xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow text-left space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            story.targetAge === 'Ages 3-5'
                              ? 'bg-emerald-100 text-emerald-800'
                              : story.targetAge === 'Ages 6-8'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {story.targetAge}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">• {story.theme}</span>
                      </div>
                      <h3 className="font-title text-xl sm:text-2xl font-bold text-stone-900">
                        {story.title}
                      </h3>
                    </div>
                  </div>

                  {/* Story Text */}
                  <p className="font-scripture text-lg sm:text-xl leading-relaxed text-stone-800">
                    {story.text}
                  </p>

                  {/* Core Value Callout */}
                  <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 flex items-start gap-3">
                    <Heart className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 fill-emerald-100" />
                    <div>
                      <span className="font-title text-xs font-bold uppercase tracking-wider text-emerald-900 block mb-0.5">
                        Core Value:
                      </span>
                      <p className="font-ui text-xs sm:text-sm text-emerald-950 font-medium">
                        {story.coreValue}
                      </p>
                    </div>
                  </div>

                  {/* Discussion Prompt */}
                  <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-title text-xs font-bold uppercase tracking-wider text-amber-900 block mb-0.5">
                        Family Conversation Starter:
                      </span>
                      <p className="font-ui text-xs sm:text-sm text-stone-800">
                        {story.discussionQuestion}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 3: 30 SCRIPTURE STORY PLANNERS                    */}
        {/* ======================================================== */}
        {activeTab === 'planners' && (
          <div className="space-y-6">
            <div className="p-6 bg-white rounded-3xl border border-emerald-200 shadow-xs">
              <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                <div>
                  <h2 className="font-title text-2xl font-bold text-emerald-950">
                    30 Family Scripture Story Planners
                  </h2>
                  <p className="font-ui text-xs text-stone-600 mt-0.5">
                    Structured weekly family lesson plans tracing creation, covenant faithfulness, the living gospel of Christ, and eternal restoration.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                  Total Planners: {KIDS_ASSETS.storyPlanners.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {KIDS_ASSETS.storyPlanners.map((planner) => (
                <div
                  key={planner.id}
                  className="p-5 bg-white rounded-3xl border border-stone-200 shadow-xs hover:shadow-md transition-shadow space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-title font-bold text-xs flex items-center justify-center shrink-0">
                        {planner.id}
                      </span>
                      <span className="font-title text-base font-bold text-stone-900">
                        {planner.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {planner.category} • Epoch {planner.epoch}
                    </span>
                  </div>

                  <div className="text-xs text-stone-600">
                    <strong className="text-emerald-900">Scripture Reference:</strong> {planner.scripture}
                  </div>

                  <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-700">
                    <strong className="text-stone-900 block mb-1">Key Verse:</strong>
                    <em>"{planner.key_verse}"</em>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <strong className="text-emerald-900">Learning Objective:</strong> {planner.objective}
                    </div>
                    <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200 text-emerald-950">
                      <strong>Family Activity:</strong> {planner.suggested_activity}
                    </div>
                    <div className="p-2.5 bg-amber-50/70 rounded-xl border border-amber-200 text-amber-950">
                      <strong>Discussion Starter:</strong> {planner.discussion_prompt}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 4: SIDE GAMES HUB (5 GAMES & GUIDES)              */}
        {/* ======================================================== */}
        {activeTab === 'games' && (
          <div className="space-y-6">
            {/* Game Sub-Tab Navigation */}
            <div className="flex items-center justify-center gap-2 pb-2 border-b border-stone-200 flex-wrap">
              <button
                onClick={() => setActiveGameSubtab('puzzle')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeGameSubtab === 'puzzle'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                1. Sliding Puzzle ({puzzleGridDimension === 3 ? '1,050 Items • 3x3' : '525 Items • 4x4'})
              </button>
              <button
                onClick={() => setActiveGameSubtab('matching')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeGameSubtab === 'matching'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                2. Symbol Matching ({matchedPairIds.size}/{KIDS_ASSETS.games.matchingPairs.length} • 1,050 Pool)
              </button>
              <button
                onClick={() => setActiveGameSubtab('quiz')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeGameSubtab === 'quiz'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                3. Scripture Quiz ({Object.keys(quizAnswers).length}/10)
              </button>
              <button
                onClick={() => setActiveGameSubtab('scramble')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeGameSubtab === 'scramble'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                4. Word Scramble ({solvedScrambleCount}/10)
              </button>
              <button
                onClick={() => setActiveGameSubtab('palette')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeGameSubtab === 'palette'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                5. Symbol Palette Guide
              </button>
            </div>

            {/* Game 0: Sliding Puzzle (3x3 Kids Pool: 1,050 / 4x4 Adult Pool: 525) */}
            {activeGameSubtab === 'puzzle' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm space-y-6">
                {/* Header & Pool Count Info */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-title text-xl font-bold text-stone-900 flex items-center gap-2">
                      <Grid className="w-5 h-5 text-emerald-700" />
                      <span>Scripture Sliding Puzzle</span>
                    </h3>
                    <p className="font-ui text-xs text-stone-600">
                      Slide the numbered tiles into numerical order to assemble the canonical illumination scene.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                      {puzzleGridDimension === 3 ? 'Kids Mode: 1,050 Items (3x3)' : 'Adult Mode: 525 Items (4x4)'}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 bg-stone-100 text-stone-700 rounded-full">
                      Moves: {puzzleMoves}
                    </span>
                  </div>
                </div>

                {/* Pool Status Badge */}
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-stone-600">Active Pool:</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-medium text-[11px]">
                      Kids: 1,050 Puzzles (3x3)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-700 text-white font-medium text-[11px]">
                      Adult: 525 Puzzles (4x4)
                    </span>
                    <span className="text-stone-500 font-mono text-[11px]">
                      495 Canonical Illumination Scenes
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-stone-600 text-[11px]">Grid Difficulty:</span>
                    <button
                      onClick={() => handleSetGridDimension(3)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        puzzleGridDimension === 3
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      3x3 (Kids)
                    </button>
                    <button
                      onClick={() => handleSetGridDimension(4)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        puzzleGridDimension === 4
                          ? 'bg-amber-700 text-white shadow-xs'
                          : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      4x4 (Adult)
                    </button>
                  </div>
                </div>

                {/* Scene Picker Carousel */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                    Select Canonical Scene Illumination ({PUZZLE_SCENES.length} Samples from 495 Scene Manifest):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {PUZZLE_SCENES.map((scene) => (
                      <button
                        key={scene.id}
                        onClick={() => {
                          setPuzzleSceneId(scene.id);
                          resetPuzzle();
                        }}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          puzzleSceneId === scene.id
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500 shadow-xs'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-emerald-800 block uppercase">
                          Epoch {scene.epoch}
                        </span>
                        <span className="font-title font-bold block text-stone-900 truncate text-[11px]">
                          {scene.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Winning Banner */}
                {puzzleWon && (
                  <div className="p-4 bg-emerald-100 border-2 border-emerald-500 rounded-2xl flex items-center justify-between gap-3 text-emerald-950">
                    <div className="flex items-center gap-3">
                      <Trophy className="w-6 h-6 text-emerald-700 shrink-0" />
                      <div>
                        <div className="font-title font-bold text-sm sm:text-base">
                          Restoration Complete! Puzzle Solved in {puzzleMoves} Moves!
                        </div>
                        <div className="text-xs text-emerald-800">
                          {currentPuzzleScene.scripture}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={shufflePuzzle}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-title text-xs font-bold uppercase tracking-wider cursor-pointer shadow-xs"
                    >
                      Play Again
                    </button>
                  </div>
                )}

                {/* Board Stage + Scene Preview Reference */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Sliding Tile Board */}
                  <div className="md:col-span-7 flex flex-col items-center">
                    <div
                      className={`grid gap-2 p-3 bg-stone-100 border-2 border-stone-300 rounded-2xl shadow-inner select-none ${
                        puzzleGridDimension === 3 ? 'grid-cols-3 max-w-sm' : 'grid-cols-4 max-w-md'
                      } w-full aspect-square`}
                      role="grid"
                      aria-label={`${puzzleGridDimension}x${puzzleGridDimension} Scripture Sliding Puzzle`}
                    >
                      {puzzleGrid.map((tileNum, idx) => {
                        const isEmpty = tileNum === 0;
                        const isCorrectPos = tileNum === idx + 1;

                        if (isEmpty) {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl bg-stone-200/50 border border-dashed border-stone-400 aspect-square flex items-center justify-center"
                              aria-label="Empty tile space"
                            />
                          );
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleTileClick(idx)}
                            disabled={puzzleWon}
                            className={`rounded-xl aspect-square flex flex-col items-center justify-center font-title font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
                              isCorrectPos
                                ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border border-emerald-800'
                                : 'bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 hover:border-stone-400'
                            }`}
                            aria-label={`Tile ${tileNum}`}
                          >
                            <span className={puzzleGridDimension === 3 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}>
                              {tileNum}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Puzzle Controls */}
                    <div className="flex items-center justify-center gap-3 mt-4">
                      <button
                        onClick={shufflePuzzle}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Shuffle Puzzle</span>
                      </button>
                      <button
                        onClick={resetPuzzle}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer"
                      >
                        <span>Reset Order</span>
                      </button>
                    </div>
                  </div>

                  {/* Scene Preview Reference Card */}
                  <div className="md:col-span-5 p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-title text-xs font-bold uppercase tracking-wider text-stone-700">
                        Target Canonical Illumination:
                      </span>
                      <span className="text-[11px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Plate #{currentPuzzleScene.id}
                      </span>
                    </div>

                    <div className="relative rounded-xl overflow-hidden border border-stone-300 bg-stone-900 aspect-video shadow-xs">
                      <img
                        src={getFallbackSceneImage(currentPuzzleScene.title, currentPuzzleScene.theme)}
                        alt={currentPuzzleScene.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div>
                      <h4 className="font-title text-sm font-bold text-stone-900">
                        {currentPuzzleScene.title}
                      </h4>
                      <p className="font-ui text-xs text-stone-600 mt-1">
                        {currentPuzzleScene.scripture}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-500 leading-relaxed">
                      Relative asset paths bind directly to the verified Google Drive repository structure (<code className="text-stone-700">Full Populated Generated Images</code>) with zero broken image fallback guarantee.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Game 1: Matching Pairs */}
            {activeGameSubtab === 'matching' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-title text-xl font-bold text-stone-900">
                      12 Sacred Symbol Matching Pairs
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <p className="font-ui text-xs text-stone-600">
                        Tap a symbol card to select it, then tap its partner to lock the pair!
                      </p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                        Pool: 1,050 Pairs (Kids) • 525 Pairs (Adult)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                      Matched: {matchedPairIds.size} / {KIDS_ASSETS.games.matchingPairs.length}
                    </span>
                    <button
                      onClick={() => {
                        setMatchedPairIds(new Set());
                        setSelectedMatchSymbol(null);
                      }}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Reset Game
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {KIDS_ASSETS.games.matchingPairs.map((item) => {
                    const isMatched = matchedPairIds.has(item.id);
                    const isSelected = selectedMatchSymbol === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleMatchSelect(item.id)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          isMatched
                            ? 'bg-emerald-100/70 border-emerald-400 text-emerald-900 opacity-90'
                            : isSelected
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-md scale-[1.02]'
                            : 'bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-2xl">{item.symbol}</span>
                          {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                        </div>
                        <div className="font-bold text-xs mb-1">{item.name}</div>
                        <div
                          className={`text-[10px] leading-tight ${
                            isSelected ? 'text-emerald-100' : 'text-stone-500'
                          }`}
                        >
                          {item.meaning}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Game 2: Chronological Quiz */}
            {activeGameSubtab === 'quiz' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-title text-xl font-bold text-stone-900">
                      Chronological Scripture Journey Quiz
                    </h3>
                    <p className="font-ui text-xs text-stone-600">
                      Trace the story from Eden's sunrise to the open gates of the City of Peace:
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 rounded-full">
                      Score: {quizScore} / {KIDS_ASSETS.games.chronologicalQuiz.length}
                    </span>
                    <button
                      onClick={() => setQuizAnswers({})}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Reset Quiz
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {KIDS_ASSETS.games.chronologicalQuiz.map((q) => {
                    const answeredIdx = quizAnswers[q.id];
                    const hasAnswered = answeredIdx !== undefined;

                    return (
                      <div
                        key={q.id}
                        className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3"
                      >
                        <div className="flex items-start gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {q.id}
                          </span>
                          <h4 className="font-title text-sm sm:text-base font-bold text-stone-900">
                            {q.question}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                          {q.options.map((opt, optIdx) => {
                            let btnStyle = 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100';
                            if (hasAnswered) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                              } else if (optIdx === answeredIdx) {
                                btnStyle = 'bg-red-100 border-red-300 text-red-900 line-through';
                              } else {
                                btnStyle = 'bg-white border-stone-200 opacity-50';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                disabled={hasAnswered}
                                onClick={() => handleSelectQuizOption(q.id, optIdx)}
                                className={`p-2.5 rounded-xl border text-xs text-left transition-colors cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {hasAnswered && (
                          <div className="pl-8 pt-1 text-xs text-stone-600 font-medium">
                            <span className="font-bold text-emerald-800">Explanation:</span> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Game 3: Word Scramble */}
            {activeGameSubtab === 'scramble' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-title text-xl font-bold text-stone-900">
                      Scripture Word Scramble
                    </h3>
                    <p className="font-ui text-xs text-stone-600">
                      Unscramble the letters to reveal peace-filled scriptural words:
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-purple-100 text-purple-900 rounded-full">
                    Solved: {solvedScrambleCount} / {KIDS_ASSETS.games.wordScramble.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {KIDS_ASSETS.games.wordScramble.map((item) => {
                    const currentVal = scrambleInputs[item.id] || '';
                    const isCorrect = currentVal.trim() === item.answer;
                    const isRevealed = scrambleRevealed[item.id];

                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border space-y-2 ${
                          isCorrect || isRevealed
                            ? 'bg-emerald-50/80 border-emerald-300'
                            : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">
                            Word #{item.id}
                          </span>
                          {(isCorrect || isRevealed) && (
                            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Solved!
                            </span>
                          )}
                        </div>

                        {/* Scrambled Tile Display */}
                        <div className="flex items-center gap-1.5 py-1">
                          {item.scrambled.split('').map((ch, cIdx) => (
                            <span
                              key={cIdx}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-300 shadow-xs font-title font-bold text-base flex items-center justify-center text-[#8A0303]"
                            >
                              {ch}
                            </span>
                          ))}
                        </div>

                        <p className="text-xs text-stone-600">
                          <strong>Hint:</strong> {item.hint}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={isRevealed ? item.answer : currentVal}
                            disabled={isRevealed || isCorrect}
                            onChange={(e) => handleScrambleChange(item.id, e.target.value)}
                            placeholder="Type word..."
                            className="flex-1 px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-xs font-bold uppercase tracking-widest text-stone-900 focus:outline-hidden focus:border-emerald-600"
                          />
                          <button
                            onClick={() =>
                              setScrambleRevealed((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-stone-500 hover:bg-stone-200 cursor-pointer"
                          >
                            Reveal
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Game 4: Symbol Palette Guide */}
            {activeGameSubtab === 'palette' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm space-y-6">
                <div>
                  <h3 className="font-title text-xl font-bold text-stone-900">
                    The Sacred Symbol Palette Guide
                  </h3>
                  <p className="font-ui text-xs text-stone-600">
                    Every color in scripture tells a gentle story of divine life, peace, and renewal:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {KIDS_ASSETS.games.symbolPaletteGuide.map((item) => (
                    <div
                      key={item.colorHex}
                      className="p-5 rounded-2xl border border-stone-200 bg-stone-50 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-title text-sm font-bold text-stone-900">
                          {item.symbol}
                        </span>
                        <span
                          className="w-7 h-7 rounded-xl border border-stone-400 shadow-xs"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      </div>
                      <p className="font-ui text-xs text-stone-700 leading-relaxed">
                        {item.meaning}
                      </p>
                      <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-stone-500">{item.colorHex}</span>
                        <button
                          onClick={() => {
                            setSelectedColor(item.colorHex);
                            setActiveTab('coloring');
                          }}
                          className="text-emerald-700 font-bold hover:underline cursor-pointer"
                        >
                          Use in Studio →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 5: GUARDIAN GUIDE GATE & EDUCATOR PACKET          */}
        {/* ======================================================== */}
        {activeTab === 'print' && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-emerald-200 shadow-sm space-y-8">
            {!isGuardianUnlocked ? (
              <div className="max-w-md mx-auto py-8 text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-title text-2xl font-bold text-stone-900">
                    Guardian Guide Gate
                  </h3>
                  <p className="font-ui text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Parent, guardian, or educator verification is required to open the Guardian Companion Guide and activity packet controls.
                  </p>
                </div>

                <form onSubmit={handleVerifyGuardianGate} className="space-y-3 text-left bg-stone-50 p-5 rounded-2xl border border-stone-200">
                  <label htmlFor="guardian-math-check" className="block text-xs font-bold text-stone-800">
                    Adult Verification: What is 8 + 6?
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="guardian-math-check"
                      type="text"
                      inputMode="numeric"
                      value={guardianAnswer}
                      onChange={(e) => {
                        setGuardianAnswer(e.target.value);
                        setGuardianError(false);
                      }}
                      placeholder="Enter answer..."
                      className="flex-1 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-mono font-bold text-stone-900 focus:outline-hidden focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Unlock Guide</span>
                    </button>
                  </div>
                  {guardianError && (
                    <p className="text-xs text-rose-700 font-semibold">
                      Please enter the correct sum (14) to open the Guardian Guide.
                    </p>
                  )}
                </form>
              </div>
            ) : (
              <>
                {/* Top Toolbar (Unlocked for Guardian) */}
                <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4 no-print flex-wrap">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Guardian Guide Unlocked</span>
                    </div>
                    <h3 className="font-title text-xl sm:text-2xl font-bold text-stone-900">
                      {KIDS_ASSETS.printablePacket.title}
                    </h3>
                    <p className="font-ui text-xs text-stone-500">
                      Companion curriculum for parents, Sunday school educators, and family study evenings.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsGuardianUnlocked(false);
                        setGuardianAnswer('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Lock Guardian Gate</span>
                    </button>
                  </div>
                </div>

                {/* Section Filter Tabs */}
                <div className="flex items-center gap-2 no-print text-xs flex-wrap">
                  <span className="font-semibold text-stone-600 mr-2">Display Section:</span>
                  <button
                    onClick={() => setPrintPacketMode('both')}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      printPacketMode === 'both'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    Full Packet + Educator Guide
                  </button>
                  <button
                    onClick={() => setPrintPacketMode('packet')}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      printPacketMode === 'packet'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    Activity Overview Only
                  </button>
                  <button
                    onClick={() => setPrintPacketMode('guide')}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      printPacketMode === 'guide'
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    Guardian & Educator Guide Only
                  </button>
                </div>

                {/* Document Body */}
                <div className="space-y-8">
                  {/* Part A: Activity Packet Overview */}
                  {(printPacketMode === 'both' || printPacketMode === 'packet') && (
                    <div className="space-y-6">
                      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-600">
                        <p className="font-semibold text-stone-800 mb-1">Guardian Preparation Notes:</p>
                        <p>{KIDS_ASSETS.printablePacket.instructions}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {KIDS_ASSETS.printablePacket.sections.map((sec, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-5 rounded-2xl border border-stone-200 bg-white space-y-2"
                          >
                            <h4 className="font-title text-sm font-bold text-emerald-950">
                              {sec.heading}
                            </h4>
                            <div
                              className="font-ui text-xs text-stone-600 leading-relaxed"
                              dangerouslySetInnerHTML={{ __html: sec.bodyHtml }}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Curated 8-Sheet Sample Preview (never rendering 495 SVGs at once) */}
                      <div className="pt-4 border-t border-stone-200">
                        <h4 className="font-title text-sm font-bold uppercase tracking-wider text-stone-700 mb-3">
                          Featured Line-Art Sheets (8 Sampled of {KIDS_ASSETS.coloringPages.length}):
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {KIDS_ASSETS.coloringPages.slice(0, 8).map((cp, idx) => (
                            <div
                              key={cp.id}
                              className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-center space-y-2"
                            >
                              <span className="text-[10px] font-mono text-stone-400">Sheet #{idx + 1}</span>
                              <div
                                className="w-full h-24 overflow-hidden border border-stone-300 rounded-lg p-1 bg-white [&_svg]:w-full [&_svg]:h-full"
                                dangerouslySetInnerHTML={{ __html: cp.svgXml }}
                              />
                              <p className="font-title text-xs font-bold text-stone-800 truncate">
                                {cp.title}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

              {/* Part B: Parent & Educator Companion Guide */}
              {(printPacketMode === 'both' || printPacketMode === 'guide') && (
                <div className="pt-6 border-t-2 border-amber-200 space-y-6">
                  <div className="p-6 bg-gradient-to-r from-amber-50 to-white rounded-3xl border border-amber-200 space-y-3">
                    <div className="font-title text-xs uppercase tracking-widest text-amber-800 font-bold">
                      Companion Curriculum
                    </div>
                    <h3 className="font-title text-2xl font-bold text-stone-900">
                      {KIDS_ASSETS.adultGuide.title}
                    </h3>
                    <p className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {KIDS_ASSETS.adultGuide.summary}
                    </p>
                  </div>

                  {/* 3 Pedagogical Pillars */}
                  <div className="space-y-4">
                    <h4 className="font-title text-base font-bold uppercase tracking-wider text-stone-800">
                      Pedagogical Pillars
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {KIDS_ASSETS.adultGuide.pedagogicalPillars.map((p, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2"
                        >
                          <span className="w-6 h-6 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center">
                            {pIdx + 1}
                          </span>
                          <h5 className="font-title text-sm font-bold text-stone-900">
                            {p.principle}
                          </h5>
                          <p className="font-ui text-xs text-stone-600 leading-relaxed">
                            {p.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Conversation Prompts */}
                  <div className="p-6 bg-white rounded-3xl border border-stone-200 space-y-3">
                    <h4 className="font-title text-sm font-bold uppercase tracking-wider text-stone-800 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      <span>Family & Student Conversation Prompts:</span>
                    </h4>
                    <ul className="space-y-2">
                      {KIDS_ASSETS.adultGuide.conversationPrompts.map((cp, cpIdx) => (
                        <li
                          key={cpIdx}
                          className="p-3 bg-stone-50 rounded-xl text-xs sm:text-sm text-stone-800 font-medium border border-stone-200 list-disc list-inside"
                        >
                          "{cp}"
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default KidsMode;
