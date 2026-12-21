import React, { useState } from 'react';
import { TranslationDictionary } from '../data/translations';
import { CANON_GROUPS, CANON_115_BOOKS, CanonicalBookInfo } from '../data/canonicalMap';
import {
  Compass,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Search,
  Filter,
  X,
  ExternalLink,
  Layers
} from 'lucide-react';

interface ScholarlyModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  isUnlocked: boolean;
  scholarlyBridgeCompleted: boolean;
  onCompleteScholarlyBridge: () => void;
}

export const ScholarlyModal: React.FC<ScholarlyModalProps> = ({
  t,
  isOpen,
  onClose,
  isUnlocked,
  scholarlyBridgeCompleted,
  onCompleteScholarlyBridge
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBook, setSelectedBook] = useState<CanonicalBookInfo | null>(CANON_115_BOOKS[0]);
  const [studiedBooks, setStudiedBooks] = useState<Set<number>>(new Set([1, 40, 54, 66, 89]));

  if (!isOpen) return null;

  const toggleBookStudied = (id: number) => {
    setStudiedBooks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredBooks = CANON_115_BOOKS.filter((b) => {
    const matchesGroup = selectedGroup === 'all' || b.groupId === selectedGroup;
    const matchesQuery =
      !searchQuery.trim() ||
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.significance.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGroup && matchesQuery;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-6xl max-h-[92vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                {t.scholarlyReference}
              </h2>
              <p className="font-ui text-xs text-stone-600">
                How standard (66), Catholic (73), Orthodox (81), and Ethiopian extended canons collate into the unified 115-book narrative.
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



        {/* Canon Groups Overview Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-stone-100/60 border-b border-stone-200 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
          <button
            onClick={() => setSelectedGroup('all')}
            className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedGroup === 'all'
                ? 'bg-[#8A0303] text-white font-bold'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            All 115 Books ({CANON_115_BOOKS.length})
          </button>
          {CANON_GROUPS.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id)}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedGroup === g.id
                  ? 'bg-[#8A0303] text-white font-bold'
                  : 'bg-white text-stone-700 hover:bg-stone-200'
              }`}
            >
              {g.name} ({g.count})
            </button>
          ))}
        </div>

        {/* Main 2-Column Content: Book List & Targeted Unmerged Study Drawer */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-stone-200">
          {/* Left Column: Book List & Filter (5 cols) */}
          <div className="md:col-span-5 flex flex-col h-full overflow-hidden">
            <div className="p-3 border-b border-stone-200">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter 115 books by title, theme, or canon..."
                  className="w-full pl-9 pr-3 py-1.5 bg-stone-50 rounded-xl text-xs text-stone-800 border border-stone-200 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredBooks.map((book) => {
                const isSelected = selectedBook?.id === book.id;
                const isChecked = studiedBooks.has(book.id);

                return (
                  <div
                    key={book.id}
                    onClick={() => setSelectedBook(book)}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-[#8A0303]/10 border border-[#8A0303]/30 shadow-xs'
                        : 'hover:bg-stone-50 border border-transparent'
                    }`}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookStudied(book.id);
                      }}
                      className="mt-0.5 text-stone-400 hover:text-emerald-600 transition-colors cursor-pointer"
                      title={isChecked ? 'Marked studied' : 'Mark as studied'}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          isChecked ? 'text-emerald-600 fill-emerald-100' : 'text-stone-300'
                        }`}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-title text-xs font-bold text-stone-900 truncate">
                          {book.id}. {book.title}
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold shrink-0 ${
                            book.isStandardProtestant
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {book.isStandardProtestant ? 'Standard (66)' : 'Extended'}
                        </span>
                      </div>
                      <p className="font-ui text-[11px] text-stone-500 line-clamp-1">
                        {book.significance}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Book Details & Unmerged Modern English Text (7 cols) */}
          <div className="md:col-span-7 flex flex-col h-full overflow-y-auto p-4 sm:p-6 bg-stone-50/50">
            {selectedBook ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8A0303] font-bold">
                      Book {selectedBook.id} of 115 • {selectedBook.groupName}
                    </span>
                    <h3 className="font-title text-xl sm:text-2xl font-bold text-stone-900">
                      {selectedBook.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        selectedBook.isStandardProtestant
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {selectedBook.significance}
                    </span>
                  </div>
                </div>

                {/* Canonical Collation Overview */}
                <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs">
                  <h4 className="font-title text-xs font-bold uppercase tracking-wider text-stone-700 mb-1 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#8A0303]" />
                    <span>Role in Unified Narrative</span>
                  </h4>
                  <p className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed">
                    {selectedBook.summary}
                  </p>
                </div>

                {/* Canonical Synthesis & Context */}
                <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs">
                  <h4 className="font-title text-xs font-bold uppercase tracking-wider text-stone-800 mb-2 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#8A0303]" />
                    <span>Canonical Synthesis & Historical Context</span>
                  </h4>
                  <p className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed">
                    This text forms an integral part of the 115-book continuous canon, harmonizing historical witness with divine continuity under Christ and God.
                  </p>
                </div>

                <div className="p-3 bg-stone-100 rounded-xl text-[11px] text-stone-600 flex items-center justify-between">
                  <span>
                    Study status:{' '}
                    <strong>
                      {studiedBooks.has(selectedBook.id) ? 'Studied' : 'Pending review'}
                    </strong>
                  </span>
                  <button
                    onClick={() => toggleBookStudied(selectedBook.id)}
                    className="text-[#8A0303] font-semibold hover:underline cursor-pointer"
                  >
                    {studiedBooks.has(selectedBook.id)
                      ? 'Mark as unread'
                      : 'Mark studied in bridge checklist'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-stone-400 text-xs">
                Select a book to inspect canonical contribution and modern English text.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
