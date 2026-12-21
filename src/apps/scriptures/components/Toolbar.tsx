import React, { useState } from 'react';
import {
  ReaderTheme,
  LineSpacing,
  PageWidth
} from '../types/scripture';
import {
  TranslationDictionary,
  SupportedLanguage,
  SUPPORTED_LANGUAGES
} from '../data/translations';
import { VeritasEmblem } from './VeritasEmblem';
import {
  Type,
  Bold,
  Search,
  Sparkles,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
  Cloud,
  MessageSquare
} from 'lucide-react';

interface ToolbarProps {
  t: TranslationDictionary;
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  theme: ReaderTheme;
  onThemeChange: (theme: ReaderTheme) => void;
  isBold: boolean;
  onToggleBold: () => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  lineSpacing: LineSpacing;
  onLineSpacingChange: (spacing: LineSpacing) => void;
  pageWidth: PageWidth;
  onPageWidthChange: (width: PageWidth) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchCurrentIndex: number;
  searchTotalCount: number;
  onPrevMatch: () => void;
  onNextMatch: () => void;
  appMode: 'epoch' | 'study115' | 'kids' | 'adult' | 'games';
  onAppModeChange: (mode: 'epoch' | 'study115' | 'kids' | 'adult' | 'games') => void;
  onToggleAssistant: () => void;
  isAssistantOpen: boolean;
  onOpenNotesModal: () => void;
  onOpenCloudSyncModal: () => void;
  onOpenNewEraModal: () => void;
  onReturnToTop: () => void;
  readingPercentage: number;
  isUnlocked: boolean;
  isCloudSynced?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  t,
  currentLanguage,
  onLanguageChange,
  theme,
  onThemeChange,
  isBold,
  onToggleBold,
  fontSize,
  onFontSizeChange,
  lineSpacing,
  onLineSpacingChange,
  pageWidth,
  onPageWidthChange,
  searchQuery,
  onSearchQueryChange,
  searchCurrentIndex,
  searchTotalCount,
  onPrevMatch,
  onNextMatch,
  appMode,
  onAppModeChange,
  onToggleAssistant,
  isAssistantOpen,
  onOpenNotesModal,
  onOpenCloudSyncModal,
  onOpenNewEraModal,
  onReturnToTop,
  readingPercentage,
  isUnlocked,
  isCloudSynced
}) => {
  const [showSearchBox, setShowSearchBox] = useState(false);
  const [showAppearanceMenu, setShowAppearanceMenu] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 w-full bg-[#0D1117] text-[#F0F6FC] border-b border-[#D4AF37]/25 shadow-md no-print"
      role="banner"
    >
      <div className="w-full px-3 sm:px-5 py-2 flex items-center justify-between gap-3 flex-wrap xl:flex-nowrap bg-[#0D1117]">
        {/* Left: Veritas 7 Final Logo & Full Title with Scroll-to-Top */}
        <div className="flex items-center min-w-0 xl:shrink-0 overflow-hidden pr-1">
          <button
            onClick={onReturnToTop}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden min-w-0"
            title={t.returnToTop}
            aria-label="Scroll to top — The Scriptures According to Christ and God"
          >
            <VeritasEmblem size="lg" className="shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="font-title text-[10px] font-bold tracking-[0.18em] uppercase text-[#D4AF37] group-hover:text-amber-300 transition-colors block whitespace-nowrap">
                Restored Sacred Writings
              </span>
              <span className="font-title text-[13px] sm:text-[14px] 2xl:text-base font-bold text-white tracking-normal block whitespace-nowrap">
                The Scriptures According to Christ and God
              </span>
            </div>
          </button>
        </div>

        {/* Right: Single-Row Genre Switcher & Utility Controls with Solid Dark Clearance */}
        <nav
          className="flex items-center gap-1.5 flex-wrap justify-end shrink-0 bg-[#0D1117] relative z-20"
          aria-label="Scripture Reader Controls"
        >
          {/* 1. Genre-Scoped Mode Switcher */}
          <div
            className="flex items-center bg-[#161B22] p-0.5 rounded-full border border-[#30363D] text-[11px] font-semibold"
            role="tablist"
            aria-label="Reading and Study Modes"
          >
            <button
              role="tab"
              aria-selected={appMode === 'epoch'}
              onClick={() => onAppModeChange('epoch')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                appMode === 'epoch'
                  ? 'bg-[#8A0303] text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Epoch
            </button>
            <button
              role="tab"
              aria-selected={appMode === 'study115'}
              onClick={() => onAppModeChange('study115')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                appMode === 'study115'
                  ? 'bg-[#8A0303] text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              115-Book
            </button>
            <button
              role="tab"
              aria-selected={appMode === 'kids'}
              onClick={() => onAppModeChange('kids')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                appMode === 'kids'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Kids
            </button>
            <button
              role="tab"
              aria-selected={appMode === 'adult'}
              onClick={() => onAppModeChange('adult')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                appMode === 'adult'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Adult
            </button>
            <button
              role="tab"
              aria-selected={appMode === 'games'}
              onClick={() => onAppModeChange('games')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                appMode === 'games'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Games
            </button>
          </div>

          {/* 2. Books of the New Era */}
          <button
            onClick={onOpenNewEraModal}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full text-[11px] font-semibold bg-[#8A0303]/30 hover:bg-[#8A0303]/50 text-amber-200 border border-[#D4AF37]/40 transition-colors cursor-pointer"
            title="Books of the New Era (116–120)"
            aria-label="Books of the New Era"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="hidden 2xl:inline">New Era</span>
          </button>

          {/* 3. Veritas 7 Assistant Toggle */}
          <button
            onClick={onToggleAssistant}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              isAssistantOpen
                ? 'bg-blue-600 text-white border border-blue-400 shadow-xs'
                : 'bg-[#161B22] hover:bg-[#21262D] text-stone-200 border border-[#30363D]'
            }`}
            title="Toggle Veritas 7 Assistant"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Veritas 7</span>
          </button>

          {/* 4. Prayer Notes */}
          <button
            onClick={onOpenNotesModal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-700/60 transition-all cursor-pointer whitespace-nowrap"
            title="Prayer Notes Writing Notepad & Bookmarks"
            aria-label="Prayer Notes"
          >
            <Bookmark className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Prayer Notes</span>
          </button>

          {/* 5. Login & Download */}
          <button
            onClick={onOpenCloudSyncModal}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer relative whitespace-nowrap ${
              isCloudSynced
                ? 'bg-[#8A0303]/40 text-amber-100 border border-[#D4AF37]/50'
                : 'bg-[#161B22] hover:bg-[#21262D] text-stone-200 border border-[#30363D]'
            }`}
            title="Login & Offline Download Center"
            aria-label="Login & Download"
          >
            <Cloud className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="hidden md:inline">Login & Download</span>
            {isCloudSynced && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0D1117]" />
            )}
          </button>

          {/* 6. Display & Settings */}
          <div className="relative">
            <button
              onClick={() => setShowAppearanceMenu(!showAppearanceMenu)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                showAppearanceMenu
                  ? 'bg-[#8A0303] text-white border border-[#D4AF37]/50'
                  : 'bg-[#161B22] hover:bg-[#21262D] text-stone-200 border border-[#30363D]'
              }`}
              title="Reading Display & Settings"
              aria-label="Display Settings"
            >
              <Type className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">Display</span>
            </button>

            {showAppearanceMenu && (
              <div
                className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-stone-200 p-4 z-50 animate-in fade-in slide-in-from-top-2 max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-100">
                  <span className="font-title text-xs font-bold uppercase tracking-wider text-stone-700">
                    Display & Reading Settings
                  </span>
                  <button
                    onClick={() => setShowAppearanceMenu(false)}
                    className="text-stone-400 hover:text-stone-600 p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Language Switcher */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                    Language
                  </label>
                  <select
                    value={currentLanguage}
                    onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs text-stone-800 bg-stone-50 font-medium focus:outline-hidden focus:border-[#8A0303]"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName} ({lang.code.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color Presets */}
                <div className="mb-4 pt-3 border-t border-stone-100">
                  <label className="block text-xs font-semibold text-stone-600 mb-2">
                    Color Presets
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => onThemeChange('blood-red')}
                      className={`p-2 rounded-lg border text-left font-medium flex items-center gap-2 cursor-pointer ${
                        theme === 'blood-red'
                          ? 'border-[#8A0303] bg-[#8A0303]/5 text-[#8A0303] font-bold'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#8A0303] border border-white shrink-0" />
                      <span>{t.themeBloodRed}</span>
                    </button>
                    <button
                      onClick={() => onThemeChange('sepia')}
                      className={`p-2 rounded-lg border text-left font-medium flex items-center gap-2 cursor-pointer ${
                        theme === 'sepia'
                          ? 'border-amber-700 bg-amber-50 text-amber-900 font-bold'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#FBF0D9] border border-amber-400 shrink-0" />
                      <span>{t.themeSepia}</span>
                    </button>
                    <button
                      onClick={() => onThemeChange('contrast-black')}
                      className={`p-2 rounded-lg border text-left font-medium flex items-center gap-2 cursor-pointer ${
                        theme === 'contrast-black'
                          ? 'border-stone-900 bg-stone-100 text-stone-950 font-bold'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#111111] shrink-0" />
                      <span>{t.themeContrastBlack}</span>
                    </button>
                    <button
                      onClick={() => onThemeChange('dark')}
                      className={`p-2 rounded-lg border text-left font-medium flex items-center gap-2 cursor-pointer ${
                        theme === 'dark'
                          ? 'border-purple-600 bg-stone-900 text-[#FF7B7B] font-bold'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#121212] border border-stone-600 shrink-0" />
                      <span>{t.themeDark}</span>
                    </button>
                  </div>
                </div>

                {/* Font Size & Weight */}
                <div className="mb-4 pt-3 border-t border-stone-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-stone-600">Font Size & Weight</span>
                    <button
                      onClick={onToggleBold}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                        isBold
                          ? 'bg-[#8A0303] text-white border-[#8A0303]'
                          : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                      }`}
                      title={t.boldToggle}
                    >
                      <Bold className="w-3 h-3" />
                      <span>Bold (B)</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 bg-stone-50 p-2 rounded-lg">
                    <button
                      onClick={() => onFontSizeChange(Math.max(14, fontSize - 2))}
                      className="px-3 py-1 bg-white hover:bg-stone-100 text-stone-700 rounded border border-stone-200 text-xs font-bold cursor-pointer"
                    >
                      A-
                    </button>
                    <span className="text-xs font-mono font-bold text-stone-600">
                      {fontSize}px
                    </span>
                    <button
                      onClick={() => onFontSizeChange(Math.min(32, fontSize + 2))}
                      className="px-3 py-1 bg-white hover:bg-stone-100 text-stone-700 rounded border border-stone-200 text-xs font-bold cursor-pointer"
                    >
                      A+
                    </button>
                  </div>
                </div>

                {/* Line Spacing */}
                <div className="mb-4 pt-3 border-t border-stone-100">
                  <span className="block text-xs font-semibold text-stone-600 mb-2">Line Spacing</span>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {(['tight', 'normal', 'relaxed'] as LineSpacing[]).map((spacing) => (
                      <button
                        key={spacing}
                        onClick={() => onLineSpacingChange(spacing)}
                        className={`py-1.5 px-2 rounded-md border text-center capitalize cursor-pointer ${
                          lineSpacing === spacing
                            ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold'
                            : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        {spacing}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Page Width */}
                <div className="pt-3 border-t border-stone-100">
                  <span className="block text-xs font-semibold text-stone-600 mb-2">Page Width</span>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {(['standard', 'wide', 'full'] as PageWidth[]).map((w) => (
                      <button
                        key={w}
                        onClick={() => onPageWidthChange(w)}
                        className={`py-1.5 px-2 rounded-md border text-center capitalize cursor-pointer ${
                          pageWidth === w
                            ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold'
                            : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 7. Collapsed Search Bar */}
          <div>
            {showSearchBox ? (
              <div className="relative flex items-center w-44 sm:w-56 bg-[#161B22] rounded-full border border-[#D4AF37]/40 px-3 py-1 shadow-inner">
                <Search className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mr-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  onBlur={() => {
                    if (!searchQuery) setShowSearchBox(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setShowSearchBox(false);
                      onSearchQueryChange('');
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-transparent text-xs text-white placeholder-stone-400 focus:outline-hidden"
                  autoFocus
                />
                {searchTotalCount > 0 && (
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[#D4AF37] shrink-0 ml-1">
                    <span>
                      {searchCurrentIndex + 1}/{searchTotalCount}
                    </span>
                    <button onClick={onPrevMatch} className="p-0.5 hover:bg-stone-700 rounded cursor-pointer" aria-label="Previous match">
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <button onClick={onNextMatch} className="p-0.5 hover:bg-stone-700 rounded cursor-pointer" aria-label="Next match">
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <button
                  onClick={() => {
                    setShowSearchBox(false);
                    onSearchQueryChange('');
                  }}
                  className="p-0.5 text-stone-400 hover:text-white ml-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearchBox(true)}
                className="p-2 rounded-full bg-[#161B22] hover:bg-[#21262D] text-stone-200 flex items-center justify-center border border-[#30363D] transition-colors cursor-pointer"
                title="Search Scripture"
                aria-label="Search"
              >
                <Search className="w-4 h-4 text-[#D4AF37]" />
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};
