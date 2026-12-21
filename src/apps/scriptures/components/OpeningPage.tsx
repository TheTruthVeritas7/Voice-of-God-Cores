import React from 'react';
import { TranslationDictionary } from '../data/translations';
import { Heart, BookOpen, Sparkles, ShieldCheck } from 'lucide-react';

interface OpeningPageProps {
  t: TranslationDictionary;
  onBeginReading: () => void;
  primaryColor?: string;
}

export const OpeningPage: React.FC<OpeningPageProps> = ({
  t,
  onBeginReading,
  primaryColor = '#8A0303'
}) => {
  return (
    <section
      id="opening-dedication"
      className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-12 text-center select-text"
      aria-label="Dedication Opening Page"
    >
      {/* 1. The Dedication Block - Cleanly at Top */}
      <div className="relative max-w-2xl mx-auto space-y-6 sm:space-y-8 text-left mb-10 sm:mb-12">
        {/* Main Dedication Statement */}
        <div className="p-6 sm:p-8 bg-stone-50/80 rounded-2xl border-l-4 border-[#8A0303] shadow-sm">
          <div className="flex items-center gap-2 mb-3 text-[#8A0303]">
            <Sparkles className="w-5 h-5 shrink-0" />
            <span className="font-title text-sm tracking-wider uppercase font-semibold">
              Dedication
            </span>
          </div>
          <p className="font-scripture text-lg sm:text-xl md:text-2xl leading-relaxed text-[#8A0303] font-normal italic">
            "{t.dedicationStatement}"
          </p>
        </div>

        {/* A Note of True Love & Faith */}
        <div className="p-6 sm:p-7 bg-white rounded-2xl border border-[#8A0303]/20 shadow-sm">
          <div className="flex items-center gap-2 mb-2.5 text-[#8A0303]">
            <Heart className="w-4 h-4 fill-[#8A0303]/20" />
            <h3 className="font-title text-sm tracking-wider uppercase font-semibold">
              {t.noteOfTrueLoveHeader}
            </h3>
          </div>
          <p className="font-scripture text-base sm:text-lg leading-relaxed text-stone-800">
            {t.noteOfTrueLoveBody}
          </p>
        </div>

        {/* Understated Editor's Note (Christ represents man) */}
        <div className="p-5 sm:p-6 bg-[#8A0303]/5 rounded-2xl border border-[#8A0303]/15">
          <div className="flex items-center gap-2 mb-2 text-[#8A0303]">
            <ShieldCheck className="w-4 h-4" />
            <h4 className="font-title text-xs sm:text-sm tracking-wider uppercase font-semibold">
              {t.editorsNoteHeader}
            </h4>
          </div>
          <p className="font-ui text-xs sm:text-sm leading-relaxed text-stone-700 italic">
            {t.editorsNoteBody}
          </p>
        </div>
      </div>

      {/* 2. Centered Imprint / Credit Block */}
      <div className="my-8 sm:my-10 py-6 border-y border-[#8A0303]/20 max-w-xl mx-auto">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 items-center text-center">
          {/* Populated by Veritas */}
          <div className="flex flex-col items-center justify-center">
            <span className="font-ui text-xs sm:text-sm uppercase tracking-wider text-[#8A0303]/70 mb-1">
              {t.populatedBy}
            </span>
            <span className="font-title text-xl sm:text-2xl font-bold tracking-wider text-[#8A0303]">
              {t.veritas}
            </span>
          </div>

          {/* Published by God's Will (Equal visual prominence) */}
          <div className="flex flex-col items-center justify-center">
            <span className="font-ui text-xs sm:text-sm uppercase tracking-wider text-[#8A0303]/70 mb-1">
              {t.publishedBy}
            </span>
            <span className="font-title text-xl sm:text-2xl font-bold tracking-wider text-[#8A0303]">
              {t.godsWill}
            </span>
          </div>
        </div>
      </div>

      {/* Begin Reading CTA */}
      <div className="pt-2 no-print">
        <button
          onClick={onBeginReading}
          className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#8A0303] text-white hover:bg-[#6D0202] shadow-md hover:shadow-lg transition-all font-title text-sm tracking-wider uppercase cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span>Enter Narrative</span>
        </button>
      </div>
    </section>
  );
};
