/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { StoryChunk, SearchMatch, ReaderTheme, LineSpacing, PageWidth } from '../types/scripture';
import { TranslationDictionary } from '../data/translations';
import { CANON_115_BOOKS, CanonicalBookInfo } from '../data/canonicalMap';
import { OpeningPage } from './OpeningPage';
import {
  ArrowUp,
  BookmarkPlus,
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lock,
  BookOpen
} from 'lucide-react';
import { sanitizeCanonProse } from '../utils/canonSanitizer';
import {
  HydratedBookProse,
  hydrateBooksFromContinuousCorpus,
  loadOptionalExternal115Corpus
} from '../services/corpus115Loader';

const NINE_EPOCHS = [
  { num: 1, label: 'Creation' },
  { num: 2, label: 'Patriarchs' },
  { num: 3, label: 'Exodus' },
  { num: 4, label: 'Prophets' },
  { num: 5, label: 'Incarnation' },
  { num: 6, label: 'Ministry' },
  { num: 7, label: 'Passion' },
  { num: 8, label: 'Church' },
  { num: 9, label: 'New Era' }
];

interface ReaderViewProps {
  t: TranslationDictionary;
  chunks: StoryChunk[];
  theme: ReaderTheme;
  isBold: boolean;
  fontSize: number;
  lineSpacing: LineSpacing;
  pageWidth: PageWidth;
  searchQuery: string;
  searchMatches: SearchMatch[];
  activeMatchIndex: number;
  onAddBookmark: (chunkIndex: number, previewText: string) => void;
  isUnlocked: boolean;
  onReturnToTop: () => void;
  appMode: 'epoch' | 'study115';
  isBook116Enabled?: boolean;
  continuousStory?: string;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  t,
  chunks,
  theme,
  isBold,
  fontSize,
  lineSpacing,
  pageWidth,
  searchQuery,
  searchMatches,
  activeMatchIndex,
  onAddBookmark,
  onReturnToTop,
  appMode,
  isBook116Enabled = false,
  continuousStory = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeMatchRef = useRef<HTMLSpanElement>(null);

  // 115-Book picker starts collapsed until explicitly expanded by user
  const [isPickerExpanded, setIsPickerExpanded] = useState<boolean>(false);
  const [selectedBookIds, setSelectedBookIds] = useState<number[]>([]);
  const [studyPage, setStudyPage] = useState<number>(1);
  const [activeEpochJump, setActiveEpochJump] = useState<number>(1);
  const [externalCorpusMap, setExternalCorpusMap] = useState<Map<number, HydratedBookProse> | null>(null);

  // Lazily check for optional verified external per-book JSON when study115 activates
  useEffect(() => {
    if (appMode !== 'study115') return;
    let active = true;
    loadOptionalExternal115Corpus().then((ext) => {
      if (active && ext) setExternalCorpusMap(ext);
    });
    return () => {
      active = false;
    };
  }, [appMode]);

  // Hydrate full multi-chapter prose for Books 001–115 from verified 12.56 MB corpus (or external JSON)
  const hydratedCorpusMap = useMemo(() => {
    if (appMode !== 'study115') return new Map<number, HydratedBookProse>();
    return hydrateBooksFromContinuousCorpus(continuousStory, externalCorpusMap);
  }, [appMode, continuousStory, externalCorpusMap]);

  // Reset study page whenever selected book set changes
  useEffect(() => {
    setStudyPage(1);
  }, [selectedBookIds, isBook116Enabled]);

