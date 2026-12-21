import React, { useState } from 'react';
import { TranslationDictionary } from '../data/translations';
import {
  KIDS_CHAPTERS,
  KIDS_STORY_CARDS,
  MATCHING_MOTIFS,
  CREATION_SEQUENCE_PROMPTS,
  ADULT_LESSON_GUIDE
} from '../data/kidsContent';
import { Printer, X, FileText, BookOpen, Scissors, Sparkles, CheckSquare } from 'lucide-react';

interface KidsPrintPacketProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
}

export const KidsPrintPacket: React.FC<KidsPrintPacketProps> = ({
  t,
  isOpen,
  onClose
}) => {
  const [printMode, setPrintMode] = useState<'both' | 'packet-only' | 'guide-only'>('both');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-emerald-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (hidden in @media print) */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-50 to-white border-b border-emerald-200 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-title text-lg sm:text-xl font-bold text-emerald-950">
                Interactive Paper Packet & Lesson Guide
              </h2>
              <p className="font-ui text-xs text-stone-600">
                Print ready-to-use hands-on activity sheets, coloring pages, story cards, and teaching curriculum.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-title tracking-wider uppercase font-bold shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Now</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Print Option Switcher (no-print) */}
        <div className="px-4 sm:px-6 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center gap-2 text-xs no-print">
          <span className="font-semibold text-stone-600 mr-2">Print Selection:</span>
          <button
            onClick={() => setPrintMode('both')}
            className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              printMode === 'both'
                ? 'bg-emerald-600 text-white font-bold'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Full Packet + Adult Guide
          </button>
          <button
            onClick={() => setPrintMode('packet-only')}
            className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              printMode === 'packet-only'
                ? 'bg-emerald-600 text-white font-bold'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Kids Activity Sheets Only
          </button>
          <button
            onClick={() => setPrintMode('guide-only')}
            className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              printMode === 'guide-only'
                ? 'bg-emerald-600 text-white font-bold'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            Adult Lesson Guide Only
          </button>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-12 bg-stone-50 print-container">
          {/* Section A: Kids Activity Sheets */}
          {(printMode === 'both' || printMode === 'packet-only') && (
            <div className="space-y-12">
              {/* Sheet 1: Cover & Gentle Welcome */}
              <div className="bg-white p-8 rounded-3xl border-2 border-stone-300 shadow-xs text-center space-y-6 page-break-after">
                <div className="font-title text-sm uppercase tracking-widest text-[#8A0303] font-bold">
                  Interactive Paper Activity Packet
                </div>
                <h1 className="font-title text-3xl sm:text-4xl font-extrabold text-[#8A0303]">
                  The Scriptures for Young Hearts
                </h1>
                <p className="font-scripture italic text-lg sm:text-xl text-stone-700 max-w-xl mx-auto">
                  "{t.kidsModeWelcomeBody}"
                </p>
                <div className="my-6 p-6 border-2 border-dashed border-emerald-400 rounded-2xl bg-emerald-50/50 max-w-md mx-auto">
                  <span className="block text-xs uppercase tracking-wider text-emerald-800 font-bold mb-1">
                    Student Name:
                  </span>
                  <div className="h-8 border-b-2 border-emerald-600 border-dotted" />
                </div>
                <p className="font-ui text-xs text-stone-500">
                  Designed for adult-led learning: Pair with the accompanying Adult Teaching Guide.
                </p>
              </div>

              {/* Sheet 2: Coloring Page 1 - Sacred Circles of Creation */}
              <div className="bg-white p-8 rounded-3xl border-2 border-stone-300 shadow-xs text-center space-y-4 page-break-after">
                <div className="flex justify-between items-center text-xs font-mono text-stone-500 pb-2 border-b">
                  <span>Sheet 2: Sacred Art Coloring</span>
                  <span>Flower of Life • Sacred Geometry</span>
                </div>
                <h3 className="font-title text-xl font-bold text-stone-900">
                  The Sacred Circles of Creation
                </h3>
                <p className="font-ui text-xs text-stone-600 max-w-lg mx-auto">
                  Color each petal and ring with your favorite colors. Notice how every circle touches and supports its neighbor—just like we are made to support one another in love.
                </p>
                <div className="py-6 flex justify-center">
                  <svg
                    width="260"
                    height="260"
                    viewBox="0 0 300 300"
                    className="border-2 border-stone-800 rounded-2xl p-2 bg-white"
                  >
                    <circle cx="150" cy="150" r="130" fill="none" stroke="#262626" strokeWidth="3" />
                    <circle cx="150" cy="150" r="60" fill="none" stroke="#262626" strokeWidth="2.5" />
                    <circle cx="150" cy="90" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                    <circle cx="150" cy="210" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                    <circle cx="202" cy="120" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                    <circle cx="202" cy="180" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                    <circle cx="98" cy="120" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                    <circle cx="98" cy="180" r="60" fill="none" stroke="#262626" strokeWidth="2" />
                  </svg>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-700 italic">
                  Verse: "In the beginning, God created the heavens and the earth." (Genesis 1:1)
                </div>
              </div>

              {/* Sheet 3: Coloring Page 2 - Dove & Olive Branch of Peace */}
              <div className="bg-white p-8 rounded-3xl border-2 border-stone-300 shadow-xs text-center space-y-4 page-break-after">
                <div className="flex justify-between items-center text-xs font-mono text-stone-500 pb-2 border-b">
                  <span>Sheet 3: Sacred Art Coloring</span>
                  <span>The Dove & Olive Branch</span>
                </div>
                <h3 className="font-title text-xl font-bold text-stone-900">
                  The Gentle Dove of Peace
                </h3>
                <p className="font-ui text-xs text-stone-600 max-w-lg mx-auto">
                  Color the dove and leaves. What color will you make the olive leaf of fresh hope?
                </p>
                <div className="py-6 flex justify-center">
                  <svg
                    width="260"
                    height="260"
                    viewBox="0 0 300 300"
                    className="border-2 border-stone-800 rounded-2xl p-2 bg-white"
                  >
                    <path
                      d="M 90,170 C 110,130 140,110 180,105 C 220,100 240,120 230,150 C 210,170 170,190 120,185 Z"
                      fill="none"
                      stroke="#262626"
                      strokeWidth="3"
                    />
                    <path
                      d="M 180,105 C 190,75 220,60 250,70 C 230,95 210,105 180,105 Z"
                      fill="none"
                      stroke="#262626"
                      strokeWidth="3"
                    />
                    <path
                      d="M 105,175 C 90,190 70,195 50,190 C 70,175 90,175 105,175 Z"
                      fill="none"
                      stroke="#262626"
                      strokeWidth="3"
                    />
                    <path
                      d="M 50,190 Q 30,180 20,200 Q 40,210 50,190"
                      fill="none"
                      stroke="#262626"
                      strokeWidth="2"
                    />
                    {/* Radiating sun rays */}
                    <line x1="150" y1="20" x2="150" y2="50" stroke="#262626" strokeWidth="2" />
                    <line x1="220" y1="40" x2="200" y2="65" stroke="#262626" strokeWidth="2" />
                    <line x1="80" y1="40" x2="100" y2="65" stroke="#262626" strokeWidth="2" />
                  </svg>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-700 italic">
                  Verse: "Blessed are the peacemakers, for they shall be called children of God." (Matthew 5:9)
                </div>
              </div>

              {/* Sheet 4: Cut-and-Play Story Cards */}
              <div className="bg-white p-8 rounded-3xl border-2 border-stone-300 shadow-xs space-y-4 page-break-after">
                <div className="flex justify-between items-center text-xs font-mono text-stone-500 pb-2 border-b">
                  <span>Sheet 4: Activity Cards</span>
                  <span className="flex items-center gap-1">
                    <Scissors className="w-3.5 h-3.5" />
                    Cut along dashed lines
                  </span>
                </div>
                <h3 className="font-title text-xl font-bold text-stone-900 text-center">
                  Story Cards for Discussion & Play
                </h3>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  {KIDS_STORY_CARDS.map((card) => (
                    <div
                      key={card.id}
                      className="p-4 border-2 border-dashed border-stone-400 rounded-2xl bg-stone-50/70 space-y-2 text-left"
                    >
                      <div className="font-title text-xs font-bold text-[#8A0303] uppercase">
                        {card.title}
                      </div>
                      <p className="font-ui text-xs text-stone-700 leading-tight">
                        {card.summary}
                      </p>
                      <p className="font-scripture italic text-xs text-stone-600">
                        "{card.verse}"
                      </p>
                      <div className="pt-1 border-t border-stone-200 text-[10px] text-stone-500">
                        <strong>Action:</strong> {card.handsOnAction}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sheet 5: Creation Sequence Matching Game */}
              <div className="bg-white p-8 rounded-3xl border-2 border-stone-300 shadow-xs space-y-4 page-break-after">
                <div className="flex justify-between items-center text-xs font-mono text-stone-500 pb-2 border-b">
                  <span>Sheet 5: Nature Match Game</span>
                  <span>Connect symbols with lines</span>
                </div>
                <h3 className="font-title text-xl font-bold text-stone-900 text-center">
                  Creation Nature Motif Matching
                </h3>
                <p className="font-ui text-xs text-stone-600 text-center">
                  Draw a line matching each sacred symbol to its true meaning:
                </p>
                <div className="grid grid-cols-2 gap-8 py-4">
                  <div className="space-y-4">
                    {MATCHING_MOTIFS.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 bg-stone-100 rounded-xl border border-stone-300 flex items-center gap-3 text-xs font-bold"
                      >
                        <span className="text-xl">{m.symbol}</span>
                        <span>{m.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    {[...MATCHING_MOTIFS].reverse().map((m) => (
                      <div
                        key={m.id}
                        className="p-3 bg-stone-50 rounded-xl border border-stone-300 text-xs text-stone-700"
                      >
                        {m.description}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section B: Standalone Adult / Babysitter / Sunday School Teaching Guide */}
          {(printMode === 'both' || printMode === 'guide-only') && (
            <div className="bg-white p-8 sm:p-10 rounded-3xl border-2 border-amber-300 shadow-xs space-y-8 page-break-before">
              <div className="text-center pb-6 border-b border-amber-200">
                <div className="font-title text-xs uppercase tracking-widest text-amber-800 font-bold mb-2">
                  Companion Curriculum
                </div>
                <h2 className="font-title text-2xl sm:text-3xl font-bold text-stone-900">
                  {ADULT_LESSON_GUIDE.title}
                </h2>
                <p className="font-scripture italic text-base text-stone-600 mt-1">
                  {ADULT_LESSON_GUIDE.subtitle}
                </p>
              </div>

              {/* Introduction */}
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                <p className="font-ui text-xs sm:text-sm text-stone-800 leading-relaxed">
                  {ADULT_LESSON_GUIDE.introduction}
                </p>
              </div>

              {/* Age-Group Strategies */}
              <div className="space-y-4">
                <h3 className="font-title text-base font-bold text-stone-900 uppercase tracking-wider">
                  Age-Group Teaching Strategies
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {ADULT_LESSON_GUIDE.ageGroupStrategies.map((ag) => (
                    <div
                      key={ag.ageGroup}
                      className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-xs"
                    >
                      <h4 className="font-bold text-[#8A0303]">{ag.ageGroup}</h4>
                      <p className="text-stone-700">
                        <strong>Focus:</strong> {ag.focus}
                      </p>
                      <p className="text-stone-600">
                        <strong>Tip:</strong> {ag.tips}
                      </p>
                      <div className="pt-2 border-t border-stone-200 text-stone-800 italic">
                        {ag.samplePrompt}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hands-On Activities */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <h3 className="font-title text-base font-bold text-stone-900 uppercase tracking-wider">
                  Step-by-Step Hands-On Activities
                </h3>
                <div className="space-y-3">
                  {ADULT_LESSON_GUIDE.handsOnActivities.map((act) => (
                    <div
                      key={act.name}
                      className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1.5"
                    >
                      <h4 className="font-bold text-stone-900 text-sm">{act.name}</h4>
                      <p className="text-stone-600">
                        <strong>Materials:</strong> {act.materials}
                      </p>
                      <p className="text-stone-800 leading-relaxed">{act.instructions}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
