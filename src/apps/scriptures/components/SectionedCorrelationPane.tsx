/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TraditionItem, UserScriptureProfile } from '../types/traditions';
import { BOOK_116_TESTAMENT } from '../data/traditionsData';
import {
  Sparkles,
  BookOpen,
  Layers,
  ShieldCheck,
  Scale,
  Compass,
  ExternalLink,
  Info
} from 'lucide-react';

interface SectionedCorrelationPaneProps {
  tradition: TraditionItem;
  profile: UserScriptureProfile;
  onOpenSermons: () => void;
}

export const SectionedCorrelationPane: React.FC<SectionedCorrelationPaneProps> = ({
  tradition,
  profile,
  onOpenSermons
}) => {
  const isScholarMode = tradition.no_free_publication_available;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6 bg-stone-50 border-l border-stone-200">
      {/* Pane Header */}
      <div className="space-y-1.5 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#8A0303]/10 text-[#8A0303] text-xs font-bold border border-[#8A0303]/20">
            Correlated Under UCUG ©
          </span>
          <span className="text-[11px] text-stone-500 font-mono">
            Epochal & Thematic Concordance
          </span>
        </div>
        <h3 className="font-title text-lg sm:text-xl font-bold text-stone-900">
          {tradition.name}
        </h3>
        <p className="font-ui text-xs text-stone-600 leading-relaxed">
          {tradition.summary}
        </p>
      </div>

      {/* Meaning of the © Mark Banner */}
      <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1 text-xs text-stone-600">
        <div className="flex items-center gap-1.5 font-bold text-[#8A0303]">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Understanding the "©" Mark</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          In UCUG, <strong>"©"</strong> represents <em>little Christs</em> and sacred fellowship under Christ
          governed by the strict $0 non-commercial rule. All correlations denote chapter and verse references
          for study alongside your sacred texts without altering or violating any tradition.
        </p>
      </div>

      {/* SCHOLAR MODE FALLBACK (When no_free_publication_available = true) */}
      {isScholarMode && tradition.scholarGuide && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Scholar Mode Active: Free-Source Gate</span>
            </div>
            <p className="text-xs text-amber-950 leading-relaxed">
              {tradition.scholarGuide.editionNotice}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-title text-xs font-bold uppercase tracking-wider text-stone-600">
              {tradition.scholarGuide.title}
            </h4>
            <div className="space-y-2.5">
              {tradition.scholarGuide.syllabus.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-stone-900">{item.unit}</span>
                    <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                      {item.ucugCorrelationFocus}
                    </span>
                  </div>
                  <div className="text-xs text-[#8A0303] font-semibold">
                    Reading: {item.readingAssignment}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Focus Verses: <span className="font-mono">{item.focusVerses}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-100 border border-stone-200 text-xs text-stone-700">
            <strong>Comparative Apparatus:</strong> {tradition.scholarGuide.comparativeApparatus}
          </div>
        </div>
      )}

      {/* STANDARD CORRELATION CARDS */}
      {!isScholarMode && (
        <div className="space-y-4">
          {tradition.correlations.map((corr, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-sm font-bold text-[#8A0303]">
                  {corr.sectionTitle}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold border border-stone-200">
                  Epoch {corr.epochNumber}
                </span>
              </div>

              {/* Universal Principle */}
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs text-stone-800">
                <span className="font-bold text-stone-700 block mb-0.5">Universal Principle:</span>
                {corr.universalPrinciple}
              </div>

              {/* Denotation & Summary */}
              <div className="space-y-1 text-xs">
                <span className="font-semibold text-stone-600 block">Denoted References:</span>
                <p className="text-stone-700 italic">{corr.traditionalDenotation}</p>
                <p className="text-stone-600 text-[11px] pt-1">{corr.thematicSummary}</p>
              </div>

              {/* UCUG Harmonization */}
              <div className="p-2.5 rounded-xl bg-[#8A0303]/5 border border-[#8A0303]/15 text-xs text-[#8A0303]">
                <span className="font-bold block mb-0.5">UCUG Harmonization:</span>
                <p className="text-stone-800 text-[11px] leading-relaxed">
                  {corr.ucugHarmonization}
                </p>
                <div className="text-[10px] font-mono text-stone-500 mt-1">
                  Cross-Ref: {corr.scripturalCrossReference}
                </div>
              </div>
            </div>
          ))}

          {/* Book 116 Capstone Card if Toggle is ON */}
          {profile.includeBook116 && profile.tier === 'ucug' && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>{BOOK_116_TESTAMENT.title}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold">
                  Epoch 9 Capstone
                </span>
              </div>
              <p className="text-xs text-amber-950 italic">{BOOK_116_TESTAMENT.subtitle}</p>

              <div className="space-y-1.5 pt-1">
                <span className="font-title text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                  The Five Foundational Tenets
                </span>
                {BOOK_116_TESTAMENT.tenets.map((tenet, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-white/80 border border-amber-200 text-[11px] text-stone-800"
                  >
                    {tenet}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* WWJD Route Helper Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-white border border-amber-200 flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="font-bold text-xs text-amber-900 block">
            What Would Jesus Do? (WWJD)
          </span>
          <p className="text-[11px] text-stone-500">
            Explore Christ’s pastoral sermons, Beatitudes, and servant priesthood.
          </p>
        </div>
        <button
          onClick={onOpenSermons}
          className="px-3 py-1.5 rounded-xl bg-[#8A0303] hover:bg-[#6D0202] text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors shrink-0"
        >
          View Sermons
        </button>
      </div>
    </div>
  );
};
