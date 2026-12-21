/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  TraditionTier,
  UserScriptureProfile,
  TraditionCategory
} from '../types/traditions';
import { TRADITION_CATEGORIES } from '../data/traditionsData';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../data/translations';
import {
  User,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Layers,
  Globe,
  Compass,
  X,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Eye,
  Columns,
  RotateCcw
} from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserScriptureProfile;
  onUpdateProfile: (updated: Partial<UserScriptureProfile>) => void;
  onResetToPresetFree: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  onResetToPresetFree
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <User className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h3 className="font-title text-base sm:text-lg font-bold text-[#8A0303]">
                Reader Profile & Tradition Tier
              </h3>
              <p className="font-ui text-xs text-stone-500">
                Always updatable • Preset-free by default • $0 Non-commercial
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Section 1: 4-Tier Selection Hierarchy */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-ui text-xs font-bold uppercase tracking-wider text-stone-700">
                1. Tradition & Inquiry Tier (Select Anytime)
              </span>
              <span className="text-[11px] text-stone-500">
                No forced default • Never coerced
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Tier 1: Atheist */}
              <button
                onClick={() =>
                  onUpdateProfile({
                    tier: 'atheist',
                    selectedTraditionId: 'atheist_comparative',
                    isCustomized: true
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  profile.tier === 'atheist'
                    ? 'border-[#8A0303] bg-[#8A0303]/5 shadow-xs ring-1 ring-[#8A0303]'
                    : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#8A0303]">
                    Tier 1: Atheist & Secular
                  </span>
                  {profile.tier === 'atheist' && (
                    <CheckCircle2 className="w-4 h-4 text-[#8A0303]" />
                  )}
                </div>
                <div className="text-xs font-semibold text-stone-900 mb-0.5">
                  Open Comparative Exploration
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  Unrestricted comparative access to all world sacred texts side-by-side without dogmatic pressure.
                </p>
              </button>

              {/* Tier 2: The Universe Converged Under God */}
              <button
                onClick={() =>
                  onUpdateProfile({
                    tier: 'ucug',
                    selectedTraditionId: 'ucug_convergence',
                    isCustomized: true
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  profile.tier === 'ucug'
                    ? 'border-[#8A0303] bg-[#8A0303]/5 shadow-xs ring-1 ring-[#8A0303]'
                    : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#8A0303]">
                    Tier 2: UCUG Convergence
                  </span>
                  {profile.tier === 'ucug' && (
                    <CheckCircle2 className="w-4 h-4 text-[#8A0303]" />
                  )}
                </div>
                <div className="text-xs font-semibold text-stone-900 mb-0.5">
                  The Universe Converged Under God
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  115-Book Continuous Canon with optional Book 116 capstone testament toggle.
                </p>
              </button>

              {/* Tier 3: Major World Religions */}
              <button
                onClick={() =>
                  onUpdateProfile({
                    tier: 'world_religion',
                    selectedTraditionId: 'catholic',
                    isCustomized: true
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  profile.tier === 'world_religion'
                    ? 'border-[#8A0303] bg-[#8A0303]/5 shadow-xs ring-1 ring-[#8A0303]'
                    : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#8A0303]">
                    Tier 3: World Religions
                  </span>
                  {profile.tier === 'world_religion' && (
                    <CheckCircle2 className="w-4 h-4 text-[#8A0303]" />
                  )}
                </div>
                <div className="text-xs font-semibold text-stone-900 mb-0.5">
                  Major World Religions & Denominations
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  Expandable dropdowns across Christianity, Islam, Judaism, Hinduism, Buddhism, and Sikhism.
                </p>
              </button>

              {/* Tier 4: Standalone Traditions */}
              <button
                onClick={() =>
                  onUpdateProfile({
                    tier: 'standalone',
                    selectedTraditionId: 'indigenous_wisdom',
                    isCustomized: true
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  profile.tier === 'standalone'
                    ? 'border-[#8A0303] bg-[#8A0303]/5 shadow-xs ring-1 ring-[#8A0303]'
                    : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#8A0303]">
                    Tier 4: Standalone Traditions
                  </span>
                  {profile.tier === 'standalone' && (
                    <CheckCircle2 className="w-4 h-4 text-[#8A0303]" />
                  )}
                </div>
                <div className="text-xs font-semibold text-stone-900 mb-0.5">
                  Unique & Ancestral Wisdom
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  Indigenous sacred oralities, Hermetic scrolls, Taoism, and the Bahá'í faith.
                </p>
              </button>
            </div>
          </div>

          {/* Section 2: Specific Denomination / Tradition Selector */}
          {(profile.tier === 'world_religion' || profile.tier === 'standalone') && (
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
              <span className="font-ui text-xs font-bold uppercase tracking-wider text-stone-700 block">
                Select Specific Denomination / Branch / Tradition
              </span>
              <div className="space-y-2">
                {TRADITION_CATEGORIES.filter((cat) =>
                  profile.tier === 'world_religion'
                    ? cat.tier === 'world_religion'
                    : cat.tier === 'standalone'
                ).map((category) => (
                  <div key={category.id} className="space-y-1">
                    <span className="text-[11px] font-bold text-stone-500 uppercase">
                      {category.name}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {category.denominations.map((denom) => (
                        <button
                          key={denom.id}
                          onClick={() =>
                            onUpdateProfile({
                              selectedTraditionId: denom.id,
                              isCustomized: true
                            })
                          }
                          className={`p-2.5 rounded-xl text-left border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                            profile.selectedTraditionId === denom.id
                              ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold shadow-xs'
                              : 'bg-white text-stone-800 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <div className="truncate pr-2">
                            <div>{denom.name}</div>
                            {denom.no_free_publication_available && (
                              <span
                                className={`text-[10px] inline-block mt-0.5 px-1.5 py-0.2 rounded font-mono ${
                                  profile.selectedTraditionId === denom.id
                                    ? 'bg-amber-400 text-stone-900'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                Scholar Mode
                              </span>
                            )}
                          </div>
                          {profile.selectedTraditionId === denom.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Book 116 Toggle (For UCUG Mode) */}
          {profile.tier === 'ucug' && (
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span>Book 116: The Testament of Christ in the Second Coming</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-snug mt-0.5">
                  Toggle OFF for pure 115-book canonical reading; toggle ON for foundational tenets, motifs, and authorial capstone context.
                </p>
              </div>
              <button
                onClick={() =>
                  onUpdateProfile({
                    includeBook116: !profile.includeBook116,
                    isCustomized: true
                  })
                }
                className="cursor-pointer text-[#8A0303] hover:opacity-80 transition-opacity p-1"
                aria-label="Toggle Book 116"
              >
                {profile.includeBook116 ? (
                  <ToggleRight className="w-8 h-8 text-[#8A0303]" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-stone-400" />
                )}
              </button>
            </div>
          )}

          {/* Section 4: Edition Mode (Classic Source vs Modern Companion) */}
          <div className="space-y-2">
            <span className="font-ui text-xs font-bold uppercase tracking-wider text-stone-700 block">
              2. Text Edition Mode
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  onUpdateProfile({
                    editionMode: 'classic',
                    isCustomized: true
                  })
                }
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                  profile.editionMode === 'classic'
                    ? 'border-[#8A0303] bg-[#8A0303]/10 font-bold text-[#8A0303]'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="font-semibold mb-0.5">Classic / Source Text</div>
                <div className="text-[10px] text-stone-500">
                  Unmutated sacred translation without contemporary alteration.
                </div>
              </button>
              <button
                onClick={() =>
                  onUpdateProfile({
                    editionMode: 'modern_companion',
                    isCustomized: true
                  })
                }
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                  profile.editionMode === 'modern_companion'
                    ? 'border-[#8A0303] bg-[#8A0303]/10 font-bold text-[#8A0303]'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="font-semibold mb-0.5">Original Modern-English Companion</div>
                <div className="text-[10px] text-stone-500">
                  Accessible contemporary study notes alongside source text.
                </div>
              </button>
            </div>
          </div>

          {/* Section 5: Reading Pane View */}
          <div className="space-y-2">
            <span className="font-ui text-xs font-bold uppercase tracking-wider text-stone-700 block">
              3. Reading Layout / Pane Arrangement
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() =>
                  onUpdateProfile({
                    paneView: 'full',
                    isCustomized: true
                  })
                }
                className={`p-2.5 rounded-xl border text-center text-xs transition-colors cursor-pointer ${
                  profile.paneView === 'full'
                    ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                Full-Scripture
              </button>
              <button
                onClick={() =>
                  onUpdateProfile({
                    paneView: 'correlation',
                    isCustomized: true
                  })
                }
                className={`p-2.5 rounded-xl border text-center text-xs transition-colors cursor-pointer ${
                  profile.paneView === 'correlation'
                    ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                Sectioned / Correlation
              </button>
              <button
                onClick={() =>
                  onUpdateProfile({
                    paneView: 'split',
                    isCustomized: true
                  })
                }
                className={`p-2.5 rounded-xl border text-center text-xs transition-colors cursor-pointer ${
                  profile.paneView === 'split'
                    ? 'bg-[#8A0303] text-white border-[#8A0303] font-bold'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                Dual-Pane Split
              </button>
            </div>
          </div>

          {/* Section 6: Language Selection (27 Languages) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-ui text-xs font-bold uppercase tracking-wider text-stone-700">
                4. Language (27 Languages with RTL Support)
              </span>
              <span className="text-[10px] text-stone-500 font-mono">
                Active: {profile.language.toUpperCase()}
              </span>
            </div>
            <select
              value={profile.language}
              onChange={(e) =>
                onUpdateProfile({
                  language: e.target.value as SupportedLanguage,
                  isCustomized: true
                })
              }
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName}) {lang.direction === 'rtl' ? '— RTL' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs shrink-0">
          <button
            onClick={onResetToPresetFree}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
            title="Reset to preset-free shared template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Preset-Free</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#8A0303] hover:bg-[#6D0202] text-white font-semibold shadow-xs cursor-pointer transition-colors"
          >
            Apply & Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};
