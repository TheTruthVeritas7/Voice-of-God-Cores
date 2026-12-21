/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PRIESTHOOD_SERMONS, SermonSection } from '../data/priesthoodSermons';
import {
  Compass,
  Heart,
  ShieldCheck,
  X,
  BookOpen,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Footprints
} from 'lucide-react';

interface PriesthoodSermonsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSectionId?: string;
}

export const PriesthoodSermonsModal: React.FC<PriesthoodSermonsModalProps> = ({
  isOpen,
  onClose,
  initialSectionId = 'sermon_on_the_mount'
}) => {
  const [selectedSermonId, setSelectedSermonId] = useState<string>(initialSectionId);

  if (!isOpen) return null;

  const currentSermon =
    PRIESTHOOD_SERMONS.find((s) => s.id === selectedSermonId) || PRIESTHOOD_SERMONS[0];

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
              <Footprints className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                  Priesthood Sermons
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-300">
                  WWJD Route
                </span>
              </div>
              <p className="font-ui text-xs text-stone-500">
                Christ’s Pastoral Discourses, Sermon on the Mount, and the Priesthood of Mercy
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

        {/* Content Body: Sidebar + Main Viewer */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Sermons Navigation Sidebar */}
          <div className="w-full md:w-72 bg-stone-50 border-b md:border-b-0 md:border-r border-stone-200 overflow-y-auto p-3 space-y-1.5 shrink-0">
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Discourses of Christ
            </div>
            {PRIESTHOOD_SERMONS.map((sermon) => {
              const isSelected = sermon.id === currentSermon.id;
              return (
                <button
                  key={sermon.id}
                  onClick={() => setSelectedSermonId(sermon.id)}
                  className={`w-full text-left p-3 rounded-2xl text-xs transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-white border-[#8A0303]/30 shadow-xs text-[#8A0303] font-bold ring-1 ring-[#8A0303]/20'
                      : 'border-transparent hover:bg-stone-100 text-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate pr-1">{sermon.title}</span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? 'text-[#8A0303] translate-x-0.5' : 'text-stone-300'
                      }`}
                    />
                  </div>
                  <div className="text-[10px] text-stone-400 font-mono mt-0.5 truncate">
                    {sermon.scriptureReference}
                  </div>
                </button>
              );
            })}

            {/* WWJD Meaning Note */}
            <div className="mt-4 p-3 bg-amber-50/70 rounded-2xl border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
              <div className="flex items-center gap-1.5 font-bold mb-1 text-amber-800">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>What Would Jesus Do?</span>
              </div>
              <p>
                All WWJD inquiries route here to Christ’s pastoral ministry of compassion, servant
                leadership, loving enemies, and freely giving without commercial charge ($0 rule).
              </p>
            </div>
          </div>

          {/* Main Sermon Content Pane */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white">
            {/* Title & Reference */}
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8A0303] mb-1">
                <span>{currentSermon.scriptureReference}</span>
                <span>•</span>
                <span>Universal Christian & Convergent Witness</span>
              </div>
              <h3 className="font-title text-xl sm:text-2xl font-bold text-stone-900">
                {currentSermon.title}
              </h3>
              <p className="font-ui text-xs sm:text-sm text-stone-500 italic mt-0.5">
                {currentSermon.subtitle}
              </p>
            </div>

            {/* Core Ethical Commandment Card */}
            <div className="p-4 rounded-2xl bg-[#8A0303]/5 border border-[#8A0303]/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8A0303]">
                <Heart className="w-3.5 h-3.5" />
                <span>Core Ethical Commandment</span>
              </div>
              <p className="font-scripture italic text-stone-800 text-sm sm:text-base leading-relaxed">
                "{currentSermon.coreEthicalCommandment}"
              </p>
            </div>

            {/* Practical WWJD Decision Guide */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>WWJD Practical Action in Daily Life</span>
              </div>
              <p className="font-ui text-xs sm:text-sm text-amber-950 leading-relaxed">
                {currentSermon.practicalWWJDGuidance}
              </p>
            </div>

            {/* Summary Exposition */}
            <div className="space-y-2.5 pt-2">
              <h4 className="font-title text-xs font-bold uppercase tracking-wider text-stone-600">
                Pastoral Context & Exposition
              </h4>
              {currentSermon.summaryProse.map((p, idx) => (
                <p key={idx} className="font-ui text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>

            {/* Key Denoted Scripture Verses */}
            <div className="space-y-2.5 pt-2">
              <h4 className="font-title text-xs font-bold uppercase tracking-wider text-stone-600">
                Key Verses & Denotations
              </h4>
              <div className="space-y-2">
                {currentSermon.keyVerses.map((verse, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs sm:text-sm"
                  >
                    <span className="font-mono font-bold text-[#8A0303] text-xs block mb-1">
                      {verse.citation}
                    </span>
                    <p className="font-scripture italic text-stone-800">"{verse.text}"</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Fellowship Footer */}
            <div className="p-3 bg-stone-100 rounded-xl text-[11px] text-stone-600 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Priesthood Ministry under the $0 non-commercial rule: Christ represents man and God in
                active, selfless brotherhood.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