  // Scroll active search match into view smoothly
  useEffect(() => {
    if (searchMatches.length > 0 && searchMatches[activeMatchIndex]) {
      const activeElement = document.getElementById(`search-match-${activeMatchIndex}`);
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeMatchIndex, searchMatches]);

  const getThemeClasses = () => {
    switch (theme) {
      case 'blood-red':
      case 'light':
        return {
          wrapper: 'bg-white text-stone-900',
          banner: 'bg-[#8A0303] text-white',
          divider: 'border-t border-[#8A0303]/30 text-[#8A0303]',
          selection: 'selection:bg-[#8A0303]/20 selection:text-[#8A0303]',
          subbar: 'bg-stone-50/95 border-stone-200 text-stone-800'
        };
      case 'sepia':
        return {
          wrapper: 'bg-[#FBF0D9] text-[#2C2416]',
          banner: 'bg-[#8A0303] text-[#FBF0D9]',
          divider: 'border-t border-[#8A0303]/30 text-[#8A0303]',
          selection: 'selection:bg-[#8A0303]/20 selection:text-[#8A0303]',
          subbar: 'bg-[#F4E6C8]/95 border-amber-300/60 text-[#2C2416]'
        };
      case 'high-contrast':
      case 'contrast-black':
        return {
          wrapper: 'bg-black text-white',
          banner: 'bg-[#161B22] text-[#D4AF37] border-2 border-yellow-400',
          divider: 'border-t-2 border-yellow-400 text-yellow-300',
          selection: 'selection:bg-yellow-400 selection:text-black',
          subbar: 'bg-[#111111]/95 border-yellow-400/50 text-white'
        };
      case 'dark':
      default:
        return {
          wrapper: 'bg-[#0D1117] text-[#F0F6FC]',
          banner: 'bg-[#161B22] text-[#D4AF37] border border-[#DC143C]/40',
          divider: 'border-t border-[#30363D] text-[#D4AF37]',
          selection: 'selection:bg-[#DC143C]/30 selection:text-white',
          subbar: 'bg-[#161B22]/95 border-[#30363D] text-[#F0F6FC]'
        };
    }
  };

  const currentStyles = getThemeClasses();

  const getWidthClass = () => {
    switch (pageWidth) {
      case 'wide':
        return 'max-w-5xl';
      case 'full':
        return 'max-w-7xl';
      case 'standard':
      default:
        return 'max-w-3xl';
    }
  };

  const getLineHeight = () => {
    switch (lineSpacing) {
      case 'tight':
        return 1.45;
      case 'relaxed':
        return 2.15;
      case 'normal':
      default:
        return 1.8;
    }
  };

  const toggleBookSelection = (id: number) => {
    setSelectedBookIds((prev) =>
      prev.includes(id) ? prev.filter((bId) => bId !== id) : [...prev, id]
    );
  };

  const handleJumpToEpoch = (epochNum: number) => {
    setActiveEpochJump(epochNum);
    if (epochNum === 1) {
      const startEl = document.getElementById('the-beginning-banner');
      if (startEl) startEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const targetDivider = document.getElementById(`epoch-divider-${epochNum}`);
    if (targetDivider) {
      targetDivider.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    // Fallback: locate first chunk matching epochNum
    const firstMatchingChunk = chunks.find((c) => c.epochNumber === epochNum);
    if (firstMatchingChunk) {
      const el = document.getElementById(`chunk-${firstMatchingChunk.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderHighlightedText = (chunkIndex: number, text: string) => {
    if (!searchQuery || !searchQuery.trim()) {
      return text;
    }

    const matchesInChunk = searchMatches.filter((m) => m.chunkIndex === chunkIndex);
    if (matchesInChunk.length === 0) {
      return text;
    }

    const elements: React.ReactNode[] = [];
    let lastIdx = 0;

    matchesInChunk.forEach((match) => {
      const start = match.offset;
      const end = start + match.length;

      if (start > lastIdx) {
        elements.push(text.slice(lastIdx, start));
      }

      const isActive = match.matchIndex === activeMatchIndex;

      elements.push(
        <mark
          key={`match-${match.matchIndex}`}
          id={`search-match-${match.matchIndex}`}
          ref={isActive ? activeMatchRef : null}
          className={`rounded px-1 transition-all duration-150 ${
            isActive
              ? 'bg-amber-400 text-black font-bold ring-2 ring-amber-600 shadow-xs'
              : 'bg-yellow-200/80 text-black'
          }`}
        >
          {text.slice(start, end)}
        </mark>
      );

      lastIdx = end;
    });

    if (lastIdx < text.length) {
      elements.push(text.slice(lastIdx));
    }

    return elements;
  };

  // Strict numerical 001-115 boundaries (Book 116 OFF by default; 117-120 Coming Soon)
  const displayedBooks = useMemo(() => {
    if (selectedBookIds.length > 0) {
      return CANON_115_BOOKS.filter((b) => selectedBookIds.includes(b.id)).sort(
        (a, b) => a.id - b.id
      );
    }
    const maxDefaultId = isBook116Enabled ? 116 : 115;
    return CANON_115_BOOKS.filter((b) => b.id >= 1 && b.id <= maxDefaultId).sort(
      (a, b) => a.id - b.id
    );
  }, [selectedBookIds, isBook116Enabled]);

  const selectPartition = (startId: number, count: number) => {
    const ids = Array.from({ length: count }, (_, i) => startId + i);
    setSelectedBookIds(ids);
  };

  const formatBookNum = (id: number) => String(id).padStart(3, '0');

  return (
    <div
      ref={containerRef}
      className={`min-h-screen transition-colors duration-200 ${currentStyles.wrapper} ${currentStyles.selection}`}
      style={{
        fontWeight: isBold ? 700 : 400
      }}
    >
      {/* ================================================================= */}
      {/* GENRE 2: 115-BOOK STRICT NUMERICAL STUDY VIEW (001-115)           */}
      {/* ================================================================= */}
      {appMode === 'study115' ? (
        <div className="w-full" data-genre="study115">
          {/* Collapsible 001-115 Book Study Picker Bar (Collapsed by default) */}
          <div className={`sticky top-[81px] z-30 border-b px-4 py-2.5 no-print shadow-xs backdrop-blur-md ${currentStyles.subbar}`}>
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <Layers className="w-4 h-4 text-[#8A0303]" />
                <span className="font-title text-xs font-bold uppercase tracking-wider">
                  001–115 Clean Canon Study View
                </span>
                <span className="text-xs opacity-75">
                  {selectedBookIds.length === 0
                    ? isBook116Enabled
                      ? 'Showing Books 001–116 (Book 116 Enabled)'
                      : 'Showing Books 001–115 strictly (Book 116 OFF)'
                    : `${selectedBookIds.length} book${selectedBookIds.length === 1 ? '' : 's'} selected`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {selectedBookIds.length > 0 && (
                  <button
                    onClick={() => setSelectedBookIds([])}
                    className="px-2.5 py-1 rounded-full text-xs text-[#8A0303] bg-[#8A0303]/10 hover:bg-[#8A0303]/20 font-semibold cursor-pointer"
                  >
                    Reset to 001–115
                  </button>
                )}
                <button
                  onClick={() => setIsPickerExpanded((prev) => !prev)}
                  aria-expanded={isPickerExpanded}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#8A0303] hover:bg-[#6D0202] text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                >
                  <span>{isPickerExpanded ? 'Collapse 001–115 Picker' : 'Expand 001–115 Picker'}</span>
                  {isPickerExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {isPickerExpanded && (
              <div className="max-w-7xl mx-auto pt-3 mt-2.5 border-t border-stone-200/70 space-y-2.5">
                {/* Partition Quick Filters */}
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60 mr-1">
                    Partitions:
                  </span>
                  <button
                    onClick={() => setSelectedBookIds([])}
                    className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                      selectedBookIds.length === 0
                        ? 'bg-[#8A0303] text-white'
                        : 'bg-stone-200/80 text-stone-800 hover:bg-stone-300'
                    }`}
                  >
                    All 001–115
                  </button>
                  <button
                    onClick={() => selectPartition(1, 24)}
                    className="px-2.5 py-1 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    001–024
                  </button>
                  <button
                    onClick={() => selectPartition(25, 24)}
                    className="px-2.5 py-1 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    025–048
                  </button>
                  <button
                    onClick={() => selectPartition(49, 24)}
                    className="px-2.5 py-1 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    049–072
                  </button>
                  <button
                    onClick={() => selectPartition(73, 24)}
                    className="px-2.5 py-1 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    073–096
                  </button>
                  <button
                    onClick={() => selectPartition(97, 19)}
                    className="px-2.5 py-1 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    097–115
                  </button>
                  <button
                    onClick={() => setSelectedBookIds([116, 117, 118, 119, 120])}
                    className="px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-semibold cursor-pointer"
                  >
                    New Era (116–120)
                  </button>
                </div>

                {/* Tradition Filters */}
                <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60 mr-1">
                    Traditions:
                  </span>
                  <button
                    onClick={() => selectPartition(1, 39)}
                    className="px-2 py-0.5 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    Tanakh (001–039)
                  </button>
                  <button
                    onClick={() => selectPartition(40, 14)}
                    className="px-2 py-0.5 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    Deuterocanon (040–053)
                  </button>
                  <button
                    onClick={() => selectPartition(54, 12)}
                    className="px-2 py-0.5 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    Ethiopic (054–065)
                  </button>
                  <button
                    onClick={() => selectPartition(66, 23)}
                    className="px-2 py-0.5 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    Apostolic & Wisdom (066–088)
                  </button>
                  <button
                    onClick={() => selectPartition(89, 27)}
                    className="px-2 py-0.5 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-800 font-medium cursor-pointer"
                  >
                    New Testament (089–115)
                  </button>
                </div>

                {/* 001-120 Numerical Book Toggle Grid */}
                <div className="max-h-36 overflow-y-auto grid grid-cols-6 sm:grid-cols-12 md:grid-cols-20 gap-1 text-[11px]">
                  {CANON_115_BOOKS.map((b) => {
                    const isSelected = selectedBookIds.includes(b.id);
                    const isComingSoonSlot = b.id >= 117;
                    return (
                      <button
                        key={b.id}
                        onClick={() => toggleBookSelection(b.id)}
                        className={`p-1 rounded border text-center font-mono transition-all cursor-pointer truncate ${
                          isSelected
                            ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold shadow-xs'
                            : isComingSoonSlot
                            ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                            : 'bg-white text-stone-800 border-stone-200 hover:bg-stone-100'
                        }`}
                        title={`Book ${formatBookNum(b.id)}: ${b.title}${isComingSoonSlot ? ' (Coming Soon)' : ''}`}
                      >
                        {formatBookNum(b.id)}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[11px] opacity-75 pt-1">
                  <span>Strict numerical boundaries: Books 001–115 active.</span>
                  <span className="font-semibold text-amber-800">
                    Book 116: {isBook116Enabled ? 'ON' : 'OFF by default'} • Books 117–120: Coming Soon
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Distinct Books Rendered In Strict Numerical Order (Full Multi-Chapter Prose) */}
          <div
            className={`mx-auto px-4 sm:px-6 md:px-8 pb-20 ${getWidthClass()}`}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: getLineHeight()
            }}
            aria-label="Distinct 001-115 Canonical Books"
          >
            {(() => {
              const BOOKS_PER_PAGE = 5;
              const totalStudyPages = Math.max(1, Math.ceil(displayedBooks.length / BOOKS_PER_PAGE));
              const safePage = Math.min(Math.max(1, studyPage), totalStudyPages);
              const pageBooks = displayedBooks.slice(
                (safePage - 1) * BOOKS_PER_PAGE,
                safePage * BOOKS_PER_PAGE
              );

              return (
                <>
                  {/* Book-Set Pagination Bar when viewing more than 5 books */}
                  {displayedBooks.length > BOOKS_PER_PAGE && (
                    <div className="mt-6 mb-2 p-3 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between gap-3 flex-wrap text-xs font-ui no-print">
                      <div className="flex items-center gap-2 text-stone-700 font-medium">
                        <BookOpen className="w-4 h-4 text-[#8A0303]" />
                        <span>
                          Showing full multi-chapter prose for Books{' '}
                          <strong>
                            {formatBookNum(pageBooks[0]?.id ?? 1)}–{formatBookNum(pageBooks[pageBooks.length - 1]?.id ?? 1)}
                          </strong>{' '}
                          (Page {safePage} of {totalStudyPages} • {displayedBooks.length} books total)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setStudyPage((p) => Math.max(1, p - 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          disabled={safePage <= 1}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-stone-300 text-stone-800 font-semibold hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Prev Books</span>
                        </button>
                        <button
                          onClick={() => {
                            setStudyPage((p) => Math.min(totalStudyPages, p + 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          disabled={safePage >= totalStudyPages}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#8A0303] text-white font-semibold hover:bg-[#6D0202] disabled:opacity-40 cursor-pointer"
                        >
                          <span>Next Books</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {pageBooks.map((book: CanonicalBookInfo) => {
                    const isInactiveStub = book.status === 'INACTIVE_STUB';
                    const isComingSoon =
                      book.id >= 117 ||
                      isInactiveStub ||
                      book.status === 'COMING_SOON' ||
                      book.status === 'RESERVED_UNPOPULATED';
                    const isBook116LockedOff = book.id === 116 && !isBook116Enabled;
                    const hydrated = book.id <= 115 ? hydratedCorpusMap.get(book.id) : undefined;
                    const sanitizedExcerpt = sanitizeCanonProse(book.modernEnglishExcerpt);
                    const hasFullCorpusProse = Boolean(hydrated && hydrated.paragraphs.length > 0);
                    const isUnpopulated =
                      isComingSoon ||
                      (!hasFullCorpusProse &&
                        (!sanitizedExcerpt ||
                          sanitizedExcerpt.includes('Coming Soon') ||
                          sanitizedExcerpt.includes('Unpopulated')));

                    return (
                      <article
                        key={book.id}
                        id={`chunk-${book.id}`}
                        data-book-id={book.id}
                        className="my-8 p-6 sm:p-8 bg-white text-stone-900 border border-stone-200 rounded-3xl shadow-sm space-y-5 scroll-mt-32 transition-all relative group"
                      >
                        {/* Strict Numerical Boundary Header */}
                        <header className="border-b border-stone-200 pb-4">
                          <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-3 py-1 rounded-full bg-[#8A0303] text-white font-mono text-xs font-bold shadow-xs">
                                Book {formatBookNum(book.id)}
                              </span>
                              <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 font-ui text-xs font-semibold border border-stone-200">
                                {book.groupName}
                              </span>
                              {hasFullCorpusProse && hydrated && (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[11px] font-semibold">
                                  {hydrated.wordCount.toLocaleString()} words • {hydrated.paragraphs.length} paragraphs
                                </span>
                              )}
                              {isComingSoon && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
                                  <Lock className="w-3 h-3" />
                                  <span>{isInactiveStub ? 'Inactive Stub • Coming Soon' : 'Coming Soon'}</span>
                                </span>
                              )}
                              {isBook116LockedOff && (
                                <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[11px] font-bold">
                                  Book 116 OFF (Enable via New Era)
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() =>
                                onAddBookmark(
                                  book.id,
                                  `Book ${formatBookNum(book.id)} — ${book.title}: ${(hydrated?.paragraphs[0] || sanitizedExcerpt || book.summary).slice(0, 100)}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                              title="Bookmark this book"
                            >
                              <BookmarkPlus className="w-3.5 h-3.5 text-[#8A0303]" />
                              <span>Bookmark</span>
                            </button>
                          </div>

                          <h2 className="font-title text-2xl sm:text-3xl font-bold text-[#8A0303] tracking-wide">
                            {book.title}
                          </h2>

                          {book.significance && (
                            <p className="font-ui text-xs text-stone-500 mt-1 italic">
                              {book.significance}
                            </p>
                          )}
                        </header>

                        {/* Section 1: Separated Canonical Summary & Historical Witness Card */}
                        {book.summary && (
                          <section
                            aria-label={`Summary of ${book.title}`}
                            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 text-xs sm:text-sm text-stone-700 leading-relaxed font-ui"
                          >
                            <span className="font-title text-xs font-bold text-stone-900 uppercase tracking-wider block mb-1">
                              Canonical Summary &amp; Historical Witness
                            </span>
                            <p>{sanitizeCanonProse(book.summary)}</p>
                          </section>
                        )}

                        {/* Section 2: Complete Multi-Chapter Modern English Prose (Zero Truncation) */}
                        <section
                          aria-label={`Full text of ${book.title}`}
                          data-book-prose={book.id}
                          className="pt-1"
                        >
                          {isBook116LockedOff ? (
                            <div className="p-5 bg-stone-100 border border-stone-200 rounded-2xl text-stone-700 text-xs font-ui">
                              <strong>Book 116 is OFF by default.</strong> Open <em>New Era</em> in the top bar to enable Book 116 for extended study.
                            </div>
                          ) : hasFullCorpusProse && hydrated ? (
                            <div className="p-5 sm:p-7 bg-[#FFFEFA] rounded-2xl border border-stone-200/90 space-y-4">
                              <div className="flex items-center justify-between border-b border-stone-200/70 pb-2 text-[11px] font-ui text-stone-500 uppercase tracking-wider">
                                <span className="font-title font-bold text-[#8A0303]">
                                  Complete Modern English Text — Book {formatBookNum(book.id)}
                                </span>
                                <span className="font-mono">
                                  Full Multi-Chapter Prose ({hydrated.paragraphs.length} sections)
                                </span>
                              </div>
                              <div className="font-scripture text-stone-900 leading-relaxed text-justify space-y-5">
                                {hydrated.paragraphs.map((paragraph, pIdx) => (
                                  <p key={`${book.id}-p-${pIdx}`} className="relative">
                                    {paragraph}
                                  </p>
                                ))}
                              </div>
                            </div>
                          ) : !isUnpopulated ? (
                            <div className="font-scripture text-stone-900 leading-relaxed text-justify p-4 sm:p-6 bg-stone-50/50 rounded-2xl border border-stone-100">
                              <p>{sanitizedExcerpt}</p>
                            </div>
                          ) : (
                            <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs font-ui">
                              <span className="font-bold block mb-1">
                                {isInactiveStub
                                  ? 'Inactive Stub — Coming Soon'
                                  : 'Coming Soon — Reserved Canon Slot'}
                              </span>
                              <span>
                                No canonical prose is fabricated for reserved Books 117–120.
                              </span>
                            </div>
                          )}
                        </section>
                      </article>
                    );
                  })}

                  {/* Bottom Pagination Controls */}
                  {displayedBooks.length > BOOKS_PER_PAGE && (
                    <div className="pt-4 pb-2 flex items-center justify-center gap-3 text-xs font-ui no-print">
                      <button
                        onClick={() => {
                          setStudyPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        disabled={safePage <= 1}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-stone-300 text-stone-800 font-semibold hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous 5 Books</span>
                      </button>
                      <span className="font-mono text-stone-500">
                        Page {safePage} / {totalStudyPages}
                      </span>
                      <button
                        onClick={() => {
                          setStudyPage((p) => Math.min(totalStudyPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        disabled={safePage >= totalStudyPages}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#8A0303] text-white font-semibold hover:bg-[#6D0202] disabled:opacity-40 cursor-pointer"
                      >
                        <span>Next 5 Books</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </>
              );
            })()}

            {/* Return to Top CTA */}
            <div className="text-center pt-6 no-print">
              <button
                onClick={onReturnToTop}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-current text-xs font-title tracking-wider uppercase hover:opacity-80 transition-opacity cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{t.returnToTop}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* GENRE 1: EPOCH CONTINUOUS NARRATIVE WITH 9-EPOCH JUMP BAR         */
        /* ================================================================= */
        <div className="w-full" data-genre="epoch">
          {/* 9-Epoch Jump Bar */}
          <nav
            aria-label="9-Epoch Navigation Bar"
            className={`sticky top-[81px] z-30 border-b px-4 py-2 no-print backdrop-blur-md shadow-xs ${currentStyles.subbar}`}
          >
            <div className="max-w-5xl mx-auto flex items-center justify-center gap-1.5 flex-wrap py-0.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-title font-bold uppercase tracking-widest opacity-70 mr-1 shrink-0">
                <Compass className="w-3.5 h-3.5 text-[#8A0303]" />
                <span>Epochs:</span>
              </span>
              {NINE_EPOCHS.map((ep) => (
                <button
                  key={ep.num}
                  onClick={() => handleJumpToEpoch(ep.num)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    activeEpochJump === ep.num
                      ? 'bg-[#8A0303] text-white shadow-xs'
                      : 'bg-stone-200/70 text-stone-800 hover:bg-stone-300/90'
                  }`}
                >
                  {ep.num}. {ep.label}
                </button>
              ))}
            </div>
          </nav>

          {/* Dedicated Opening Dedication Page */}
          <OpeningPage
            t={t}
            onBeginReading={() => {
              const banner = document.getElementById('the-beginning-banner');
              if (banner) {
                banner.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          />

          {/* THE BEGINNING Banner (Epoch 1 Anchor) */}
          <div id="the-beginning-banner" className="w-full my-12 text-center select-none scroll-mt-32">
            <div
              className={`py-4 sm:py-5 px-6 shadow-md ${currentStyles.banner} font-title text-xl sm:text-2xl md:text-3xl font-extrabold tracking-[0.25em] uppercase`}
            >
              {t.theBeginning}
            </div>
          </div>

          {/* Continuous Narrative Prose */}
          <div
            className={`mx-auto px-4 sm:px-6 md:px-8 font-scripture pb-20 ${getWidthClass()}`}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: getLineHeight()
            }}
            aria-label="Continuous Scripture Prose"
          >
            {chunks.map((chunk, idx) => (
              <React.Fragment key={chunk.id}>
                {chunk.renderEpochDivider &&
                  chunk.epochNumber &&
                  chunk.epochNumber >= 2 &&
                  chunk.epochNumber <= 9 && (
                    <div
                      id={`epoch-divider-${chunk.epochNumber}`}
                      className="my-12 sm:my-16 flex items-center justify-center gap-4 no-print select-none scroll-mt-32"
                      role="separator"
                      aria-label={`Epoch ${chunk.epochNumber}`}
                    >
                      <div className={`h-[1px] flex-1 ${currentStyles.divider}`} />
                      <div className="font-title text-xs sm:text-sm uppercase tracking-[0.3em] font-semibold px-2 opacity-85">
                        Epoch {chunk.epochNumber}
                      </div>
                      <div className={`h-[1px] flex-1 ${currentStyles.divider}`} />
                    </div>
                  )}

                <p
                  id={`chunk-${chunk.id}`}
                  className="mb-6 sm:mb-8 text-justify transition-opacity duration-150 relative group"
                  data-epoch={chunk.epochNumber}
                >
                  <button
                    onClick={() => onAddBookmark(chunk.id, chunk.text.slice(0, 100))}
                    className="absolute -left-8 top-1 opacity-0 group-hover:opacity-60 hover:opacity-100 p-1 text-inherit transition-opacity no-print cursor-pointer"
                    title="Bookmark this paragraph"
                    aria-label="Bookmark this paragraph"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                  </button>

                  {renderHighlightedText(idx, chunk.text)}
                </p>
              </React.Fragment>
            ))}

            {/* THE END Banner */}
            <div id="the-end-banner" className="w-full my-16 text-center select-none">
              <div
                className={`py-4 sm:py-5 px-6 shadow-md ${currentStyles.banner} font-title text-xl sm:text-2xl md:text-3xl font-extrabold tracking-[0.25em] uppercase`}
              >
                {t.theEnd}
              </div>
            </div>

            {/* Return to Top CTA */}
            <div className="text-center pt-8 no-print">
              <button
                onClick={onReturnToTop}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-current text-xs font-title tracking-wider uppercase hover:opacity-80 transition-opacity cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{t.returnToTop}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
