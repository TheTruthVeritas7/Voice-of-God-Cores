import React from 'react';
import { TranslationDictionary } from '../data/translations';
import { StudyBookmark, StudyNote } from '../types/scripture';
import {
  Bookmark,
  FileText,
  Trash2,
  X,
  Download,
  Save,
  Tag,
  Sun,
  CloudSun,
  Moon,
  Users,
  Copy,
  Check,
  Sparkles
} from 'lucide-react';
import { DAILY_STUDY_SLOTS } from '../data/traditionsData';
import { SharedPrayerNotesState } from '../hooks/useSharedPrayerNotes';

interface PrayerNotesPanelProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  bookmarks: StudyBookmark[];
  notes: StudyNote[];
  onRemoveBookmark: (id: string) => void;
  onRemoveNote: (id: string) => void;
  onJumpToChunk: (chunkIndex: number) => void;
  sharedState: SharedPrayerNotesState;
  side?: 'left' | 'right';
}

export const PrayerNotesPanel: React.FC<PrayerNotesPanelProps> = ({
  isOpen,
  onClose,
  bookmarks,
  notes,
  onRemoveBookmark,
  onRemoveNote,
  onJumpToChunk,
  sharedState,
  side = 'right'
}) => {
  if (!isOpen) return null;

  const {
    activeTab,
    setActiveTab,
    newNoteTitle,
    setNewNoteTitle,
    newNoteTag,
    setNewNoteTag,
    newNoteText,
    setNewNoteText,
    saveSuccess,
    slotInputs,
    setSlotInput,
    slotSaving,
    copiedSlotId,
    handleSaveNote,
    handleSaveSlotPrayer,
    handleCopyOpeningPrayer,
    handleExportNotes
  } = sharedState;

  const isLeft = side === 'left';
  const borderClass = isLeft ? 'border-r border-stone-200' : 'border-l border-stone-200';

  return (
    <aside
      data-prayer-rail={side}
      aria-label={isLeft ? 'Prayer Notes Left Rail' : 'Prayer Notes Right Rail'}
      className={`bg-white/95 backdrop-blur-md ${borderClass} h-full flex flex-col shadow-lg overflow-hidden no-print z-30`}
    >
      {/* Header — Identical Mirrored Prayer Notes Chrome on Both Rails */}
      <div className="p-3.5 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-title text-sm font-bold text-stone-900 truncate">
              Prayer Notes &amp; Notepad
            </h3>
            <p className="font-ui text-[11px] text-stone-500 truncate">
              Shared journal, 3-slot daily prayers &amp; bookmarks
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer shrink-0"
          aria-label="Close Prayer Notes"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Switcher & Export — Mirrored Across Left & Right Rails */}
      <div className="px-3 py-2 bg-stone-100 border-b border-stone-200 flex items-center justify-between gap-1.5 flex-wrap text-xs">
        <div className="flex items-center gap-1 flex-wrap" role="tablist" aria-label="Prayer Notes Sections">
          <button
            role="tab"
            aria-selected={activeTab === 'notepad'}
            onClick={() => setActiveTab('notepad')}
            className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
              activeTab === 'notepad'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Notepad ({notes.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'prayers'}
            onClick={() => setActiveTab('prayers')}
            className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
              activeTab === 'prayers'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Daily Prayer (3-Slot)
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'bookmarks'}
            onClick={() => setActiveTab('bookmarks')}
            className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
              activeTab === 'bookmarks'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>
        </div>
        {notes.length > 0 && (
          <button
            onClick={handleExportNotes}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-stone-200 text-stone-700 border border-stone-300 rounded-full font-medium cursor-pointer"
            title="Export notes as .txt file"
          >
            <Download className="w-3 h-3 text-[#8A0303]" />
            <span>Export</span>
          </button>
        )}
      </div>

      {/* Body Content — Identical Shared State Across Both Rails */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {saveSuccess && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-[11px] font-medium">
            Prayer note saved to local journal and cloud sync.
          </div>
        )}

        {activeTab === 'notepad' ? (
          <div className="space-y-4">
            {/* Writing Notepad Composer */}
            <form
              onSubmit={handleSaveNote}
              className="p-3 bg-stone-50 rounded-2xl border border-emerald-300 space-y-2.5 shadow-xs"
            >
              <div className="font-title text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                <span>New Prayer Reflection</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Note Subject / Title..."
                  className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-hidden focus:border-emerald-600"
                />
                <div className="relative">
                  <Tag className="w-3 h-3 text-stone-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={newNoteTag}
                    onChange={(e) => setNewNoteTag(e.target.value)}
                    placeholder="Passage Tag (e.g. John 1)"
                    className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
              </div>

              <textarea
                rows={5}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Type your prayer reflection, study insight, or personal examen..."
                className="w-full p-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 leading-relaxed focus:outline-hidden focus:border-emerald-600"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNoteText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>

            {/* Saved Notes List */}
            <div className="space-y-3 pt-2">
              <span className="font-title text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                Saved Journal Entries ({notes.length})
              </span>

              {notes.length === 0 ? (
                <div className="p-6 text-center text-stone-400 text-xs">
                  <FileText className="w-6 h-6 mx-auto text-stone-300 mb-2" />
                  <p>No prayer notes saved yet. Use the notepad above to record your reflections.</p>
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title font-bold text-stone-900 truncate">
                        {note.title}
                      </span>
                      <button
                        onClick={() => onRemoveNote(note.id)}
                        className="text-stone-400 hover:text-red-600 p-0.5 cursor-pointer shrink-0"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-ui text-[11px] text-stone-700 leading-relaxed whitespace-pre-wrap">
                      {note.text}
                    </p>
                    <div className="text-[10px] text-stone-400 font-mono text-right">
                      {new Date(note.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : activeTab === 'prayers' ? (
          <div className="space-y-4">
            <div className="p-3 bg-gradient-to-r from-emerald-50 to-stone-50 rounded-2xl border border-emerald-200 space-y-1">
              <div className="flex items-center gap-2 text-emerald-950 font-title text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>3-Slot Waking-Day Prayer &amp; Study</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                Anchored across your waking hours with automatic cloud sync and offline local fallback.
              </p>
            </div>

            {/* The 3 Waking-Day Slots */}
            {DAILY_STUDY_SLOTS.map((slot) => {
              const isMorning = slot.id === 'morning';
              const isMidday = slot.id === 'midday';
              const Icon = isMorning ? Sun : isMidday ? CloudSun : Moon;
              const slotColor = isMorning
                ? 'text-amber-600 bg-amber-50 border-amber-200'
                : isMidday
                ? 'text-blue-600 bg-blue-50 border-blue-200'
                : 'text-indigo-600 bg-indigo-50 border-indigo-200';

              const currentVal = slotInputs[slot.id] || '';
              const isSaving = slotSaving[slot.id] || false;
              const isCopied = copiedSlotId === slot.id;

              return (
                <div
                  key={slot.id}
                  className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl border ${slotColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-title text-xs font-bold text-stone-900">
                          {slot.name}
                        </h4>
                        <span className="text-[10px] text-stone-500 block">
                          {slot.windowDescription}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Devotional Theme & Anchoring */}
                  <div className="text-[11px] space-y-1 text-stone-700">
                    <div className="font-semibold text-stone-900">Theme: {slot.scriptureTheme}</div>
                    <p className="text-stone-600 leading-relaxed">{slot.devotionalSummary}</p>
                  </div>

                  {/* Opening Prayer Box with Copy */}
                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                        Canonical Opening Prayer:
                      </span>
                      <button
                        onClick={() => handleCopyOpeningPrayer(slot.id, slot.openingPrayer)}
                        className="inline-flex items-center gap-1 text-[10px] text-stone-500 hover:text-emerald-700 cursor-pointer"
                        title="Insert into note"
                      >
                        {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? 'Copied' : 'Insert into note'}</span>
                      </button>
                    </div>
                    <p className="font-scripture italic text-[11px] text-stone-800 leading-relaxed">
                      "{slot.openingPrayer}"
                    </p>
                  </div>

                  {/* User Daily Slot Note & Sync */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600">
                      Your Daily Prayer Note / Journal:
                    </label>
                    <textarea
                      rows={3}
                      value={currentVal}
                      onChange={(e) => setSlotInput(slot.id, e.target.value)}
                      placeholder={`Record your ${slot.slotLabel} reflection or prayer...`}
                      className="w-full p-2 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 leading-relaxed focus:outline-hidden focus:border-emerald-600"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={() =>
                          handleSaveSlotPrayer(
                            slot.id as 'morning' | 'midday' | 'pre_bed',
                            slot.name
                          )
                        }
                        disabled={!currentVal.trim() || isSaving}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Save className="w-3 h-3" />
                        <span>{isSaving ? 'Syncing...' : 'Save & Sync'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Family & Community Fellowship Note (Dinner slot open) */}
            <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-1 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-title font-bold text-amber-900">
                <Users className="w-4 h-4 text-amber-700" />
                <span>Dinner Slot Open: Family &amp; Community Fellowship</span>
              </div>
              <p className="text-[11px] text-stone-700 leading-relaxed">
                The evening dinner slot (18:00 – 19:30) is intentionally kept free of study or prayer obligations, dedicated entirely to family conversation, communion around the table, and hospitality with neighbors.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <span className="font-title text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Bookmarked Paragraphs ({bookmarks.length})
            </span>

            {bookmarks.length === 0 ? (
              <div className="p-6 text-center text-stone-400 text-xs">
                <Bookmark className="w-6 h-6 mx-auto text-stone-300 mb-2" />
                <p>No saved bookmarks yet. Hover any paragraph in the reader to bookmark.</p>
              </div>
            ) : (
              bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="p-3 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title font-bold text-[#8A0303] truncate">
                      {bm.title}
                    </span>
                    <button
                      onClick={() => onRemoveBookmark(bm.id)}
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-scripture italic text-[11px] text-stone-600 truncate">
                    "{bm.preview}"
                  </p>
                  <button
                    onClick={() => onJumpToChunk(bm.chunkIndex)}
                    className="w-full py-1 bg-[#8A0303] text-white rounded-lg font-semibold hover:bg-[#6D0202] transition-colors cursor-pointer"
                  >
                    Jump to Paragraph
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
