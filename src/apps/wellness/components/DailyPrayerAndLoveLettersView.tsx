import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Disc3,
  Moon,
  Music,
  Play,
  Share2,
  Sparkles,
  Sun,
  Sunset,
  Users,
} from 'lucide-react';
import {
  DailyPrayerEntry,
  DEFAULT_PRAYERS,
  generateProcess3LoveLetters,
  LoveLettersWholeDaySet,
  PrayerSlotType,
  scriptureToTrackDuration,
} from '../utils/dailyPrayersAndLoveLetters';

interface DailyPrayerAndLoveLettersViewProps {
  prayers: Record<PrayerSlotType, DailyPrayerEntry>;
  onSavePrayer: (prayer: DailyPrayerEntry) => void;
  recipientName: string;
}

const BOOKMARKS_KEY = 'live_with_god_prayer_bookmarks';
const NOTES_KEY = 'live_with_god_prayer_private_notes';

export const DailyPrayerAndLoveLettersView: React.FC<DailyPrayerAndLoveLettersViewProps> = ({
  prayers,
  onSavePrayer,
  recipientName,
}) => {
  const [activeSlot, setActiveSlot] = useState<PrayerSlotType>('morning');
  const [recipient, setRecipient] = useState(recipientName || 'Beloved Steward');
  const [activePlayingRole, setActivePlayingRole] = useState<string | null>(null);
  const [readingMode, setReadingMode] = useState<'standard' | 'quiet'>('quiet');
  const [sharedCopied, setSharedCopied] = useState(false);

  useEffect(() => {
    setRecipient(recipientName || 'Beloved Steward');
  }, [recipientName]);

  // Bookmarks & personal prayer notes persisted locally
  const [bookmarks, setBookmarks] = useState<Record<PrayerSlotType, boolean>>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { morning: false, midday: false, prebed: false };
  });

  const [privateNotes, setPrivateNotes] = useState<Record<PrayerSlotType, string>>(() => {
    try {
      const saved = localStorage.getItem(NOTES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { morning: '', midday: '', prebed: '' };
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(privateNotes));
    } catch {
      // ignore
    }
  }, [privateNotes]);

  const currentPrayer = prayers[activeSlot] || DEFAULT_PRAYERS[activeSlot];

  const [title, setTitle] = useState(currentPrayer.title);
  const [scriptureRef, setScriptureRef] = useState(currentPrayer.scriptureReference);
  const [scriptureText, setScriptureText] = useState(currentPrayer.scriptureText);
  const [prayerContent, setPrayerContent] = useState(currentPrayer.prayerContent);
  const [gratitudeNotes, setGratitudeNotes] = useState(currentPrayer.gratitudeNotes);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const p = prayers[activeSlot] || DEFAULT_PRAYERS[activeSlot];
    setTitle(p.title);
    setScriptureRef(p.scriptureReference);
    setScriptureText(p.scriptureText);
    setPrayerContent(p.prayerContent);
    setGratitudeNotes(p.gratitudeNotes);
  }, [activeSlot, prayers]);

  const handleSelectSlot = (slot: PrayerSlotType) => {
    setActiveSlot(slot);
    setSavedSuccess(false);
  };

  const handleToggleBookmark = (slot: PrayerSlotType) => {
    setBookmarks((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleSave = () => {
    const updated: DailyPrayerEntry = {
      id: currentPrayer.id,
      slot: activeSlot,
      title,
      scriptureReference: scriptureRef,
      scriptureText,
      prayerContent,
      gratitudeNotes,
      updatedAt: new Date().toISOString(),
    };
    onSavePrayer(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const loveLettersSet: LoveLettersWholeDaySet = generateProcess3LoveLetters(prayers, recipient);

  const handleShareWholeDaySet = async () => {
    const lines = [
      `Love Letters with God — Whole-Day Set for ${recipient}`,
      '',
      ...loveLettersSet.tracks.map(
        (t) => `${t.role}: ${t.title} (${t.trackDurationMmSs}) — ${t.scriptureReference}`
      ),
      '',
      loveLettersSet.stewardshipReflection,
    ];
    const shareText = lines.join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2500);
    } catch {
      setSharedCopied(false);
    }
  };

  const slotIcons: Record<PrayerSlotType, React.ReactNode> = {
    morning: <Sun className="w-4 h-4 text-amber-400" />,
    midday: <Sunset className="w-4 h-4 text-sky-400" />,
    prebed: <Moon className="w-4 h-4 text-indigo-400" />,
  };

  const slotLabels: Record<PrayerSlotType, string> = {
    morning: 'Morning Prayer',
    midday: 'Midday Prayer',
    prebed: 'Pre-Bed Prayer',
  };

  const bookmarkedCount = Object.values(bookmarks).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white">Daily Prayer &amp; Love Letters</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  3-Slot Rhythm
                </span>
                {bookmarkedCount > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800/50">
                    {bookmarkedCount} Bookmarked
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Morning • Midday • Pre-Bed (Dinner kept open for fellowship) • Quiet Reading &amp; 3-Song Sharing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setReadingMode('quiet')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  readingMode === 'quiet' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Quiet Column
              </button>
              <button
                onClick={() => setReadingMode('standard')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  readingMode === 'standard' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Split View
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 text-xs font-semibold">
              <Users className="w-3.5 h-3.5" /> Dinner Open
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Quiet Reading Column OR Split View */}
      <div className={readingMode === 'quiet' ? 'max-w-3xl mx-auto space-y-6' : 'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
        {/* 3-Slot Daily Prayer Rhythm Section */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-400" />
              Daily Prayer Rhythm
            </h3>
            <button
              onClick={() => handleToggleBookmark(activeSlot)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                bookmarks[activeSlot]
                  ? 'bg-amber-950/60 text-amber-300 border-amber-700/60'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              aria-label="Toggle bookmark for active prayer"
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarks[activeSlot] ? 'fill-amber-400' : ''}`} />
              <span>{bookmarks[activeSlot] ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>

          {/* Slot Tabs */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800">
            {(['morning', 'midday', 'prebed'] as const).map((s) => (
              <button
                key={s}
                onClick={() => handleSelectSlot(s)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeSlot === s
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {slotIcons[s]}
                <span>{slotLabels[s].replace(' Prayer', '')}</span>
                {bookmarks[s] && <Bookmark className="w-3 h-3 text-amber-400 fill-amber-400" />}
              </button>
            ))}
          </div>

          {/* Dinner Fellowship Callout */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300 flex items-center gap-2.5">
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-[11px] text-slate-300">
              <strong className="text-emerald-300">Dinner Open For Fellowship:</strong> Evening prayer is held for quiet Pre-Bed contemplation so dinner remains open for hospitality and shared meals.
            </p>
          </div>

          {/* Quiet Scripture Reading Card */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                <BookOpen className="w-3.5 h-3.5" /> {scriptureRef || 'Scripture Reference'}
              </span>
              <span className="font-mono text-sky-400">
                Track Match: {scriptureToTrackDuration(scriptureRef)}
              </span>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed italic">
              &ldquo;{scriptureText}&rdquo;
            </p>
          </div>

          {/* Prayer Form */}
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Prayer Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Ending Chapter:Verse Reference</label>
                <input
                  type="text"
                  placeholder="e.g. Psalm 143:8 or John 3:16"
                  value={scriptureRef}
                  onChange={(e) => setScriptureRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-amber-300 focus:outline-none"
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400">
                  <span>Duration Match: </span>
                  <strong className="font-mono text-sky-400">{scriptureToTrackDuration(scriptureRef)} MM:SS</strong>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Scripture Excerpt</label>
              <textarea
                rows={2}
                value={scriptureText}
                onChange={(e) => setScriptureText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 italic focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Prayer Petition &amp; Consecration</label>
              <textarea
                rows={3}
                value={prayerContent}
                onChange={(e) => setPrayerContent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Private Prayer Notes (Local Only)</label>
              <textarea
                rows={2}
                value={privateNotes[activeSlot] || ''}
                onChange={(e) =>
                  setPrivateNotes((prev) => ({ ...prev, [activeSlot]: e.target.value }))
                }
                placeholder="Write a quiet reflection or personal prayer note..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Daily Gratitude Notes</label>
              <input
                type="text"
                value={gratitudeNotes}
                onChange={(e) => setGratitudeNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <button
              onClick={handleSave}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-sky-950/40"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" /> Saved &amp; Synced to Cloud
                </>
              ) : (
                'Save Prayer to Daily Rhythm'
              )}
            </button>
          </div>
        </div>

        {/* Process 3: Love Letters with God Section */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Disc3 className="w-4 h-4 text-purple-400" />
                Process 3: Love Letters with God
              </h3>
              <p className="text-xs text-slate-400">
                3-song whole-day set (Anchor, Bridge, Seal) • No timestamp labels
              </p>
            </div>
            <button
              onClick={handleShareWholeDaySet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white transition cursor-pointer shrink-0"
            >
              {sharedCopied ? (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copied Set
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" /> Share 3-Song Set
                </>
              )}
            </button>
          </div>

          {/* Recipient Profile Configuration */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <span className="text-xs text-slate-400 whitespace-nowrap">Recipient:</span>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. Beloved Steward, Family, Friend..."
              className="flex-1 bg-transparent text-xs font-semibold text-white focus:outline-none"
            />
          </div>

          {/* 3-Song Whole-Day Set: Anchor, Bridge, Seal */}
          <div className="space-y-3">
            {loveLettersSet.tracks.map((track) => {
              const isPlaying = activePlayingRole === track.role;
              return (
                <div
                  key={track.role}
                  className={`p-4 rounded-xl border transition ${
                    isPlaying
                      ? 'bg-purple-950/40 border-purple-500/50 shadow-lg'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800/60 uppercase tracking-wider">
                          {track.role}
                        </span>
                        <span className="font-mono text-xs font-bold text-sky-400">
                          {track.trackDurationMmSs}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">{track.title}</h4>
                    </div>

                    <button
                      onClick={() => setActivePlayingRole(isPlaying ? null : track.role)}
                      className={`p-2 rounded-xl transition cursor-pointer ${
                        isPlaying
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                      title={isPlaying ? 'Pause meditation' : 'Listen to scripture contemplation'}
                      aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.role} track`}
                    >
                      {isPlaying ? <Music className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    </button>
                  </div>

                  <p className="text-xs text-amber-200/90 italic mt-2 border-l-2 border-amber-500/60 pl-2.5">
                    &quot;{track.scriptureExcerpt}&quot; — <span className="font-semibold">{track.scriptureReference}</span>
                  </p>

                  <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
                    {track.thematicDevotion}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 pt-2 border-t border-slate-800/80">
                    <span>Musical Style: {track.musicalStyle}</span>
                    <span className="font-mono text-purple-400">Chapter:Verse &rarr; {track.trackDurationMmSs}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
            <p className="text-[11px] text-slate-300 italic">
              {loveLettersSet.stewardshipReflection}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
