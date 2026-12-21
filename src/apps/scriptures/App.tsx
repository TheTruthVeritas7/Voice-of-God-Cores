/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  ScripturePackage,
  StoryChunk,
  SearchMatch,
  PacingState,
  StudyBookmark,
  StudyNote,
  ReaderTheme,
  LineSpacing,
  PageWidth
} from './types/scripture';
import {
  TRANSLATIONS,
  SupportedLanguage,
  SUPPORTED_LANGUAGES,
  TranslationDictionary
} from './data/translations';
import {
  parseAndChunkContinuousStory,
  searchScripture
} from './utils/textProcessing';
import {
  loadPacingState,
  recordReadingProgress,
  completeScholarlyBridge,
  DEFAULT_PACING_STATE
} from './utils/pacing';
import { downloadOfflineHtmlFile } from './utils/offlineBundleGenerator';
import { Toolbar } from './components/Toolbar';
import { ReaderView } from './components/ReaderView';
import { ScholarlyModal } from './components/ScholarlyModal';
import { NewEraModal } from './components/NewEraModal';
import { KidsMode } from './components/KidsMode';
import { AdultModeView } from './components/AdultModeView';
import { useSharedPrayerNotes } from './hooks/useSharedPrayerNotes';
import { GamesModeView } from './components/GamesModeView';
import { PriesthoodSermonsModal } from './components/PriesthoodSermonsModal';
import { PrayerNotesPanel } from './components/PrayerNotesPanel';
import { CloudSyncModal } from './components/CloudSyncModal';
import { ConversationalPanel } from './components/ConversationalPanel';
import { AlertCircle } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import {
  syncReadingStateToCloud,
  syncSettingsToCloud,
  syncBookmarkToCloud,
  deleteBookmarkFromCloud,
  syncNoteToCloud,
  deleteNoteFromCloud,
  loadUserDataFromCloud,
  uploadLocalDataToCloud
} from './services/cloudSync';

const SCRIPTURE_DATA_PATH = '/assets/aistudio/complete_115_scripture_package_cbab8cb1.json';
const SCROLL_STORAGE_KEY = 'scripture_reader_scroll_position_v1';
const BOOKMARKS_STORAGE_KEY = 'scripture_reader_bookmarks_v1';
const NOTES_STORAGE_KEY = 'scripture_reader_notes_v1';
const SETTINGS_STORAGE_KEY = 'scripture_reader_settings_v1';

