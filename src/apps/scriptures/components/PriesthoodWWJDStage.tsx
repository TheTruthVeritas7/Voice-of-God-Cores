/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Scroll,
  Heart,
  Volume2,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Footprints,
  Sparkles
} from 'lucide-react';
import {
  PRIESTHOOD_SERMONS,
  WWJD_DECISION_PATHWAYS,
  SermonSection,
  WWJDPathway
} from '../data/priesthoodSermons';
import { audioService } from '../services/audioService';

export const PriesthoodWWJDStage: React.FC = () => {
  const [selectedSermonId, setSelectedSermonId] = useState<string>(PRIESTHOOD_SERMONS[0].id);
  const [selectedWwjdCategory, setSelectedWwjdCategory] = useState<string | null>(null);

  const activeSermon: SermonSection =
    PRIESTHOOD_SERMONS.find((s) => s.id === selectedSermonId) || PRIESTHOOD_SERMONS[0];

  const handleReadAloud = (text: string) => {
    audioService.speak(text);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 5 • Priesthood / WWJD
          </span>
          <span className="text-xs text-stone-400 font-mono">
            Direct Discourses & Practical Decision Path
          </span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          The Priesthood Sermons of Christ & What Would Jesus Do
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          In accordance with Voice of God governance, all WWJD inquiries route directly to Christ’s
          authoritative sermons and pastoral examples of compassion, sacrificial love, and righteousness.
        </p>
      </div>

      {/* WWJD Interactive Decision Counselor */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#D4AF37]/40 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#DC143C]" />
          <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
            What Would Jesus Do? (WWJD Decision Tree)
          </h3>
        </div>
        <p className="text-xs text-stone-300 leading-relaxed">
          Select a real-world moral crossroad to receive direct scriptural counsel and the action of Christ:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WWJD_DECISION_PATHWAYS.map((path: WWJDPathway) => {
            const isSelected = selectedWwjdCategory === path.category;
            return (
              <button
                key={path.category}
                onClick={() => setSelectedWwjdCategory(isSelected ? null : path.category)}
                className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0D1117] border-[#DC143C] ring-2 ring-[#DC143C]/40 shadow-md'
                    : 'bg-[#0D1117]/60 border-[#30363D] hover:border-stone-500'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#D4AF37] mb-1">
                  <span>{path.category}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                </div>
                <div className="text-[11px] text-stone-300 font-medium">
                  {path.question}
                </div>
              </button>
            );
          })}
        </div>

        {selectedWwjdCategory && (
          <div className="mt-4 p-4 rounded-2xl bg-[#0D1117] border border-[#DC143C]/40 space-y-2 animate-in fade-in">
            {(() => {
              const matched = WWJD_DECISION_PATHWAYS.find((p) => p.category === selectedWwjdCategory);
              if (!matched) return null;
              return (
                <>
                  <div className="flex items-center justify-between text-xs font-bold text-[#DC143C]">
                    <div className="flex items-center gap-1.5">
                      <Footprints className="w-4 h-4 text-[#D4AF37]" />
                      <span>Counsel of Christ: {matched.category}</span>
                    </div>
                    <span className="font-mono text-stone-400">{matched.scriptureCitation}</span>
                  </div>
                  <p className="text-xs text-stone-200 leading-relaxed italic bg-[#161B22] p-3 rounded-xl border border-[#30363D]">
                    "{matched.counsel}"
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-mono text-[#D4AF37]">
                      Direct Application: {matched.action}
                    </span>
                    <button
                      onClick={() => handleReadAloud(matched.counsel)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#21262D] hover:bg-[#30363D] text-[11px] text-stone-300 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3 text-[#DC143C]" />
                      <span>Listen</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Sermons Selector & Detailed Reader */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scroll className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              The Five Priesthood Discourses
            </h3>
          </div>
          <button
            onClick={() =>
              handleReadAloud(
                activeSermon.summaryProse.join(' ') +
                  ' ' +
                  activeSermon.keyVerses.map((v) => v.text).join(' ')
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DC143C] hover:bg-[#b01030] text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Read Sermon Aloud</span>
          </button>
        </div>

        {/* Sermon Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PRIESTHOOD_SERMONS.map((sermon) => (
            <button
              key={sermon.id}
              onClick={() => setSelectedSermonId(sermon.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                selectedSermonId === sermon.id
                  ? 'bg-[#DC143C] text-white font-bold shadow-xs'
                  : 'bg-[#161B22] text-stone-300 border border-[#30363D] hover:border-stone-500'
              }`}
            >
              {sermon.title}
            </button>
          ))}
        </div>

        {/* Active Sermon Card */}
        <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-4">
          <div className="border-b border-[#30363D] pb-3 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#D4AF37] font-bold">
                {activeSermon.scriptureReference}
              </span>
              <span className="text-[11px] text-stone-400">Priesthood Discourse</span>
            </div>
            <h4 className="font-title text-xl font-bold text-[#F0F6FC]">
              {activeSermon.title}
            </h4>
            <p className="text-xs text-stone-400">{activeSermon.subtitle}</p>
          </div>

          <div className="space-y-3 text-xs leading-relaxed text-stone-200">
            <h5 className="font-bold text-[#D4AF37] text-xs uppercase tracking-wider">
              Pastoral Summary & Exposition
            </h5>
            <div className="space-y-2">
              {activeSermon.summaryProse.map((paragraph, idx) => (
                <p key={idx} className="font-scripture text-sm sm:text-base leading-relaxed text-[#F0F6FC]">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#30363D]">
            <h5 className="font-bold text-[#D4AF37] text-xs uppercase tracking-wider">
              Core Ethical Commandment
            </h5>
            <div className="p-3.5 rounded-xl bg-[#0D1117] border border-[#30363D] flex items-start gap-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{activeSermon.coreEthicalCommandment}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#30363D]">
            <h5 className="font-bold text-[#D4AF37] text-xs uppercase tracking-wider">
              Practical WWJD Guidance
            </h5>
            <div className="p-3.5 rounded-xl bg-[#0D1117] border border-amber-500/30 text-xs text-amber-200">
              {activeSermon.practicalWWJDGuidance}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#30363D]">
            <h5 className="font-bold text-[#D4AF37] text-xs uppercase tracking-wider">
              Key Verses
            </h5>
            <div className="space-y-2">
              {activeSermon.keyVerses.map((verse, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#0D1117] border border-[#30363D] text-xs text-stone-200 font-scripture">
                  <span className="font-mono font-bold text-[#D4AF37] mr-1.5 not-italic">
                    [{verse.citation}]
                  </span>
                  <span className="italic">"{verse.text}"</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
