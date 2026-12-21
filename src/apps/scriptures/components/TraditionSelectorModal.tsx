/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TRADITION_CATEGORIES, BOOK_116_TESTAMENT } from '../data/traditionsData';
import { TraditionItem, TraditionTier, UserScriptureProfile } from '../types/traditions';
import {
  Compass,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Sparkles,
  Layers,
  ShieldCheck,
  X,
  Split,
  Eye,
  Settings
} from 'lucide-react';

interface TraditionSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserScriptureProfile;
  onUpdateProfile: (updated: Partial<UserScriptureProfile>) => void;
  onOpenDiagnostics: () => void;
}

export const TraditionSelectorModal: React.FC<TraditionSelectorModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  onOpenDiagnostics
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    christianity: true,
    islam: false,
    judaism: false,
    hinduism: false,
    buddhism: false,
    sikhism: false,
    standalone: true
  });

  if (!isOpen) return null;

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const handleSelectTradition = (item: TraditionItem) => {
    onUpdateProfile({
      tier: item.tier,
      selectedTraditionId: item.id,
      isCustomized: true
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/30 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-stone-50 via-white to-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                  Scripture Tradition & Profile Selector
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold border border-stone-200">
                  Always Updatable
                </span>
              </div>
              <p className="font-ui text-xs text-stone-500">
                Choose freely from the 4-tier selection hierarchy. You are never required to select UCUG.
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

        {/* Global Controls Bar: Edition Toggle + Pane View Toggle + Diagnostics Button */}
        <div className="bg-stone-100 px-4 py-3 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Edition Toggle */}
          <div className="flex items-center gap-1.5">
            <span className="text-stone-600 font-semibold">Edition:</span>
            <div className="inline-flex rounded-xl bg-white p-0.5 border border-stone-300 shadow-2xs">
              <button
                onClick={() => onUpdateProfile({ editionMode: 'classic', isCustomized: true })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  profile.editionMode === 'classic'
                    ? 'bg-[#8A0303] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Classic / Source
              </button>
              <button
                onClick={() => onUpdateProfile({ editionMode: 'modern_companion', isCustomized: true })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  profile.editionMode === 'modern_companion'
                    ? 'bg-[#8A0303] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Modern Companion
              </button>
            </div>
          </div>

          {/* Pane View Toggle */}
          <div className="flex items-center gap-1.5">
            <span className="text-stone-600 font-semibold">Pane Layout:</span>
            <div className="inline-flex rounded-xl bg-white p-0.5 border border-stone-300 shadow-2xs">
              <button
                onClick={() => onUpdateProfile({ paneView: 'full', isCustomized: true })}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  profile.paneView === 'full'
                    ? 'bg-[#8A0303] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Full Scripture
              </button>
              <button
                onClick={() => onUpdateProfile({ paneView: 'correlation', isCustomized: true })}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  profile.paneView === 'correlation'
                    ? 'bg-[#8A0303] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Correlated Under UCUG ©
              </button>
              <button
                onClick={() => onUpdateProfile({ paneView: 'split', isCustomized: true })}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors hidden sm:inline-flex items-center gap-1 ${
                  profile.paneView === 'split'
                    ? 'bg-[#8A0303] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Split className="w-3 h-3" />
                <span>Split Dual-Pane</span>
              </button>
            </div>
          </div>

          {/* Diagnostics Button */}
          <button
            onClick={onOpenDiagnostics}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 font-semibold cursor-pointer text-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Self-Check PASS</span>
          </button>
        </div>

        {/* 4-Tier Selection Hierarchy List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-white">
          {/* TIER 1: ATHEIST (Top Option — Open Comparative Exploration) */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-stone-50 to-white border-2 border-stone-300 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-stone-800 text-white font-mono text-xs flex items-center justify-center font-bold">
                  1
                </span>
                <h3 className="font-title text-base sm:text-lg font-bold text-stone-900">
                  Atheist & Secular Comparative Exploration (Top Option)
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-800 text-xs font-bold">
                Open Study
              </span>
            </div>
            <p className="font-ui text-xs sm:text-sm text-stone-600 leading-relaxed">
              Open, unredacted comparative access across all sacred literature, moral philosophies, and
              wisdom traditions side-by-side without doctrinal pressure or mandatory convergence.
            </p>
            {TRADITION_CATEGORIES[0].denominations.map((item) => {
              const isSelected = profile.tier === 'atheist' && profile.selectedTraditionId === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectTradition(item)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-stone-900 text-white border-stone-900 shadow-md ring-2 ring-stone-700'
                      : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm flex items-center gap-2">
                      <span>{item.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className={`text-xs ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                      {item.summary}
                    </p>
                  </div>
                  <button
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-stone-900'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {isSelected ? 'Active Mode' : 'Select Atheist'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* TIER 2: THE UNIVERSE CONVERGED UNDER GOD (UCUG) */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#8A0303]/5 via-white to-[#8A0303]/5 border-2 border-[#8A0303]/30 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#8A0303] text-white font-mono text-xs flex items-center justify-center font-bold">
                  2
                </span>
                <h3 className="font-title text-base sm:text-lg font-bold text-[#8A0303]">
                  The Universe Converged Under God (UCUG Overarching Mode)
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#8A0303]/10 text-[#8A0303] text-xs font-bold border border-[#8A0303]/20">
                115-Book Canon
              </span>
            </div>
            <p className="font-ui text-xs sm:text-sm text-stone-600 leading-relaxed">
              Unifies 115 canonical books across Hebrew, Deuterocanonical, Ethiopic, Apostolic, and New
              Testament heritage into one continuous continuous story & 9-epoch read-along.
            </p>

            {/* Book 116 Toggle */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#8A0303]/20 flex items-center justify-between gap-3 shadow-2xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-title text-xs font-bold text-stone-900">
                    Book 116 Capstone Toggle
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                    Second Coming Testament
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  OFF = Pure 115-book text; ON = Includes authorial motifs, 5 tenets, and capstone payoff.
                </p>
              </div>
              <button
                onClick={() =>
                  onUpdateProfile({ includeBook116: !profile.includeBook116, isCustomized: true })
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  profile.includeBook116
                    ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                    : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'
                }`}
              >
                {profile.includeBook116 ? 'Book 116 ON' : 'Book 116 OFF'}
              </button>
            </div>

            {/* UCUG Selection Button */}
            {TRADITION_CATEGORIES[1].denominations.map((item) => {
              const isSelected = profile.tier === 'ucug' && profile.selectedTraditionId === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectTradition(item)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#8A0303] text-white border-[#8A0303] shadow-md ring-2 ring-[#8A0303]/30'
                      : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm flex items-center gap-2">
                      <span>{item.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300" />}
                    </div>
                    <p className={`text-xs ${isSelected ? 'text-stone-200' : 'text-stone-500'}`}>
                      {item.summary}
                    </p>
                  </div>
                  <button
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#8A0303]'
                        : 'bg-[#8A0303]/10 text-[#8A0303] hover:bg-[#8A0303]/20'
                    }`}
                  >
                    {isSelected ? 'Active Mode' : 'Select UCUG'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* TIER 3: MAJOR WORLD RELIGIONS (Expandable Drop-Down Menus of Denominations) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-stone-700 text-white font-mono text-xs flex items-center justify-center font-bold">
                3
              </span>
              <h3 className="font-title text-base sm:text-lg font-bold text-stone-900">
                Major World Religions (Denomination Drop-Down Menus)
              </h3>
            </div>
            <p className="font-ui text-xs text-stone-500">
              Each tradition loads that denomination’s sacred text denotations and its matching
              "Correlated Under UCUG ©" collated sections without altering or violating the chosen faith.
            </p>

            {/* Expandable Religion Categories */}
            <div className="space-y-2.5">
              {TRADITION_CATEGORIES.filter((c) => c.tier === 'world_religion').map((cat) => {
                const isExpanded = !!expandedCategories[cat.id];
                return (
                  <div
                    key={cat.id}
                    className="border border-stone-200 rounded-2xl overflow-hidden bg-white shadow-2xs"
                  >
                    <button
                      onClick={() => toggleCategory(cat.id)}
                      className="w-full p-3.5 bg-stone-50 hover:bg-stone-100/80 flex items-center justify-between text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="font-bold text-sm text-stone-900">{cat.name}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">{cat.description}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        <span className="text-[11px] text-stone-400 font-medium">
                          {cat.denominations.length} branches
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-stone-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-stone-500" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="p-3 bg-white space-y-2 border-t border-stone-100">
                        {cat.denominations.map((denom) => {
                          const isSelected =
                            profile.tier === 'world_religion' && profile.selectedTraditionId === denom.id;
                          return (
                            <div
                              key={denom.id}
                              onClick={() => handleSelectTradition(denom)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                                isSelected
                                  ? 'bg-[#8A0303] text-white border-[#8A0303] shadow-xs'
                                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-800'
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="font-bold text-xs sm:text-sm flex items-center gap-2">
                                  <span>{denom.name}</span>
                                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />}
                                  {denom.no_free_publication_available && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                        isSelected
                                          ? 'bg-amber-300 text-stone-900'
                                          : 'bg-amber-100 text-amber-900'
                                      }`}
                                    >
                                      Scholar Mode
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-[11px] ${
                                    isSelected ? 'text-stone-200' : 'text-stone-500'
                                  }`}
                                >
                                  {denom.summary}
                                </p>
                              </div>
                              <button
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
                                  isSelected
                                    ? 'bg-white text-[#8A0303]'
                                    : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-300'
                                }`}
                              >
                                {isSelected ? 'Selected' : 'Select'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TIER 4: STANDALONE / UNIQUE TRADITIONS (Listed Individually Below Major Religions) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-stone-700 text-white font-mono text-xs flex items-center justify-center font-bold">
                4
              </span>
              <h3 className="font-title text-base sm:text-lg font-bold text-stone-900">
                Standalone & Unique Traditions
              </h3>
            </div>
            <p className="font-ui text-xs text-stone-500">
              Preserved sacred oralities, ancient scrolls, and distinct philosophical streams listed
              individually with matching "Correlated Under UCUG ©" sections.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TRADITION_CATEGORIES.find((c) => c.tier === 'standalone')?.denominations.map((item) => {
                const isSelected =
                  profile.tier === 'standalone' && profile.selectedTraditionId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectTradition(item)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#8A0303] text-white border-[#8A0303] shadow-md ring-2 ring-[#8A0303]/30'
                        : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-800'
                    }`}
                  >
                    <div className="space-y-1 mb-2">
                      <div className="font-bold text-xs sm:text-sm flex items-center justify-between">
                        <span>{item.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300" />}
                      </div>
                      <p className={`text-xs ${isSelected ? 'text-stone-200' : 'text-stone-500'}`}>
                        {item.summary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100/30">
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-stone-200' : 'text-stone-400'
                        }`}
                      >
                        {item.primaryScripture}
                      </span>
                      <button
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          isSelected
                            ? 'bg-white text-[#8A0303]'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {isSelected ? 'Active' : 'Select'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