export default function App() {
  // Scripture data state
  const [scripturePackage, setScripturePackage] = useState<ScripturePackage | null>(null);
  const [chunks, setChunks] = useState<StoryChunk[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Genre-scoped mode controller (inactive genres unmount completely)
  const [appMode, setAppMode] = useState<'epoch' | 'study115' | 'kids' | 'adult' | 'games'>('epoch');

  // Language state
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const t: TranslationDictionary = useMemo(() => {
    return TRANSLATIONS[language] || TRANSLATIONS.en;
  }, [language]);

  useEffect(() => {
    const langConfig = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    const dir = langConfig?.direction || 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language]);

  // Appearance & Reader Settings
  const [theme, setTheme] = useState<ReaderTheme>('blood-red');
  const [isBold, setIsBold] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<number>(20);
  const [lineSpacing, setLineSpacing] = useState<LineSpacing>('normal');
  const [pageWidth, setPageWidth] = useState<PageWidth>('standard');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.theme) setTheme(parsed.theme);
        if (typeof parsed.isBold === 'boolean') setIsBold(parsed.isBold);
        if (parsed.fontSize) setFontSize(parsed.fontSize);
        if (parsed.lineSpacing) setLineSpacing(parsed.lineSpacing);
        if (parsed.pageWidth) setPageWidth(parsed.pageWidth);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ theme, isBold, fontSize, lineSpacing, pageWidth })
      );
    } catch {
      // Ignore
    }
  }, [theme, isBold, fontSize, lineSpacing, pageWidth]);

  const [pacing, setPacing] = useState<PacingState>(DEFAULT_PACING_STATE);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeMatchIndex, setActiveMatchIndex] = useState<number>(0);

  // Modals & Panels state
  const [isScholarlyOpen, setIsScholarlyOpen] = useState<boolean>(false);
  const [isNewEraOpen, setIsNewEraOpen] = useState<boolean>(false);
  const [isBook116Enabled, setIsBook116Enabled] = useState<boolean>(false);
  const [isPrayerNotesOpen, setIsPrayerNotesOpen] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [isCloudSyncOpen, setIsCloudSyncOpen] = useState<boolean>(false);
  const [isPriesthoodOpen, setIsPriesthoodOpen] = useState<boolean>(false);

  // Firebase Auth & Cloud Sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Bookmarks and Notes
  const [bookmarks, setBookmarks] = useState<StudyBookmark[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);

  useEffect(() => {
    try {
      const savedBm = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (savedBm) setBookmarks(JSON.parse(savedBm));

      const savedNotes = localStorage.getItem(NOTES_STORAGE_KEY);
      if (savedNotes) setNotes(JSON.parse(savedNotes));
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        setIsSyncing(true);
        try {
          const cloudData = await loadUserDataFromCloud();
          if (cloudData) {
            if (cloudData.bookmarks && cloudData.bookmarks.length > 0) {
              setBookmarks(cloudData.bookmarks);
              localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(cloudData.bookmarks));
            }
            if (cloudData.notes && cloudData.notes.length > 0) {
              setNotes(cloudData.notes);
              localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(cloudData.notes));
            }
          }
        } catch (e) {
          console.warn('Could not sync user data on auth change:', e);
        } finally {
          setIsSyncing(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAddBookmark = (chunkIndex: number, previewText: string) => {
    const newBm: StudyBookmark = {
      id: `bm-${Date.now()}`,
      chunkIndex,
      title: `Paragraph #${chunkIndex + 1}`,
      preview: previewText,
      timestamp: Date.now()
    };
    const nextList = [newBm, ...bookmarks];
    setBookmarks(nextList);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
    if (currentUser) {
      syncBookmarkToCloud(newBm).catch(console.warn);
    }
  };

  const handleRemoveBookmark = (id: string) => {
    const nextList = bookmarks.filter((b) => b.id !== id);
    setBookmarks(nextList);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
    if (currentUser) {
      deleteBookmarkFromCloud(id).catch(console.warn);
    }
  };

  const handleAddNote = (title: string, text: string) => {
    const newNote: StudyNote = {
      id: `note-${Date.now()}`,
      chunkIndex: pacing.furthestChunkIndex,
      title,
      text,
      timestamp: Date.now()
    };
    const nextList = [newNote, ...notes];
    setNotes(nextList);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
    if (currentUser) {
      syncNoteToCloud(newNote).catch(console.warn);
    }
  };

  const handleRemoveNote = (id: string) => {
    const nextList = notes.filter((n) => n.id !== id);
    setNotes(nextList);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
    if (currentUser) {
      deleteNoteFromCloud(id).catch(console.warn);
    }
  };

  // Single shared Prayer Notes + 3-Slot Daily Prayers store mirrored across left & right rails
  const sharedPrayerNotes = useSharedPrayerNotes(
    isPrayerNotesOpen,
    currentUser,
    notes,
    handleAddNote
  );

  // Fetch JSON data dynamically on mount
  useEffect(() => {
    let isMounted = true;
    const fetchPackage = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(SCRIPTURE_DATA_PATH);
        if (!response.ok) {
          throw new Error(`Failed to load scripture package: ${response.statusText}`);
        }
        const data: ScripturePackage = await response.json();

        if (!isMounted) return;
        setScripturePackage(data);

        const parsedChunks = parseAndChunkContinuousStory(data.continuousStory || '', 120);
        setChunks(parsedChunks);

        const loadedPacing = loadPacingState();
        setPacing({
          ...loadedPacing,
          totalChunks: parsedChunks.length
        });

        setIsLoading(false);

        setTimeout(() => {
          try {
            const savedScroll = localStorage.getItem(SCROLL_STORAGE_KEY);
            if (savedScroll) {
              const y = parseInt(savedScroll, 10);
              if (y > 0) window.scrollTo({ top: y, behavior: 'auto' });
            }
          } catch {
            // Ignore
          }
        }, 150);
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Error fetching scripture data:', err);
        setLoadError(err.message || 'Failed to load master scripture dataset.');
        setIsLoading(false);
      }
    };

    fetchPackage();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let timeoutId: any;
    const handleScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        try {
          localStorage.setItem(SCROLL_STORAGE_KEY, window.scrollY.toString());
          if (currentUser) {
            syncReadingStateToCloud(pacing, window.scrollY).catch(console.warn);
          }
        } catch {
          // Ignore
        }
      }, 1000);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeoutId);
    };
  }, [currentUser, pacing]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && appMode === 'epoch' && chunks.length > 0) {
        const scrollPercent = Math.min(
          1,
          window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight)
        );
        const approxChunkIndex = Math.floor(scrollPercent * (chunks.length - 1));

        setPacing((prev) => {
          return recordReadingProgress(prev, approxChunkIndex, chunks.length, 3);
        });
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [chunks, appMode]);

  const searchMatches: SearchMatch[] = useMemo(() => {
    if (!searchQuery || !searchQuery.trim() || chunks.length === 0) return [];
    return searchScripture(chunks, searchQuery);
  }, [chunks, searchQuery]);

  useEffect(() => {
    setActiveMatchIndex(0);
  }, [searchQuery]);

  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    setActiveMatchIndex((prev) => (prev > 0 ? prev - 1 : searchMatches.length - 1));
  };

  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    setActiveMatchIndex((prev) => (prev < searchMatches.length - 1 ? prev + 1 : 0));
  };

  const handleJumpToChunk = (chunkIndex: number) => {
    const el = document.getElementById(`chunk-${chunkIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleReturnToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadOfflineHtml = () => {
    if (!scripturePackage) return;
    downloadOfflineHtmlFile(scripturePackage, chunks);
  };

  const handleManualUpload = async () => {
    if (!currentUser) return;
    setIsSyncing(true);
    try {
      await uploadLocalDataToCloud(bookmarks, notes, pacing, window.scrollY);
      await syncSettingsToCloud({ theme, isBold, fontSize, lineSpacing, pageWidth });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualDownload = async () => {
    if (!currentUser) return;
    setIsSyncing(true);
    try {
      const cloudData = await loadUserDataFromCloud();
      if (cloudData) {
        if (cloudData.bookmarks && cloudData.bookmarks.length > 0) {
          setBookmarks(cloudData.bookmarks);
          localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(cloudData.bookmarks));
        }
        if (cloudData.notes && cloudData.notes.length > 0) {
          setNotes(cloudData.notes);
          localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(cloudData.notes));
        }
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const readingPercentage = useMemo(() => {
    if (chunks.length === 0) return 0;
    return Math.min(100, (pacing.furthestChunkIndex / Math.max(1, chunks.length - 1)) * 100);
  }, [pacing.furthestChunkIndex, chunks.length]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full border-4 border-[#8A0303]/20 border-t-[#8A0303] animate-spin mb-4" />
        <h2 className="font-title text-xl font-bold text-[#8A0303] mb-2">
          Restoring Sacred Scripture Narrative
        </h2>
        <p className="font-ui text-xs text-stone-500 max-w-sm">
          Loading 115 books and continuous prose reader...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-[#8A0303] mb-3" />
        <h2 className="font-title text-xl font-bold text-[#8A0303] mb-2">
          Unable to Load Scripture Package
        </h2>
        <p className="font-ui text-xs text-stone-600 max-w-md mb-4">{loadError}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 rounded-full bg-[#8A0303] text-white text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const getThemeClass = (th: ReaderTheme) => {
    switch (th) {
      case 'blood-red':
      case 'light':
        return 'bg-white text-stone-950 selection:bg-[#8A0303]/20 selection:text-[#8A0303]';
      case 'sepia':
        return 'bg-[#FBF0D9] text-[#2C2416] selection:bg-[#8A0303]/20 selection:text-[#8A0303]';
      case 'high-contrast':
      case 'contrast-black':
        return 'bg-black text-white selection:bg-yellow-400 selection:text-black';
      case 'dark':
      default:
        return 'bg-[#121212] text-[#F0F6FC] selection:bg-[#8A0303]/30 selection:text-white';
    }
  };

  // 4-State CSS Grid for Margin-Docked Layout:
  // 1. Both OFF -> 0px minmax(0, 1fr) 0px
  // 2. Left wing only (Veritas 7) -> minmax(250px, 22%) minmax(0, 1fr) 0px
  // 3. Both wings (Veritas 7 + Prayer Notes) -> minmax(250px, 22%) minmax(0, 1fr) minmax(250px, 22%)
  // 4. Dual-margin mirrored Prayer Notes when assistant is OFF -> expanded symmetrically across both side margins
  const getGridTemplateColumns = () => {
    if (isAssistantOpen && isPrayerNotesOpen) {
      return 'minmax(250px, 22%) minmax(0, 1fr) minmax(250px, 22%)';
    }
    if (!isAssistantOpen && isPrayerNotesOpen) {
      return 'minmax(290px, 26%) minmax(0, 1fr) minmax(290px, 26%)';
    }
    if (isAssistantOpen && !isPrayerNotesOpen) {
      return 'minmax(250px, 22%) minmax(0, 1fr) 0px';
    }
    return '0px minmax(0, 1fr) 0px';
  };

  const gridStateLabel =
    isAssistantOpen && isPrayerNotesOpen
      ? 'both-wings'
      : !isAssistantOpen && isPrayerNotesOpen
      ? 'dual-prayer-notes'
      : isAssistantOpen && !isPrayerNotesOpen
      ? 'left-wing-only'
      : 'both-off';

  return (
    <div className={`relative min-h-screen ${getThemeClass(theme)} font-ui flex flex-col`}>
      {/* Sticky Top Reader Toolbar (Solid Dark Background) */}
      <Toolbar
        t={t}
        currentLanguage={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onThemeChange={setTheme}
        isBold={isBold}
        onToggleBold={() => setIsBold(!isBold)}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        lineSpacing={lineSpacing}
        onLineSpacingChange={setLineSpacing}
        pageWidth={pageWidth}
        onPageWidthChange={setPageWidth}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        searchCurrentIndex={activeMatchIndex}
        searchTotalCount={searchMatches.length}
        onPrevMatch={handlePrevMatch}
        onNextMatch={handleNextMatch}
        appMode={appMode}
        onAppModeChange={(nextMode) => {
          setAppMode(nextMode);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onToggleAssistant={() => setIsAssistantOpen(!isAssistantOpen)}
        isAssistantOpen={isAssistantOpen}
        onOpenNotesModal={() => setIsPrayerNotesOpen(!isPrayerNotesOpen)}
        onOpenCloudSyncModal={() => setIsCloudSyncOpen(true)}
        onOpenNewEraModal={() => setIsNewEraOpen(true)}
        onReturnToTop={handleReturnToTop}
        readingPercentage={readingPercentage}
        isUnlocked={pacing.isUnlocked}
        isCloudSynced={!!currentUser}
      />

      {/* Main 4-State Margin-Docked Grid with Genre-Scoped Unmounting */}
      <main className="flex-1 w-full">
        <div
          className="w-full transition-all duration-300 grid items-start"
          data-grid-state={gridStateLabel}
          style={{
            gridTemplateColumns: getGridTemplateColumns()
          }}
        >
          {/* Left Margin Wing: Veritas 7 OR Dual-Margin Left Prayer Notes */}
          <div className="overflow-hidden no-print sticky top-[81px] h-[calc(100vh-81px)]">
            {isAssistantOpen ? (
              <ConversationalPanel
                isOpen={isAssistantOpen}
                onClose={() => setIsAssistantOpen(false)}
                direction="ltr"
                onNavigateToFunction={(fn) => {
                  if (fn === 'canon') setIsScholarlyOpen(true);
                  if (fn === 'priesthood') setIsPriesthoodOpen(true);
                }}
              />
            ) : isPrayerNotesOpen ? (
              <PrayerNotesPanel
                t={t}
                isOpen={isPrayerNotesOpen}
                onClose={() => setIsPrayerNotesOpen(false)}
                bookmarks={bookmarks}
                notes={notes}
                onRemoveBookmark={handleRemoveBookmark}
                onRemoveNote={handleRemoveNote}
                onJumpToChunk={handleJumpToChunk}
                sharedState={sharedPrayerNotes}
                side="left"
              />
            ) : null}
          </div>

          {/* Center Column: Strictly Mount ONLY the Active Genre */}
          <div className="min-w-0">
            {(appMode === 'epoch' || appMode === 'study115') && (
              <ReaderView
                t={t}
                chunks={chunks}
                theme={theme}
                isBold={isBold}
                fontSize={fontSize}
                lineSpacing={lineSpacing}
                pageWidth={pageWidth}
                searchQuery={searchQuery}
                searchMatches={searchMatches}
                activeMatchIndex={activeMatchIndex}
                onAddBookmark={handleAddBookmark}
                isUnlocked={pacing.isUnlocked}
                onReturnToTop={handleReturnToTop}
                appMode={appMode}
                isBook116Enabled={isBook116Enabled}
                continuousStory={scripturePackage?.continuousStory || ''}
              />
            )}

            {appMode === 'kids' && (
              <KidsMode t={t} onExitKidsMode={() => setAppMode('epoch')} />
            )}

            {appMode === 'adult' && <AdultModeView />}

            {appMode === 'games' && <GamesModeView />}
          </div>

          {/* Right Margin Wing: Prayer Notes Journal */}
          <div className="overflow-hidden no-print sticky top-[81px] h-[calc(100vh-81px)]">
            {isPrayerNotesOpen && (
              <PrayerNotesPanel
                t={t}
                isOpen={isPrayerNotesOpen}
                onClose={() => setIsPrayerNotesOpen(false)}
                bookmarks={bookmarks}
                notes={notes}
                onRemoveBookmark={handleRemoveBookmark}
                onRemoveNote={handleRemoveNote}
                onJumpToChunk={handleJumpToChunk}
                sharedState={sharedPrayerNotes}
                side="right"
              />
            )}
          </div>
        </div>
      </main>

      {/* Modal 1: Scholarly Reference */}
      <ScholarlyModal
        t={t}
        isOpen={isScholarlyOpen}
        onClose={() => setIsScholarlyOpen(false)}
        isUnlocked={pacing.isUnlocked}
        scholarlyBridgeCompleted={pacing.scholarlyBridgeCompleted}
        onCompleteScholarlyBridge={() => {
          const updated = completeScholarlyBridge(pacing);
          setPacing(updated);
        }}
      />

      {/* Modal 2: Books of the New Era (116-120) */}
      <NewEraModal
        t={t}
        isOpen={isNewEraOpen}
        onClose={() => setIsNewEraOpen(false)}
        isBook116Enabled={isBook116Enabled}
        onToggleBook116={() => {
          const next = !isBook116Enabled;
          setIsBook116Enabled(next);
          if (next) {
            setIsNewEraOpen(false);
            setAppMode('study115');
          }
        }}
      />

      {/* Modal 3: Login & Offline Download Center */}
      <CloudSyncModal
        t={t}
        isOpen={isCloudSyncOpen}
        onClose={() => setIsCloudSyncOpen(false)}
        currentUser={currentUser}
        isSyncing={isSyncing}
        onManualUpload={handleManualUpload}
        onManualDownload={handleManualDownload}
        bookmarkCount={bookmarks.length}
        noteCount={notes.length}
        readingPercentage={readingPercentage}
        onDownloadHtml={handleDownloadOfflineHtml}
      />

      {/* Modal 4: Priesthood Sermons (WWJD Route) */}
      <PriesthoodSermonsModal
        isOpen={isPriesthoodOpen}
        onClose={() => setIsPriesthoodOpen(false)}
      />
    </div>
  );
}
