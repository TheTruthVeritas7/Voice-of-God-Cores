import React, { useEffect, useState } from 'react';
import { ArrowRight, Droplets, Flame, Plus, RotateCcw } from 'lucide-react';
import { ProfileSlotState } from '../utils/storageAndSync';
import {
  calculateHydrationSummary,
  calculateSeasoningSodium,
  CustomSeasoningRatio,
} from '../utils/nutrition';
import { calculateWHtR } from '../utils/fitnessMetrics';
import {
  INTERNAL_CLOSURE_TOL,
  LOOP_INVARIANT_MIN,
  NON_COMMERCIAL_USD,
  W_PHYS,
} from '../utils/governance';
import { formatFluid, formatHeight, formatWaist, ozToMl } from '../utils/unitConversions';

interface DashboardViewProps {
  profileState: ProfileSlotState;
  onUpdateState: (newState: ProfileSlotState) => void;
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profileState,
  onUpdateState,
  onNavigateTab,
}) => {
  const nutrition = profileState.nutrition;
  const unitSystem = profileState.unitSystem || 'imperial';
  const smartwaterOz = nutrition.smartwaterAlkalineOz ?? nutrition.alkalineWaterOz ?? 0;
  const hydration = calculateHydrationSummary(nutrition.tapWaterOz, smartwaterOz);
  const seasoningStats = calculateSeasoningSodium(profileState.customSeasoning);
  const whtr = calculateWHtR(profileState.metrics.waistCm, profileState.metrics.heightCm);

  const [editingSeasoning, setEditingSeasoning] = useState(false);
  const [seasoningName, setSeasoningName] = useState(profileState.customSeasoning.name);
  const [seasoningRatioStr, setSeasoningRatioStr] = useState(profileState.customSeasoning.ratioString);

  useEffect(() => {
    setSeasoningName(profileState.customSeasoning.name);
    setSeasoningRatioStr(profileState.customSeasoning.ratioString);
    setEditingSeasoning(false);
  }, [profileState.slotId, profileState.customSeasoning.name, profileState.customSeasoning.ratioString]);

  const addTapWater = (oz: number) => {
    onUpdateState({
      ...profileState,
      nutrition: {
        ...nutrition,
        tapWaterOz: Math.max(0, nutrition.tapWaterOz + oz),
      },
    });
  };

  const addSmartwater = (oz: number) => {
    const next = Math.max(0, smartwaterOz + oz);
    onUpdateState({
      ...profileState,
      nutrition: {
        ...nutrition,
        smartwaterAlkalineOz: next,
        alkalineWaterOz: next,
      },
    });
  };

  const resetHydration = () => {
    onUpdateState({
      ...profileState,
      nutrition: {
        ...nutrition,
        tapWaterOz: 0,
        smartwaterAlkalineOz: 0,
        alkalineWaterOz: 0,
      },
    });
  };

  const handleUpdateNutrition = (field: 'calories' | 'proteinG' | 'carbsG' | 'fatsG' | 'sodiumMg', value: number) => {
    onUpdateState({
      ...profileState,
      nutrition: {
        ...nutrition,
        [field]: Math.max(0, value),
      },
    });
  };

  const handleSaveSeasoning = () => {
    const parts = seasoningRatioStr.split(':').map(Number);
    const updatedBlend: CustomSeasoningRatio = {
      name: seasoningName.trim() || 'Custom Mineral Blend',
      ratioString: seasoningRatioStr.trim() || '3:1:1:1',
      components: [
        { name: 'Potassium Chloride Salt Alternative', parts: parts[0] || 3, sodiumPerGramMg: 0 },
        { name: 'Pink Himalayan / Mineral Salt', parts: parts[1] || 1, sodiumPerGramMg: 368 },
        { name: 'Pure Garlic Powder', parts: parts[2] || 1, sodiumPerGramMg: 1 },
        { name: 'Dried Garden Herbs & Onion', parts: parts[3] || 1, sodiumPerGramMg: 2 },
      ],
    };
    onUpdateState({
      ...profileState,
      customSeasoning: updatedBlend,
    });
    setEditingSeasoning(false);
  };

  const sodiumStatus =
    nutrition.sodiumMg > 2300
      ? { label: 'Above daily cap', tone: 'text-rose-400' }
      : nutrition.sodiumMg > 1500
      ? { label: 'Moderate', tone: 'text-amber-400' }
      : { label: 'Optimal', tone: 'text-emerald-400' };

  return (
    <div className="space-y-6">
      {/* Quiet Governance Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.07]">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Waking-Day Fuel &amp; Hydration</h2>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            Non-Commercial ${NON_COMMERCIAL_USD} · Scripture W_phys {W_PHYS.toFixed(1)} · Tol &le; {INTERNAL_CLOSURE_TOL} · Invariant &ge; {LOOP_INVARIANT_MIN}
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
          {profileState.templateId === '00000000' ? 'Default Profile' : 'Active Profile'} · {unitSystem === 'imperial' ? 'Imperial' : 'Metric'}
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-4">
          <p className="text-xs text-slate-400">Total Hydration</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">
            {formatFluid(hydration.totalOz, unitSystem)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {hydration.totalLiters} L · {hydration.status}
          </p>
        </div>

        <div className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-4">
          <p className="text-xs text-slate-400">Waking-Day Energy</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">
            {nutrition.calories.toLocaleString()} <span className="text-sm font-medium text-slate-400">kcal</span>
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {nutrition.proteinG}g P · {nutrition.carbsG}g C · {nutrition.fatsG}g F
          </p>
        </div>

        <div className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-4">
          <p className="text-xs text-slate-400">Sodium Intake</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">
            {nutrition.sodiumMg.toLocaleString()} <span className="text-sm font-medium text-slate-400">mg</span>
          </p>
          <p className={`text-xs mt-1 font-medium ${sodiumStatus.tone}`}>
            {sodiumStatus.label} · cap 2,300 mg
          </p>
        </div>

        <div className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-4">
          <p className="text-xs text-slate-400">Waist-to-Height (WHtR)</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1 tabular-nums">
            {whtr.ratio.toFixed(3)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {whtr.healthy ? 'Healthy (< 0.500)' : 'Elevated (≥ 0.500)'}
          </p>
        </div>
      </div>

      {/* Main 2-Column Workspace: Dual-Source Hydration + Fuel & Sodium */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Dual-Source Hydration Card: Tap Water vs. Smartwater Alkaline */}
        <section className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-400" />
                  Hydration Split
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tap Water vs. Smartwater Alkaline · Goal {unitSystem === 'imperial' ? '96 oz' : `${ozToMl(96)} mL`}
                </p>
              </div>
              <button
                onClick={resetHydration}
                aria-label="Reset day hydration"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Dual-source split bar */}
            <div className="space-y-2">
              <div className="h-3 w-full rounded-full bg-white/[0.06] overflow-hidden flex">
                {hydration.totalOz > 0 && (
                  <>
                    <div
                      style={{ width: `${Math.min(100, (nutrition.tapWaterOz / 96) * 100)}%` }}
                      className="bg-sky-400 h-full transition-all duration-200"
                      title={`Tap Water: ${formatFluid(nutrition.tapWaterOz, unitSystem)}`}
                    />
                    <div
                      style={{ width: `${Math.min(100, (smartwaterOz / 96) * 100)}%` }}
                      className="bg-indigo-400 h-full transition-all duration-200"
                      title={`Smartwater Alkaline: ${formatFluid(smartwaterOz, unitSystem)}`}
                    />
                  </>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                <span>
                  <span className="inline-block w-2 h-2 rounded-sm bg-sky-400 mr-1.5 align-middle" />
                  Tap Water: <strong className="text-slate-100">{formatFluid(nutrition.tapWaterOz, unitSystem)}</strong> ({hydration.tapPercent}%)
                </span>
                <span>
                  <span className="inline-block w-2 h-2 rounded-sm bg-indigo-400 mr-1.5 align-middle" />
                  Smartwater: <strong className="text-slate-100">{formatFluid(smartwaterOz, unitSystem)}</strong> ({hydration.smartwaterPercent}%)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Add Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/[0.06]">
            <button
              onClick={() => addTapWater(8)}
              className="flex items-center justify-center gap-1 py-2.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-sky-500/15 text-xs font-medium text-slate-200 hover:text-sky-200 border border-white/[0.07] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              {unitSystem === 'imperial' ? '8 oz Tap' : `${ozToMl(8)} mL`}
            </button>
            <button
              onClick={() => addTapWater(16)}
              className="flex items-center justify-center gap-1 py-2.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-sky-500/15 text-xs font-medium text-slate-200 hover:text-sky-200 border border-white/[0.07] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              {unitSystem === 'imperial' ? '16 oz Tap' : `${ozToMl(16)} mL`}
            </button>
            <button
              onClick={() => addSmartwater(16.9)}
              className="flex items-center justify-center gap-1 py-2.5 px-2.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-medium text-indigo-200 border border-indigo-400/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-indigo-300" />
              16.9 oz SW
            </button>
            <button
              onClick={() => addSmartwater(33.8)}
              className="flex items-center justify-center gap-1 py-2.5 px-2.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-medium text-indigo-200 border border-indigo-400/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-indigo-300" />
              1L Smartwater
            </button>
          </div>
        </section>

        {/* Waking-Day Macros & Sodium Log */}
        <section className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                Fuel &amp; Sodium Log
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily waking-window intake and mineral balance
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {([
                { id: 'cal-input', label: 'Calories', field: 'calories', val: nutrition.calories, suffix: 'kcal' },
                { id: 'pro-input', label: 'Protein', field: 'proteinG', val: nutrition.proteinG, suffix: 'g' },
                { id: 'carb-input', label: 'Carbs', field: 'carbsG', val: nutrition.carbsG, suffix: 'g' },
                { id: 'fat-input', label: 'Fats', field: 'fatsG', val: nutrition.fatsG, suffix: 'g' },
              ] as const).map((item) => (
                <div key={item.id}>
                  <label htmlFor={item.id} className="text-[11px] text-slate-400 block mb-1">
                    {item.label} ({item.suffix})
                  </label>
                  <input
                    id={item.id}
                    type="number"
                    min="0"
                    value={item.val || ''}
                    placeholder="0"
                    onChange={(e) => handleUpdateNutrition(item.field, Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.08] text-sm font-semibold text-white tabular-nums focus:outline-none focus:border-sky-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sodium-slider" className="text-slate-300 font-medium">
                Sodium Intake
              </label>
              <span className="font-mono font-semibold text-amber-300 tabular-nums">
                {nutrition.sodiumMg} mg / 2,300 mg
              </span>
            </div>
            <input
              id="sodium-slider"
              type="range"
              min="0"
              max="3500"
              step="50"
              value={nutrition.sodiumMg}
              onChange={(e) => handleUpdateNutrition('sodiumMg', Number(e.target.value))}
              aria-label="Adjust sodium intake in milligrams"
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span>Heart target &lt; 1,500 mg</span>
              <span className={sodiumStatus.tone}>{sodiumStatus.label}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Secondary Row: Seasoning Ratio & Baseline Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Custom Multi-Salt Seasoning Ratio */}
        <section className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">Custom Seasoning Blend</h3>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {profileState.customSeasoning.name} · Ratio {profileState.customSeasoning.ratioString} · ~{seasoningStats.averageSodiumPerGram} mg/g (-{seasoningStats.reductionPercentage}% vs salt)
              </p>
            </div>
            <button
              onClick={() => setEditingSeasoning((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-sky-300 hover:bg-white/[0.05] transition-colors cursor-pointer shrink-0"
            >
              {editingSeasoning ? 'Cancel' : 'Edit Ratio'}
            </button>
          </div>

          {editingSeasoning ? (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="blend-name" className="text-[11px] text-slate-400 block mb-1">Blend Name</label>
                  <input
                    id="blend-name"
                    type="text"
                    value={seasoningName}
                    onChange={(e) => setSeasoningName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label htmlFor="blend-ratio" className="text-[11px] text-slate-400 block mb-1">Ratio (e.g. 3:1:1:1)</label>
                  <input
                    id="blend-ratio"
                    type="text"
                    value={seasoningRatioStr}
                    onChange={(e) => setSeasoningRatioStr(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              <button
                onClick={handleSaveSeasoning}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
              >
                Save Blend Ratio
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {profileState.customSeasoning.components.map((comp, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{comp.name}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {comp.parts} {comp.parts === 1 ? 'part' : 'parts'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Physical Baseline Summary */}
        <section className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">Physical Baseline Snapshot</h3>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">
                  live_with_god_physical_baseline/core_iteration_1
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('physical')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-sky-300 hover:bg-white/[0.05] transition-colors cursor-pointer shrink-0"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-left">
              <div>
                <p className="text-[11px] text-slate-400">Height</p>
                <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                  {formatHeight(profileState.metrics.heightCm, unitSystem)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Waist</p>
                <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                  {formatWaist(profileState.metrics.waistCm, unitSystem)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Suit Chest / Sleeve</p>
                <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                  {profileState.metrics.suit.chestInches}&quot; / {profileState.metrics.suit.sleeveInches}&quot;
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
            <span>Strict WHtR Protocol</span>
            <button
              onClick={() => onNavigateTab('devices')}
              className="text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
            >
              {profileState.deviceSnapshots?.length || 0} device snapshots →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
