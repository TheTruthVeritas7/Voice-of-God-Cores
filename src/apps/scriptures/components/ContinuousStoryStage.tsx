/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { StoryChunk } from '../types/scripture';
import { PlayCircle, Volume2, BookOpen, Layers, ChevronRight, Sparkles } from 'lucide-react';
import { audioService } from '../services/audioService';

interface ContinuousStoryStageProps {
  chunks: StoryChunk[];
  onOpenMotifsModal?: () => void;
}

const EPOCHS_INFO = [
  { number: 1, title: 'The Primordial Light & Patriarchs', range: 'Genesis to Abraham' },
  { number: 2, title: 'Exodus, Covenant & Wilderness Wanderings', range: 'Moses & Law' },
  { number: 3, title: 'Kingdoms, Kings & Prophetic Proclamation', range: 'David to Prophets' },
  { number: 4, title: 'Exile, Return & Second Temple Wisdom', range: 'Deuterocanon & Scrolls' },
  { number: 5, title: 'The Incarnation, Gospels & Earthly Ministry', range: 'Life of Christ' },
  { number: 6, title: 'Passion, Resurrection & Apostolic Sending', range: 'Acts & Apostles' },
  { number: 7, title: 'The Epistles of Grace & Brotherhood', range: 'Pauline & General Letters' },
  { number: 8, title: 'Apocalyptic Vision & Unshakable Kingdom', range: 'Revelation' },
  { number: 9, title: 'Consummation & Eternal Fellowship in God', range: 'The Capstone Convergence' }
];

export const ContinuousStoryStage: React.FC<ContinuousStoryStageProps> = ({
  chunks,
  onOpenMotifsModal
}) => {
  const [selectedEpoch, setSelectedEpoch] = useState<number | null>(null);
  const [activePlayingIndex, setActivePlayingIndex] = useState<number | null>(null);

  // Group chunks by epoch
  const filteredChunks = useMemo(() => {
    if (selectedEpoch === null) return chunks.slice(0, 80); // Preview first 80 paragraphs in continuous mode
    return chunks.filter((c) => c.epochNumber === selectedEpoch).slice(0, 80);
  }, [chunks, selectedEpoch]);

  const handlePlayChunkAloud = (chunk: StoryChunk) => {
    setActivePlayingIndex(chunk.id);
    audioService.speak(chunk.text, chunk.id, () => {
      setActivePlayingIndex(null);
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 2 • Continuous Story Read-Along
          </span>
          <span className="text-xs text-stone-400 font-mono">9 Epochs • Unbroken Narrative</span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          The Continuous Story of God and Man
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          Traverse the entire sweep of redemption as one continuous prose narrative without chapter
          or verse interruptions. Select an epoch to focus or read along continuously with synchronized audio.
        </p>
      </div>

      {/* Epoch Timeline Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-stone-400">
          <span>Filter by Epoch</span>
          <button
            onClick={() => setSelectedEpoch(null)}
            className={`cursor-pointer ${
              selectedEpoch === null ? 'text-[#D4AF37] font-bold underline' : 'hover:text-stone-200'
            }`}
          >
            Show All Epochs
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {EPOCHS_INFO.map((ep) => {
            const isSelected = selectedEpoch === ep.number;
            return (
              <button
                key={ep.number}
                onClick={() => setSelectedEpoch(ep.number)}
                className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#161B22] border-[#D4AF37] shadow-md shadow-[#D4AF37]/10'
                    : 'bg-[#161B22]/60 border-[#30363D] hover:border-stone-500'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold text-[#D4AF37]">Epoch {ep.number}</span>
                  {isSelected && <Sparkles className="w-3 h-3 text-[#DC143C]" />}
                </div>
                <div className="text-[11px] font-semibold text-[#F0F6FC] leading-snug line-clamp-1">
                  {ep.title}
                </div>
                <div className="text-[10px] text-stone-400 font-mono mt-0.5 truncate">
                  {ep.range}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reading Stream */}
      <div className="space-y-6">
        {filteredChunks.map((chunk, index) => {
          const isPlaying = activePlayingIndex === chunk.id;
          return (
            <div
              key={chunk.id}
              className={`p-5 rounded-2xl border transition-all ${
                isPlaying
                  ? 'bg-[#161B22] border-[#DC143C] shadow-lg shadow-[#DC143C]/10 ring-1 ring-[#DC143C]/40'
                  : 'bg-[#161B22]/40 border-[#30363D] hover:border-stone-600'
              }`}
            >
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-mono text-[#D4AF37] text-[11px]">
                  Paragraph #{index + 1} {chunk.epochNumber ? `• Epoch ${chunk.epochNumber}` : ''}
                </span>

                <button
                  onClick={() => handlePlayChunkAloud(chunk)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#21262D] hover:bg-[#30363D] text-xs font-medium text-stone-200 transition-colors cursor-pointer"
                  title="Read this paragraph aloud"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#DC143C]" />
                  <span>{isPlaying ? 'Reading...' : 'Listen Aloud'}</span>
                </button>
              </div>

              <p className="font-scripture text-base sm:text-lg text-[#F0F6FC] leading-relaxed select-text">
                {chunk.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
