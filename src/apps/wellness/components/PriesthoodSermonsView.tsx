import React, { useState } from 'react';
import { BookOpen, Compass, Heart, ShieldAlert, Sparkles } from 'lucide-react';
import { PRIESTHOOD_SERMONS, PriesthoodSermon } from '../data/wellnessSermonsData';
import { W_PHYS } from '../utils/governance';

export const PriesthoodSermonsView: React.FC = () => {
  const [selectedSermonId, setSelectedSermonId] = useState(PRIESTHOOD_SERMONS[0].id);
  const activeSermon = PRIESTHOOD_SERMONS.find((s) => s.id === selectedSermonId) || PRIESTHOOD_SERMONS[0];

  return (
    <div className="space-y-6">
      {/* Non-Conflation & Priesthood Routing Banner */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">WWJD Spiritual Counsel &amp; Priesthood Sermons</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  W_phys = {W_PHYS.toFixed(1)}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Strict Priesthood routing • Canonical scripture non-conflation guaranteed
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-800/60 inline-flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Canonical Spiritual Domain
          </span>
        </div>
      </div>

      {/* WWJD Query Navigation Chips */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 block">Select a WWJD (What Would Jesus Do) Inquiry:</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PRIESTHOOD_SERMONS.map((sermon: PriesthoodSermon) => {
            const isSelected = sermon.id === selectedSermonId;
            return (
              <button
                key={sermon.id}
                onClick={() => setSelectedSermonId(sermon.id)}
                className={`p-3 rounded-xl border text-left text-xs transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-amber-950/50 border-amber-500/60 text-white shadow-lg'
                    : 'bg-[#0f141e] border-white/[0.07] text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">{sermon.theme}</span>
                <span className="font-semibold line-clamp-2">{sermon.wwjdPrompt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Priesthood Sermon Detail Card */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-6 shadow-2xl space-y-6">
        {/* Sermon Title & Canonical Scripture */}
        <div className="space-y-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800/50">
              {activeSermon.theme}
            </span>
            <span className="text-xs text-slate-400">Priesthood Exhortation</span>
          </div>

          <h3 className="text-lg font-bold text-white tracking-tight">{activeSermon.sermonTitle}</h3>

          <div className="p-3.5 rounded-xl bg-[#090c12] border border-amber-500/25 text-xs text-amber-200/90 italic leading-relaxed">
            <BookOpen className="w-3.5 h-3.5 inline mr-1.5 text-amber-400" />
            {activeSermon.canonicalScripture}
          </div>
        </div>

        {/* WWJD Query & Theological Exhortation */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">WWJD Inquiry &amp; Priesthood Teaching</h4>
          <p className="text-sm font-semibold text-sky-300 bg-sky-950/30 p-3 rounded-xl border border-sky-800/30">
            &quot;{activeSermon.wwjdPrompt}&quot;
          </p>

          <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            {activeSermon.sermonExhortation}
          </p>
        </div>

        {/* Actionable Bodily Stewardship Today */}
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/40 space-y-1.5">
          <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" /> Actionable Bodily Stewardship Practice
          </span>
          <p className="text-xs text-emerald-100/90 leading-relaxed">
            {activeSermon.actionableStewardship}
          </p>
        </div>

        {/* Theological Boundary Notice */}
        <div className="text-[11px] text-slate-500 flex items-center justify-between pt-2">
          <span>Canonical Non-Conflation Lock: Physical measurements remain strictly distinct from spiritual salvation.</span>
          <span className="font-mono">W_phys = {W_PHYS.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
};
