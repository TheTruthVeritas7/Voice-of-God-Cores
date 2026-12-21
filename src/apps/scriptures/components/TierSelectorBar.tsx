/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  TraditionTier,
  UserScriptureProfile,
  TraditionItem
} from '../types/traditions';
import { TRADITION_CATEGORIES } from '../data/traditionsData';
import {
  Compass,
  Layers,
  Sparkles,
  BookOpen,
  ChevronDown,
  Check,
  Columns,
  HeartHandshake,
  ToggleLeft,
  ToggleRight,
  ShieldAlert
} from 'lucide-react';

interface TierSelectorBarProps {
  profile: UserScriptureProfile;
  currentTradition: TraditionItem;
  onUpdateProfile: (updated: Partial<UserScriptureProfile>) => void;
  onOpenProfileModal: () => void;
  onOpenPriesthoodSermons: () => void;
}

export const TierSelectorBar: React.FC<TierSelectorBarProps> = ({
  profile,
  currentTradition,
  onUpdateProfile,
  onOpenProfileModal,
  onOpenPriesthoodSermons
}) => {
  const [showDenomDropdown, setShowDenomDropdown] = useState(false);

  // Grouped denominations for current active tier
  const activeCategories = TRADITION_CATEGORIES.filter((cat) => {
    if (profile.tier === 'world_religion') return cat.tier === 'world_religion';
    if (profile.tier === 'standalone') return cat.tier === 'standalone';
    return cat.tier === profile.tier;
  });

  return (
    <div className="w-full bg-stone-100/90 border-b border-stone-200 backdrop-blur-xs py-2 px-3 sm:px-6 transition-colors no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 flex-wrap">
        {/* Left: 4-Tier Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar">
          {/* Tier 1: Atheist */}
          <button
            onClick={() =>
              onUpdateProfile({
                tier: 'atheist',
                selectedTraditionId: 'atheist_comparative',
                isCustomized: true
              })
            }
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              profile.tier === 'atheist'
                ? 'bg-[#8A0303] text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-300'
            }`}
            title="Open comparative exploration without dogmatic pressure"
          >
            <span>1. Atheist / Open Study</span>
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
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              profile.tier === 'ucug'
                ? 'bg-[#8A0303] text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-300'
            }`}
            title="The Universe Converged Under God (115-Book Canon)"
          >
            <Sparkles className="w-3 h-3" />
            <span>2. UCUG Convergence</span>
          </button>

          {/* Tier 3: Major World Religions */}
          <button
            onClick={() => {
              if (profile.tier !== 'world_religion') {
                onUpdateProfile({
                  tier: 'world_religion',
                  selectedTraditionId: 'catholic',
                  isCustomized: true
                });
              }
              setShowDenomDropdown(!showDenomDropdown);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              profile.tier === 'world_religion'
                ? 'bg-[#8A0303] text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-300'
            }`}
            title="Select major world religions and denominations"
          >
            <BookOpen className="w-3 h-3" />
            <span>3. World Religions</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {/* Tier 4: Standalone Traditions */}
          <button
            onClick={() => {
              if (profile.tier !== 'standalone') {
                onUpdateProfile({
                  tier: 'standalone',
                  selectedTraditionId: 'indigenous_wisdom',
                  isCustomized: true
                });
              }
              setShowDenomDropdown(!showDenomDropdown);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              profile.tier === 'standalone'
                ? 'bg-[#8A0303] text-white shadow-xs'
                : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-300'
            }`}
            title="Select unique and standalone spiritual traditions"
          >
            <Compass className="w-3 h-3" />
            <span>4. Standalone Traditions</span>
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>

        {/* Center/Right: Quick Controls (Book 116 Toggle, Layout, WWJD Button) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Active Denomination Indicator & Dropdown */}
          {(profile.tier === 'world_religion' || profile.tier === 'standalone') && (
            <div className="relative">
              <button
                onClick={() => setShowDenomDropdown(!showDenomDropdown)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-xs font-semibold text-stone-800 hover:bg-stone-50 cursor-pointer max-w-[180px] sm:max-w-[240px] truncate"
              >
                <span className="truncate">{currentTradition.name}</span>
                {currentTradition.no_free_publication_available && (
                  <span className="px-1 py-0.2 bg-amber-100 text-amber-900 text-[10px] rounded font-mono font-bold shrink-0">
                    Scholar
                  </span>
                )}
                <ChevronDown className="w-3 h-3 shrink-0 text-stone-400" />
              </button>

              {showDenomDropdown && (
                <div
                  className="absolute left-0 sm:right-0 sm:left-auto mt-1 w-72 max-h-80 overflow-y-auto bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50 animate-in fade-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-2 py-1 text-[11px] font-bold text-stone-400 uppercase border-b border-stone-100">
                    Choose Branch / Edition
                  </div>
                  {activeCategories.map((cat) => (
                    <div key={cat.id} className="py-1">
                      <div className="px-2 text-[10px] font-bold uppercase text-[#8A0303]">
                        {cat.name}
                      </div>
                      {cat.denominations.map((denom) => (
                        <button
                          key={denom.id}
                          onClick={() => {
                            onUpdateProfile({
                              selectedTraditionId: denom.id,
                              isCustomized: true
                            });
                            setShowDenomDropdown(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                            currentTradition.id === denom.id
                              ? 'bg-[#8A0303] text-white font-bold'
                              : 'text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          <span className="truncate pr-1">{denom.name}</span>
                          {denom.no_free_publication_available && (
                            <span className="text-[9px] bg-amber-100 text-amber-900 px-1 py-0.2 rounded font-mono shrink-0">
                              Scholar Mode
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Book 116 Toggle (For UCUG Convergence) */}
          {profile.tier === 'ucug' && (
            <button
              onClick={() =>
                onUpdateProfile({
                  includeBook116: !profile.includeBook116,
                  isCustomized: true
                })
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                profile.includeBook116
                  ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                  : 'bg-white text-stone-600 border-stone-300 hover:bg-stone-50'
              }`}
              title="Toggle Book 116 (The Testament of Christ in the Second Coming)"
            >
              <Sparkles className="w-3 h-3 text-amber-700" />
              <span>Book 116: {profile.includeBook116 ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {/* Edition Toggle (Classic vs Modern Companion) */}
          <button
            onClick={() =>
              onUpdateProfile({
                editionMode: profile.editionMode === 'classic' ? 'modern_companion' : 'classic',
                isCustomized: true
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
            title="Toggle between Classic Source Text and Modern-English Study Companion"
          >
            <span>{profile.editionMode === 'classic' ? 'Classic Text' : 'Modern Companion'}</span>
          </button>

          {/* Dual-Pane View Toggle */}
          <div className="hidden sm:flex items-center bg-white rounded-lg border border-stone-300 p-0.5 text-xs">
            <button
              onClick={() => onUpdateProfile({ paneView: 'full', isCustomized: true })}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                profile.paneView === 'full'
                  ? 'bg-[#8A0303] text-white font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Full-Scripture View"
            >
              Full
            </button>
            <button
              onClick={() => onUpdateProfile({ paneView: 'correlation', isCustomized: true })}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                profile.paneView === 'correlation'
                  ? 'bg-[#8A0303] text-white font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Sectioned / UCUG © Correlation View"
            >
              Sections
            </button>
            <button
              onClick={() => onUpdateProfile({ paneView: 'split', isCustomized: true })}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                profile.paneView === 'split'
                  ? 'bg-[#8A0303] text-white font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Dual-Pane Side-by-Side Split View"
            >
              Dual Split
            </button>
          </div>

          {/* WWJD / Priesthood Sermons Quick Button */}
          <button
            onClick={onOpenPriesthoodSermons}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 text-xs font-semibold cursor-pointer transition-colors"
            title="Priesthood Sermons of Christ & WWJD Guide"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">WWJD / Sermons</span>
          </button>
        </div>
      </div>
    </div>
  );
};
