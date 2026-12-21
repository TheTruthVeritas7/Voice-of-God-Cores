import React, { useEffect, useState } from 'react';
import { Check, Droplet, Flower2, HeartHandshake, Sparkles } from 'lucide-react';
import { NATURAL_CARE_GUIDE, NaturalCareFormula } from '../data/naturalCareData';

type DailyCareLog = Record<string, { cleansed: boolean; moisturized: boolean; rested: boolean }>;

const CARE_LOG_STORAGE_KEY = 'live_with_god_natural_care_28d';

function getPast28Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export const NaturalCareView: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'All' | 'Soap' | 'Shampoo' | 'Conditioner'>('All');
  const [careLogs, setCareLogs] = useState<DailyCareLog>(() => {
    try {
      const saved = localStorage.getItem(CARE_LOG_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(CARE_LOG_STORAGE_KEY, JSON.stringify(careLogs));
    } catch {
      // ignore
    }
  }, [careLogs]);

  const past28Days = getPast28Days();
  const todayKey = past28Days[past28Days.length - 1];
  const todayEntry = careLogs[todayKey] || { cleansed: false, moisturized: false, rested: false };

  const toggleTodayCheck = (field: 'cleansed' | 'moisturized' | 'rested') => {
    setCareLogs((prev) => {
      const curr = prev[todayKey] || { cleansed: false, moisturized: false, rested: false };
      return {
        ...prev,
        [todayKey]: { ...curr, [field]: !curr[field] },
      };
    });
  };

  const toggleDotDay = (dateKey: string) => {
    setCareLogs((prev) => {
      const curr = prev[dateKey] || { cleansed: false, moisturized: false, rested: false };
      const anyChecked = curr.cleansed || curr.moisturized || curr.rested;
      return {
        ...prev,
        [dateKey]: anyChecked
          ? { cleansed: false, moisturized: false, rested: false }
          : { cleansed: true, moisturized: true, rested: false },
      };
    });
  };

  const activeDaysCount = past28Days.filter((d) => {
    const entry = careLogs[d];
    return entry && (entry.cleansed || entry.moisturized || entry.rested);
  }).length;

  const formulas = NATURAL_CARE_GUIDE.filter((f) => {
    if (activeCategory === 'All') return true;
    return f.category === activeCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Flower2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Natural Care</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-purple-300 border border-slate-700">
                  Gentle Rhythm
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Low-pressure daily care check-ins • 28-day pattern dots • Zero streak penalties
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            {(['All', 'Soap', 'Shampoo', 'Conditioner'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Low-Pressure Daily Check-In + 28-Day Pattern Dots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" /> Today&rsquo;s Gentle Check-In
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                No streaks, no penalties — notice your rhythm with grace
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-400">{todayKey}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([
              { key: 'cleansed', label: 'Gentle Cleanse', desc: 'Mild plant soap / wash' },
              { key: 'moisturized', label: 'Skin & Hair Care', desc: 'Natural oils / rinse' },
              { key: 'rested', label: 'Rest & Recovery', desc: 'Calm screen-free pause' },
            ] as const).map((item) => {
              const checked = todayEntry[item.key];
              return (
                <button
                  key={item.key}
                  onClick={() => toggleTodayCheck(item.key)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                    checked
                      ? 'bg-purple-950/50 border-purple-500/60 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{item.label}</span>
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      checked ? 'bg-purple-600 border-purple-400 text-white' : 'border-slate-700'
                    }`}>
                      {checked && <Check className="w-3 h-3" />}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 28-Day Pattern Dots */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">28-Day Care Pattern</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tap any dot to gently log or clear • Quiet visual rhythm only
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-900 text-purple-300 border border-slate-800">
              {activeDaysCount} / 28 days noted
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 pt-1">
            {past28Days.map((dateKey) => {
              const entry = careLogs[dateKey];
              const count = entry
                ? [entry.cleansed, entry.moisturized, entry.rested].filter(Boolean).length
                : 0;
              const isToday = dateKey === todayKey;

              const dotColor =
                count === 3
                  ? 'bg-purple-500 border-purple-300'
                  : count === 2
                  ? 'bg-purple-600/80 border-purple-400/70'
                  : count === 1
                  ? 'bg-purple-900/80 border-purple-600/60'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-600';

              return (
                <button
                  key={dateKey}
                  onClick={() => toggleDotDay(dateKey)}
                  title={`${dateKey}: ${count}/3 noted`}
                  className={`h-8 rounded-lg border transition cursor-pointer flex items-center justify-center ${dotColor} ${
                    isToday ? 'ring-1 ring-sky-400/80' : ''
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${count > 0 ? 'bg-white/90' : 'bg-slate-700'}`} />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
            <span>Older (28 days ago)</span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-700" /> Open</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-700" /> Gentle</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-400" /> Full</span>
            </span>
            <span>Today</span>
          </div>
        </div>
      </div>

      {/* Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {formulas.map((formula: NaturalCareFormula) => (
          <div
            key={formula.id}
            className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-900 text-purple-300 border border-slate-800">
                  {formula.category} Formula
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  Prep: {formula.preparationTimeMinutes} min
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{formula.name}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{formula.description}</p>

              {/* Key Ingredients */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 text-purple-400" /> Key Plant Botanicals
                </span>
                <ul className="text-xs space-y-1 text-slate-300">
                  {formula.keyIngredients.map((item, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Target pH & Curing */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">pH Balance</span>
                  <span className="font-semibold text-sky-300 text-[11px] mt-0.5 block">{formula.phTarget}</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Curing / Setting</span>
                  <span className="font-semibold text-amber-300 text-[11px] mt-0.5 block">
                    {formula.curingOrSettingTimeDays > 0 ? `${formula.curingOrSettingTimeDays} days` : 'Immediate Use'}
                  </span>
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-semibold text-slate-400">Preparation Steps:</span>
                <ol className="text-xs space-y-1.5 text-slate-300 list-decimal list-inside leading-relaxed">
                  {formula.instructions.map((step, i) => (
                    <li key={i} className="text-[11px]">{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Stewardship Note */}
            <div className="pt-3 border-t border-slate-800/80">
              <p className="text-[11px] text-slate-400 flex items-start gap-1.5 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800">
                <HeartHandshake className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{formula.stewardshipNotes}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
