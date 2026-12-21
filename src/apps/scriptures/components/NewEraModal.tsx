import React from 'react';
import { TranslationDictionary } from '../data/translations';
import { CANON_115_BOOKS } from '../data/canonicalMap';
import { Sparkles, BookOpen, X, CheckCircle2, Lock, Layers } from 'lucide-react';

interface NewEraModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  isBook116Enabled: boolean;
  onToggleBook116: () => void;
}

export const NewEraModal: React.FC<NewEraModalProps> = ({
  t,
  isOpen,
  onClose,
  isBook116Enabled,
  onToggleBook116
}) => {
  if (!isOpen) return null;

  const newEraBooks = CANON_115_BOOKS.filter((b) => b.id >= 116 && b.id <= 120);
  const logoSrc = '/Veritas 7 Final Logo.webp';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                Books of the New Era (Extended Canon 116–120)
              </h2>
              <p className="font-ui text-xs text-stone-600">
                Unmerged canonical extensions, prophetic insights, and reserved future slots.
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Notice */}
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-2.5">
            <Layers className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Pure 115-Book Baseline Default:</span> By default, the continuous reader maintains the verified 115-book canon. Book 116 is toggleable for extended study, while books 117–120 remain registered structural slots labeled "Coming Soon".
            </div>
          </div>

          <div className="space-y-4">
            {newEraBooks.map((book) => {
              const is116 = book.id === 116;
              const isComingSoon = book.id >= 117;

              return (
                <div
                  key={book.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    is116
                      ? isBook116Enabled
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-stone-50 border-stone-200'
                      : 'bg-stone-50/60 border-stone-200 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-[#8A0303]/10 text-[#8A0303]">
                          Book {book.id} of 120
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            is116
                              ? isBook116Enabled
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-700'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {is116
                            ? isBook116Enabled
                              ? 'Active in Reader & Drawer'
                              : 'Toggleable OFF'
                            : book.status === 'INACTIVE_STUB'
                            ? 'Inactive Stub • Coming Soon'
                            : 'Coming Soon'}
                        </span>
                      </div>
                      <h3 className="font-title text-base sm:text-lg font-bold text-stone-900">
                        {book.title}
                      </h3>
                    </div>

                    {is116 && (
                      <button
                        onClick={onToggleBook116}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isBook116Enabled
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-[#8A0303] hover:bg-[#6D0202] text-white shadow-xs'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isBook116Enabled ? 'Disable Book 116' : 'Enable Book 116'}</span>
                      </button>
                    )}

                    {isComingSoon && (
                      <div className="flex items-center gap-1 text-xs text-stone-400 font-medium">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Coming Soon</span>
                      </div>
                    )}
                  </div>

                  <p className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed mb-3">
                    {book.summary}
                  </p>

                  <div className="p-4 bg-white rounded-xl border border-stone-200 font-scripture text-xs sm:text-sm text-stone-800 italic mb-3">
                    "{book.modernEnglishExcerpt}"
                  </div>

                  {/* When Book 116 is toggled ON, render full prose, media/images, and moved Punchline & Payoff content */}
                  {is116 && isBook116Enabled && (
                    <div className="mt-4 p-5 bg-gradient-to-b from-amber-50 to-white rounded-2xl border-2 border-amber-300 space-y-4">
                      <div className="flex items-center gap-2 text-amber-900 font-title font-bold text-sm uppercase">
                        <Sparkles className="w-4 h-4 fill-amber-300 text-amber-700" />
                        <span>Book 116 Expanded Text, Media & Punchline Payoff</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-4 flex justify-center">
                          <img
                            src={logoSrc}
                            alt="Veritas Unlocked Logo"
                            className="w-32 h-32 object-cover rounded-2xl border-2 border-amber-300 shadow-md"
                          />
                        </div>
                        <div className="md:col-span-8 space-y-2">
                          <p className="font-scripture text-sm leading-relaxed text-[#8A0303] font-medium">
                            "The Bridegroom arrives with unshakeable peace and radiant truth, sealing the 115 continuous books with the final payoff of eternal fellowship between Creator and creation."
                          </p>
                          <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs text-stone-700 leading-relaxed">
                            <strong>Punchline & Payoff:</strong> The story gives full body context after you form your own conclusions along the way. Enjoy your understanding, your insight, and your peace in Christ and God.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
