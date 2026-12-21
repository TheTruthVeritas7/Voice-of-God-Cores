/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  TraditionItem,
  UserScriptureProfile,
  UCUGCorrelation
} from '../types/traditions';
import { TranslationDictionary } from '../data/translations';
import {
  BookOpen,
  Sparkles,
  ShieldCheck,
  Compass,
  Layers,
  ArrowRight,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Columns
} from 'lucide-react';

interface TraditionReaderViewProps {
  tradition: TraditionItem;
  profile: UserScriptureProfile;
  t: TranslationDictionary;
  onAddBookmark: (title: string, excerpt: string) => void;
  onOpenPriesthoodSermons: () => void;
  onSelectTradition: (id: string) => void;
}

export const TraditionReaderView: React.FC<TraditionReaderViewProps> = ({
  tradition,
  profile,
  t,
  onAddBookmark,
  onOpenPriesthoodSermons,
  onSelectTradition
}) => {
  const isScholarMode = tradition.no_free_publication_available;
  const isModernCompanion = profile.editionMode === 'modern_companion';
  const showFullPane = profile.paneView === 'full' || profile.paneView === 'split';
  const showCorrelationPane = profile.paneView === 'correlation' || profile.paneView === 'split';
  const isSplit = profile.paneView === 'split';

  const sourcePassages: string[] = isModernCompanion
    ? tradition.modernEnglishCompanion
    : tradition.classicSourceSummaries;

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-8 space-y-8">
      {/* Tradition Header & Badge */}
      <header className="text-center max-w-3xl mx-auto space-y-3 pb-6 border-b border-stone-200">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8A0303]/10 text-[#8A0303] text-xs font-semibold">
          <Compass className="w-3.5 h-3.5" />
          <span>{tradition.categoryName}</span>
        </div>
        <h2 className="font-title text-2xl sm:text-4xl font-extrabold text-[#8A0303]">
          {tradition.name}
        </h2>
        <p className="font-mono text-xs sm:text-sm text-stone-600 font-semibold">
          Primary Scripture: {tradition.primaryScripture}
        </p>
        <p className="font-serif text-sm sm:text-base text-stone-700 leading-relaxed italic">
          "{tradition.summary}"
        </p>

        {/* Non-commercial fellowship banner */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Non-Commercial $0 Gift • Preserving Authentic Tradition Integrity • Correlated Under UCUG ©
          </span>
        </div>
      </header>

      {/* Main Dual or Single Pane Content */}
      <div
        className={`grid gap-6 ${
          isSplit ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* PANE 1: FULL-SCRIPTURE / SCHOLAR MODE PANE */}
        {showFullPane && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8A0303]" />
                <h3 className="font-title text-sm sm:text-base font-bold text-stone-900">
                  {isScholarMode ? 'Scholar Mode Reference Guide' : 'Sacred Scripture Pane'}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-stone-500">
                {isScholarMode
                  ? 'Personal Copy Companion'
                  : isModernCompanion
                  ? 'Modern-English Companion'
                  : 'Classic / Source Text'}
              </span>
            </div>

            {/* SCHOLAR MODE VIEW (When no free publication is available under copyright) */}
            {isScholarMode && tradition.scholarGuide ? (
              <div className="p-5 sm:p-6 bg-gradient-to-br from-amber-50/60 via-white to-stone-50 rounded-3xl border border-amber-200/80 shadow-xs space-y-6">
                <div className="flex items-start gap-3 p-4 bg-amber-100/60 rounded-2xl border border-amber-300/60 text-amber-950 text-xs sm:text-sm">
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold mb-1">
                      Scholar Mode Active: {tradition.scholarGuide.title}
                    </h4>
                    <p className="leading-relaxed">
                      {tradition.scholarGuide.editionNotice}
                    </p>
                  </div>
                </div>

                {/* Syllabus Assignments */}
                <div className="space-y-4">
                  <h5 className="font-title text-xs font-bold uppercase tracking-wider text-stone-700">
                    Side-by-Side Reading Syllabus & Focus Units
                  </h5>
                  {tradition.scholarGuide.syllabus.map((unit, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white rounded-2xl border border-stone-200 hover:border-[#8A0303]/30 transition-all space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#8A0303]">
                          Unit {idx + 1}: {unit.unit}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                          {unit.ucugCorrelationFocus}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-stone-900">
                        Assigned Reading: <span className="font-mono text-stone-700">{unit.readingAssignment}</span>
                      </div>
                      <div className="text-xs text-stone-600">
                        Key Focus Verses: <span className="font-mono text-[#8A0303]">{unit.focusVerses}</span>
                      </div>
                      <button
                        onClick={() =>
                          onAddBookmark(
                            `${tradition.name} - ${unit.unit}`,
                            `Reading Assignment: ${unit.readingAssignment}`
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-[#8A0303] pt-1 cursor-pointer"
                      >
                        <Bookmark className="w-3 h-3" />
                        <span>Bookmark Syllabus Unit</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Comparative Apparatus */}
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-700 leading-relaxed">
                  <span className="font-bold text-[#8A0303] block mb-1">
                    Comparative Study Apparatus:
                  </span>
                  {tradition.scholarGuide.comparativeApparatus}
                </div>
              </div>
            ) : (
              /* FREE SOURCE TEXT VIEW */
              <div className="p-5 sm:p-6 bg-white rounded-3xl border border-stone-200 shadow-xs space-y-5">
                {sourcePassages.map((passage: string, idx: number) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-stone-50/70 border border-stone-100 space-y-2 hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-[#8A0303]">
                        Section #{idx + 1}
                      </span>
                      <button
                        onClick={() =>
                          onAddBookmark(
                            `${tradition.name} - Sec #${idx + 1}`,
                            passage.slice(0, 100) + '...'
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-[#8A0303] cursor-pointer"
                        title="Bookmark passage"
                      >
                        <Bookmark className="w-3 h-3" />
                        <span>Bookmark</span>
                      </button>
                    </div>
                    <p className="font-scripture text-sm sm:text-base text-stone-900 leading-relaxed">
                      {passage}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PANE 2: SECTIONED / CORRELATED UNDER UCUG © PANE */}
        {showCorrelationPane && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#8A0303]" />
                <h3 className="font-title text-sm sm:text-base font-bold text-stone-900">
                  Correlated Under UCUG ©
                </h3>
              </div>
              <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                © Little Christs / Fellowship
              </span>
            </div>

            {tradition.correlations.length > 0 ? (
              <div className="space-y-4">
                {tradition.correlations.map((corr, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-gradient-to-br from-white via-stone-50/60 to-white rounded-3xl border border-[#8A0303]/15 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#8A0303]">
                        {corr.sectionTitle}
                      </span>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#8A0303]/10 text-[#8A0303]">
                        Epoch {corr.epochNumber} Alignment
                      </span>
                    </div>

                    {/* Universal Principle */}
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                      <span className="text-[11px] font-bold text-stone-500 uppercase block mb-0.5">
                        Universal Moral Principle:
                      </span>
                      <div className="text-xs sm:text-sm font-semibold text-stone-900">
                        {corr.universalPrinciple}
                      </div>
                    </div>

                    {/* Traditional Excerpt */}
                    <blockquote className="p-3 bg-amber-50/40 rounded-xl border border-amber-200/50 text-xs sm:text-sm font-scripture italic text-stone-800 border-l-4 border-l-amber-600">
                      "{corr.thematicSummary || corr.traditionalDenotation}"
                    </blockquote>

                    {/* UCUG Harmonization */}
                    <div className="text-xs text-stone-700 leading-relaxed space-y-1">
                      <span className="font-bold text-[#8A0303] block">
                        Harmonization with Christ & God:
                      </span>
                      <p>{corr.ucugHarmonization}</p>
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[11px] text-stone-500 font-mono border-t border-stone-100">
                      <span>Cross-Ref: {corr.scripturalCrossReference}</span>
                      <span className="text-emerald-700 font-semibold">{corr.fellowshipMark}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-stone-50 rounded-2xl border border-stone-200 text-center text-xs text-stone-500 space-y-2">
                <HelpCircle className="w-8 h-8 text-stone-400 mx-auto" />
                <p>
                  Full UCUG © correlation mappings for this branch are referenced in Scholar Mode. Use the reading syllabus alongside your study Bible.
                </p>
              </div>
            )}

            {/* Quick WWJD Cross-Bridge */}
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                  <span>How Does Christ Respond in This Context?</span>
                </div>
                <p className="text-[11px] text-emerald-800">
                  Explore Christ’s definitive pastoral response to questions of moral law, mercy, and brotherhood.
                </p>
              </div>
              <button
                onClick={onOpenPriesthoodSermons}
                className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
              >
                Open WWJD
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
