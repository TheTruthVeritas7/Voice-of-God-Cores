import React, { useState } from 'react';
import { TranslationDictionary } from '../data/translations';
import { StudyBookmark, StudyNote } from '../types/scripture';
import { Bookmark, FileText, Trash2, Plus, X, ExternalLink } from 'lucide-react';

interface NotesModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  bookmarks: StudyBookmark[];
  notes: StudyNote[];
  onRemoveBookmark: (id: string) => void;
  onAddNote: (title: string, text: string) => void;
  onRemoveNote: (id: string) => void;
  onJumpToChunk: (chunkIndex: number) => void;
}

export const NotesModal: React.FC<NotesModalProps> = ({
  t,
  isOpen,
  onClose,
  bookmarks,
  notes,
  onRemoveBookmark,
  onAddNote,
  onRemoveNote,
  onJumpToChunk
}) => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'notes'>('bookmarks');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  if (!isOpen) return null;

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    onAddNote(newNoteTitle.trim() || 'Scripture Note', newNoteText.trim());
    setNewNoteTitle('');
    setNewNoteText('');
    setIsAddingNote(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                {t.notesAndBookmarks}
              </h2>
              <p className="font-ui text-xs text-stone-500">
                Private study pad stored in your browser. Never modifies scripture text.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="px-4 sm:px-6 py-2 bg-stone-100 border-b border-stone-200 flex items-center justify-between text-xs">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                activeTab === 'bookmarks'
                  ? 'bg-[#8A0303] text-white shadow-xs'
                  : 'bg-white text-stone-700 hover:bg-stone-200'
              }`}
            >
              Saved Bookmarks ({bookmarks.length})
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                activeTab === 'notes'
                  ? 'bg-[#8A0303] text-white shadow-xs'
                  : 'bg-white text-stone-700 hover:bg-stone-200'
              }`}
            >
              Study Notes ({notes.length})
            </button>
          </div>
          {activeTab === 'notes' && !isAddingNote && (
            <button
              onClick={() => setIsAddingNote(true)}
              className="inline-flex items-center gap-1 px-3 py-1 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-full font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addNote}</span>
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'bookmarks' ? (
            bookmarks.length === 0 ? (
              <div className="p-8 text-center text-stone-500 text-xs sm:text-sm">
                <Bookmark className="w-8 h-8 mx-auto text-stone-300 mb-2" />
                <p>{t.noBookmarksYet}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="p-4 bg-stone-50 hover:bg-stone-100/80 rounded-2xl border border-stone-200 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div
                      onClick={() => {
                        onJumpToChunk(bm.chunkIndex);
                        onClose();
                      }}
                      className="flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-title text-xs font-bold text-[#8A0303]">
                          {bm.title}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          Paragraph #{bm.chunkIndex + 1}
                        </span>
                      </div>
                      <p className="font-scripture italic text-xs text-stone-700 truncate">
                        "{bm.preview}"
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onJumpToChunk(bm.chunkIndex);
                          onClose();
                        }}
                        className="px-3 py-1 bg-[#8A0303] text-white text-xs font-semibold rounded-lg hover:bg-[#6D0202] transition-colors cursor-pointer"
                      >
                        Jump
                      </button>
                      <button
                        onClick={() => onRemoveBookmark(bm.id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-4">
              {isAddingNote && (
                <form
                  onSubmit={handleCreateNote}
                  className="p-4 bg-stone-50 rounded-2xl border border-[#8A0303]/20 space-y-3"
                >
                  <input
                    type="text"
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    placeholder="Note Subject / Topic..."
                    className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-hidden focus:border-[#8A0303]"
                  />
                  <textarea
                    rows={3}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Type private reflection, cross-reference, or insight..."
                    className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(false)}
                      className="px-3 py-1 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1 rounded-lg text-xs font-semibold bg-[#8A0303] text-white hover:bg-[#6D0202]"
                    >
                      Save Note
                    </button>
                  </div>
                </form>
              )}

              {notes.length === 0 && !isAddingNote ? (
                <div className="p-8 text-center text-stone-500 text-xs sm:text-sm">
                  <FileText className="w-8 h-8 mx-auto text-stone-300 mb-2" />
                  <p>{t.noNotesYet}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-title text-xs font-bold text-stone-900">
                          {note.title || 'Scripture Note'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-stone-400">
                            {new Date(note.timestamp).toLocaleDateString()}
                          </span>
                          <button
                            onClick={() => onRemoveNote(note.id)}
                            className="p-1 text-stone-400 hover:text-red-600 rounded transition-colors"
                            title="Delete note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="font-ui text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                        {note.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
