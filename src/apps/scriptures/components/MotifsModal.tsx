import React, { useState } from 'react';
import { TranslationDictionary } from '../data/translations';
import { CORE_21_MOTIFS, FOUNDATIONAL_TENETS, AUTHOR_HUMILITY_DISCLAIMER } from '../data/motifs';
import {
  Sparkles,
  BookOpen,
  X,
  Search,
  CheckCircle2,
  Lock,
  Compass,
  Smile,
  ShieldAlert
} from 'lucide-react';

interface MotifsModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  isUnlocked: boolean;
  onOpenScholarlyModal: () => void;
  readingPercentage: number;
}

export const MotifsModal: React.FC<MotifsModalProps> = ({
  t,
  isOpen,
  onClose,
  isUnlocked,
  onOpenScholarlyModal,
  readingPercentage
}) => {
  const [activeTab, setActiveTab] = useState<'motifs' | 'tenets' | 'punchline'>('punchline');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredMotifs = CORE_21_MOTIFS.filter(
    (m) =>
      m.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.scriptureRef && m.scriptureRef.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-amber-50 to-white border-b border-amber-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-900">
              <Sparkles className="w-6 h-6 text-amber-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                  Author's Motifs & Definitions
                </h2>
                {isUnlocked ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Unlocked
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[11px] font-semibold flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                )}
              </div>
              <p className="font-ui text-xs text-stone-600">
                21 Scriptural Motifs, 5 Foundational Tenets, and the Author's Punchline & Payoff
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

        {/* Locked State Warning / Pathway */}
        {!isUnlocked && (
          <div className="p-6 sm:p-8 bg-stone-50 text-center flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-200 text-stone-600 flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="font-title text-xl font-bold text-stone-900">
                Earned-Completion Protection Active
              </h3>
              <p className="font-ui text-sm text-stone-600 leading-relaxed">
                To prevent fast-scrolling or spoiling the payoff before you have experienced the story in full context, this section remains locked until you read steadily through the narrative or complete the Scholarly Canon Bridge review.
              </p>
              <div className="p-4 bg-white rounded-2xl border border-stone-200 text-xs text-stone-700 space-y-2 text-left">
                <div className="flex justify-between font-semibold">
                  <span>Reading Progression:</span>
                  <span>{Math.round(readingPercentage)}% reached</span>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#8A0303] transition-all"
                    style={{ width: `${readingPercentage}%` }}
                  />
                </div>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenScholarlyModal();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#8A0303] text-white text-xs font-semibold hover:bg-[#6D0202] shadow-sm cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Open Scholarly Canon Bridge Checklist</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Unlocked Content View */}
        {isUnlocked && (
          <>
            {/* Tabs */}
            <div className="px-4 sm:px-6 py-2.5 bg-stone-100/70 border-b border-stone-200 flex items-center gap-2 text-xs">
              <button
                onClick={() => setActiveTab('punchline')}
                className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'punchline'
                    ? 'bg-[#8A0303] text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                <span>The Punchline & Payoff</span>
              </button>
              <button
                onClick={() => setActiveTab('motifs')}
                className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'motifs'
                    ? 'bg-[#8A0303] text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>21 Scriptural Motifs</span>
              </button>
              <button
                onClick={() => setActiveTab('tenets')}
                className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'tenets'
                    ? 'bg-[#8A0303] text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>5 Foundational Tenets</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* Tab 1: The Punchline */}
              {activeTab === 'punchline' && (
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div className="p-6 sm:p-8 bg-gradient-to-b from-amber-50 to-white rounded-3xl border-2 border-amber-300 shadow-md text-center">
                    <div className="inline-flex p-3 rounded-full bg-amber-100 text-amber-800 mb-3">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="font-title text-xl sm:text-2xl font-bold text-[#8A0303] mb-3">
                      {t.punchlineHeader}
                    </h3>
                    <p className="font-scripture text-lg sm:text-xl leading-relaxed text-stone-800 italic mb-4">
                      "{t.punchlineBanner}"
                    </p>
                    <p className="font-ui text-xs sm:text-sm text-stone-600 leading-relaxed">
                      As noted in the opening Editor's Note: Christ represents man in divine union. The story has completed its full continuous arc. Understanding divine truth was never about rigid dogmatic enslavement—it is about love, active righteousness, and the brotherhood of all life under God.
                    </p>
                  </div>

                  {/* Humility Disclaimer Block */}
                  <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <p className="font-ui text-xs text-stone-700 italic leading-relaxed">
                      <strong>Author's Humility Framing:</strong> "{AUTHOR_HUMILITY_DISCLAIMER}"
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 2: 21 Core Scriptural Motifs */}
              {activeTab === 'motifs' && (
                <div className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative max-w-md">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search 21 motifs..."
                      className="w-full pl-9 pr-3 py-1.5 bg-stone-50 rounded-xl text-xs text-stone-800 border border-stone-200 focus:outline-hidden focus:border-[#8A0303]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredMotifs.map((motif, index) => (
                      <div
                        key={motif.term}
                        className={`p-4 rounded-2xl border shadow-xs transition-shadow ${
                          motif.term.includes('Resurrection')
                            ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-300'
                            : 'bg-white border-stone-200 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-title text-sm sm:text-base font-bold text-[#8A0303]">
                            {motif.term}
                          </h4>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                            #{index + 1}
                          </span>
                        </div>
                        <p className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed mb-3">
                          {motif.definition}
                        </p>
                        {motif.scriptureRef && (
                          <div className="text-[11px] font-scripture italic text-stone-500 pt-2 border-t border-stone-100">
                            Ref: {motif.scriptureRef}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: 5 Foundational Tenets */}
              {activeTab === 'tenets' && (
                <div className="space-y-4 max-w-2xl mx-auto">
                  <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-600 mb-4">
                    Five foundational theological tenets uniting the entire 115-book narrative without dogmatic authoritarianism:
                  </div>

                  {FOUNDATIONAL_TENETS.map((tenet, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-white rounded-2xl border border-[#8A0303]/20 shadow-xs"
                    >
                      <p className="font-scripture text-base sm:text-lg text-stone-900 leading-relaxed font-medium">
                        {tenet}
                      </p>
                    </div>
                  ))}

                  {/* Humility Note */}
                  <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex items-start gap-3 mt-6">
                    <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <p className="font-ui text-xs text-stone-700 italic leading-relaxed">
                      <strong>Author's Humility Framing:</strong> "{AUTHOR_HUMILITY_DISCLAIMER}"
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
