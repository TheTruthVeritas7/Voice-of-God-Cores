import React, { useState } from 'react';
import { Activity, CheckCircle, ChevronRight, Database, Plus, Ruler, Sliders, Trash2, X } from 'lucide-react';
import { ActivityLogEntry, ProfileSlotState } from '../utils/storageAndSync';
import {
  calculateCompendiumEnergy,
  calculateWHtR,
  COMPENDIUM_ACTIVITIES,
  getNHANESWaistPercentile,
  ANSUR_II_PROFILES,
} from '../utils/fitnessMetrics';
import { CORE_ITERATION_1_BASELINE } from '../data/baselineCoreIteration1';
import {
  cmToInches,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  UnitSystem,
} from '../utils/unitConversions';

interface PhysicalBaselineViewProps {
  profileState: ProfileSlotState;
  onUpdateState: (newState: ProfileSlotState) => void;
  onToggleUnitSystem?: () => void;
}

export const PhysicalBaselineView: React.FC<PhysicalBaselineViewProps> = ({
  profileState,
  onUpdateState,
  onToggleUnitSystem,
}) => {
  const metrics = profileState.metrics;
  const unitSystem: UnitSystem = profileState.unitSystem || 'imperial';
  const whtr = calculateWHtR(metrics.waistCm, metrics.heightCm);
  const nhanesPercentile = getNHANESWaistPercentile(metrics.waistCm);

  // Drawer state for Stature, Measures, and Suit Tailoring
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Compendium Activity Logger State
  const [selectedActivityId, setSelectedActivityId] = useState(COMPENDIUM_ACTIVITIES[0].id);
  const [durationMinutes, setDurationMinutes] = useState(30);

  const selectedActivity = COMPENDIUM_ACTIVITIES.find(a => a.id === selectedActivityId) || COMPENDIUM_ACTIVITIES[0];
  const calculatedKcal = calculateCompendiumEnergy(selectedActivity.met, metrics.weightKg, durationMinutes);

  const handleUpdateMetricCm = (field: 'heightCm' | 'waistCm', val: number) => {
    onUpdateState({
      ...profileState,
      metrics: {
        ...metrics,
        [field]: Math.max(0, val),
        lastUpdated: new Date().toISOString(),
      },
    });
  };

  const handleUpdateMetricInches = (field: 'heightCm' | 'waistCm', valInches: number) => {
    const valCm = inchesToCm(valInches);
    handleUpdateMetricCm(field, valCm);
  };

  const handleUpdateWeightKg = (valKg: number) => {
    onUpdateState({
      ...profileState,
      metrics: {
        ...metrics,
        weightKg: Math.max(0, valKg),
        lastUpdated: new Date().toISOString(),
      },
    });
  };

  const handleUpdateWeightLbs = (valLbs: number) => {
    const valKg = lbsToKg(valLbs);
    handleUpdateWeightKg(valKg);
  };

  const handleUpdateSuit = (field: keyof typeof metrics.suit, valInches: number) => {
    onUpdateState({
      ...profileState,
      metrics: {
        ...metrics,
        suit: {
          ...metrics.suit,
          [field]: Math.max(0, valInches),
        },
        lastUpdated: new Date().toISOString(),
      },
    });
  };

  const handleLogActivity = () => {
    const newEntry: ActivityLogEntry = {
      id: Date.now().toString(),
      activityId: selectedActivity.id,
      description: selectedActivity.description,
      met: selectedActivity.met,
      durationMinutes,
      caloriesBurned: calculatedKcal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onUpdateState({
      ...profileState,
      activityLogs: [newEntry, ...profileState.activityLogs],
    });
  };

  const handleDeleteActivity = (id: string) => {
    onUpdateState({
      ...profileState,
      activityLogs: profileState.activityLogs.filter(a => a.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      {/* Schema Verification & Baseline Document Header */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/20 text-sky-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Physical Baseline Core</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-slate-700">
                  {CORE_ITERATION_1_BASELINE.schemaVersion}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Connected: <code className="text-slate-300 font-mono">live_with_god_physical_baseline/core_iteration_1</code> • {CORE_ITERATION_1_BASELINE.dbSchemaVersion}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {/* Inline Unit Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 shrink-0">
              <button
                onClick={() => {
                  if (unitSystem !== 'imperial' && onToggleUnitSystem) onToggleUnitSystem();
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer whitespace-nowrap ${
                  unitSystem === 'imperial'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Imperial
              </button>
              <button
                onClick={() => {
                  if (unitSystem !== 'metric' && onToggleUnitSystem) onToggleUnitSystem();
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer whitespace-nowrap ${
                  unitSystem === 'metric'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Metric
              </button>
            </div>

            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 whitespace-nowrap">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" /> WHtR Only Protocol
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Anthropometrics & Waist-to-Height Ratio (WHtR) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drawer-Backed Core Anthropometrics Summary Card */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-sky-400" />
                <div>
                  <h3 className="text-base font-bold text-white">Body Measures &amp; Tailoring</h3>
                  <p className="text-[11px] text-slate-400">Drawer-backed stature, waist, weight &amp; suit specs</p>
                </div>
              </div>
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition cursor-pointer shadow-sm"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Edit Measures</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">Height</span>
                <p className="text-base font-bold text-white mt-0.5">
                  {unitSystem === 'imperial' ? `${cmToInches(metrics.heightCm)} in` : `${metrics.heightCm} cm`}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  {unitSystem === 'imperial' ? `${metrics.heightCm} cm` : `${cmToInches(metrics.heightCm)} in`}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">Waist</span>
                <p className="text-base font-bold text-white mt-0.5">
                  {unitSystem === 'imperial' ? `${cmToInches(metrics.waistCm)} in` : `${metrics.waistCm} cm`}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  {unitSystem === 'imperial' ? `${metrics.waistCm} cm` : `${cmToInches(metrics.waistCm)} in`}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">Weight</span>
                <p className="text-base font-bold text-white mt-0.5">
                  {unitSystem === 'imperial' ? `${kgToLbs(metrics.weightKg)} lbs` : `${metrics.weightKg} kg`}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  {unitSystem === 'imperial' ? `${metrics.weightKg} kg` : `${kgToLbs(metrics.weightKg)} lbs`}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Suit &amp; Tailoring Profile</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  {unitSystem === 'imperial' ? 'Inches' : 'cm'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
                {[
                  { label: 'Chest', val: metrics.suit.chestInches },
                  { label: 'Sleeve', val: metrics.suit.sleeveInches },
                  { label: 'Inseam', val: metrics.suit.inseamInches },
                  { label: 'Neck', val: metrics.suit.neckInches },
                  { label: 'Waist', val: metrics.suit.waistInches },
                ].map((item) => (
                  <div key={item.label} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{item.label}</span>
                    <span className="font-bold text-slate-100">
                      {unitSystem === 'imperial' ? `${item.val}"` : `${inchesToCm(item.val)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-800/70">
            <span>Bound to physical_fitness_spectrum.json</span>
            <span className="font-mono text-sky-400/90">WHtR Only Protocol</span>
          </div>
        </div>

        {/* Slide-Over Measurement & Tailoring Drawer */}
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
            <div className="w-full max-w-md bg-[#0f1626] border-l border-slate-800 h-full shadow-2xl flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-400/20 text-sky-400">
                    <Ruler className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Edit Physical Baseline Measures</h3>
                    <p className="text-[11px] text-slate-400">core_iteration_1 • WHtR &amp; Tailoring</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close measurements drawer"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {onToggleUnitSystem && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-xs font-semibold text-slate-300">Unit System</span>
                    <div className="flex items-center p-1 rounded-lg bg-slate-950 border border-slate-800">
                      <button
                        onClick={() => { if (unitSystem !== 'imperial') onToggleUnitSystem(); }}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                          unitSystem === 'imperial' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Imperial
                      </button>
                      <button
                        onClick={() => { if (unitSystem !== 'metric') onToggleUnitSystem(); }}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                          unitSystem === 'metric' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Metric
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Core Stature &amp; Mass</h4>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <label htmlFor="height-input" className="text-[11px] text-slate-400 block">
                        Height ({unitSystem === 'imperial' ? 'in' : 'cm'})
                      </label>
                      {unitSystem === 'imperial' ? (
                        <input
                          id="height-input"
                          type="number"
                          step="0.5"
                          value={cmToInches(metrics.heightCm)}
                          onChange={(e) => handleUpdateMetricInches('heightCm', Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      ) : (
                        <input
                          id="height-input"
                          type="number"
                          min="100"
                          max="250"
                          value={metrics.heightCm}
                          onChange={(e) => handleUpdateMetricCm('heightCm', Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <label htmlFor="waist-input" className="text-[11px] text-slate-400 block">
                        Waist ({unitSystem === 'imperial' ? 'in' : 'cm'})
                      </label>
                      {unitSystem === 'imperial' ? (
                        <input
                          id="waist-input"
                          type="number"
                          step="0.5"
                          value={cmToInches(metrics.waistCm)}
                          onChange={(e) => handleUpdateMetricInches('waistCm', Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      ) : (
                        <input
                          id="waist-input"
                          type="number"
                          min="40"
                          max="200"
                          value={metrics.waistCm}
                          onChange={(e) => handleUpdateMetricCm('waistCm', Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <label htmlFor="weight-input" className="text-[11px] text-slate-400 block">
                        Weight ({unitSystem === 'imperial' ? 'lbs' : 'kg'})
                      </label>
                      {unitSystem === 'imperial' ? (
                        <input
                          id="weight-input"
                          type="number"
                          step="0.5"
                          value={kgToLbs(metrics.weightKg)}
                          onChange={(e) => handleUpdateWeightLbs(Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      ) : (
                        <input
                          id="weight-input"
                          type="number"
                          min="30"
                          max="300"
                          value={metrics.weightKg}
                          onChange={(e) => handleUpdateWeightKg(Number(e.target.value))}
                          className="w-full mt-1 bg-transparent text-base font-bold text-white focus:outline-none"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Suit &amp; Tailoring</h4>
                    <span className="text-[10px] text-slate-500">
                      {unitSystem === 'imperial' ? 'Inches' : 'Centimeters'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {([
                      { id: 'suit-chest', label: 'Chest', field: 'chestInches' },
                      { id: 'suit-sleeve', label: 'Sleeve', field: 'sleeveInches' },
                      { id: 'suit-inseam', label: 'Inseam', field: 'inseamInches' },
                      { id: 'suit-neck', label: 'Neck', field: 'neckInches' },
                      { id: 'suit-waist', label: 'Waist', field: 'waistInches' },
                    ] as const).map((item) => (
                      <div key={item.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <label htmlFor={item.id} className="text-[11px] text-slate-400 block">
                          {item.label} ({unitSystem === 'imperial' ? 'in' : 'cm'})
                        </label>
                        <input
                          id={item.id}
                          type="number"
                          step="0.5"
                          value={
                            unitSystem === 'imperial'
                              ? metrics.suit[item.field]
                              : inchesToCm(metrics.suit[item.field])
                          }
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            handleUpdateSuit(item.field, unitSystem === 'imperial' ? val : cmToInches(val));
                          }}
                          className="w-full mt-1 bg-transparent text-sm font-bold text-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-200/90">
                  Live WHtR preview: <strong className="font-mono text-emerald-300">{whtr.ratio}</strong> ({whtr.category}). Saved automatically to this profile slot.
                </div>
              </div>

              <div className="px-5 py-4 border-t border-slate-800">
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition cursor-pointer"
                >
                  Done &amp; Return to Baseline
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Waist-to-Height Ratio (WHtR) Deep Analysis */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Waist-to-Height Ratio (WHtR)</h3>
              <p className="text-xs text-slate-400">Cardiovascular &amp; central visceral risk standard</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-400">{whtr.ratio}</span>
              <p className="text-[10px] text-slate-400">Ideal &lt; 0.500</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Category Classification</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                whtr.healthy
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                  : 'bg-amber-950 text-amber-300 border border-amber-800/50'
              }`}>
                {whtr.category}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {whtr.explanation}
            </p>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
              <span>
                Target Healthy Waist Max:{' '}
                <strong className="text-white">
                  {unitSystem === 'imperial'
                    ? `${cmToInches(whtr.idealWaistMaxCm)} inches`
                    : `${whtr.idealWaistMaxCm} cm`}
                </strong>
              </span>
              {whtr.differenceToHealthyCm > 0 ? (
                <span className="text-amber-400">
                  +{unitSystem === 'imperial' ? `${cmToInches(whtr.differenceToHealthyCm)} in` : `${whtr.differenceToHealthyCm} cm`} above boundary
                </span>
              ) : (
                <span className="text-emerald-400">Within optimal health margin</span>
              )}
            </div>
          </div>

          {/* NHANES BMX_L Benchmark Comparison */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">CDC NHANES BMX_L Adult Waist Percentile:</span>
              <span className="font-semibold text-sky-400">{nhanesPercentile.label}</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>10th: {unitSystem === 'imperial' ? '30.1"' : '76.5cm'}</span>
              <span>Median (50th): {unitSystem === 'imperial' ? '37.1"' : '94.2cm'}</span>
              <span>90th: {unitSystem === 'imperial' ? '45.8"' : '116.3cm'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2024 Adult Compendium of Physical Activities Logger */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">2024 Adult Compendium MET Activity Tracker</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              1,114 activities across 22 headings (pacompendium.com) • Standard metabolic energy formula
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Energy Formula: </span>
            <span className="text-xs font-mono text-amber-300">MET × Weight(kg) × Duration(hr)</span>
          </div>
        </div>

        {/* Activity Logger Form */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2">
            <label htmlFor="compendium-select" className="text-xs text-slate-400 block mb-1">Select Physical Activity</label>
            <select
              id="compendium-select"
              value={selectedActivityId}
              onChange={(e) => setSelectedActivityId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
            >
              {COMPENDIUM_ACTIVITIES.map((act) => (
                <option key={act.id} value={act.id}>
                  [{act.category}] {act.description} (MET: {act.met})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="activity-duration" className="text-xs text-slate-400 block mb-1">Duration (Minutes)</label>
            <input
              id="activity-duration"
              type="number"
              min="5"
              max="360"
              step="5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none"
            />
          </div>

          <button
            onClick={handleLogActivity}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-slate-950 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Log {calculatedKcal} kcal
          </button>
        </div>

        {/* Activity Logs Table */}
        {profileState.activityLogs.length > 0 ? (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300">Recent Compendium Logs</h4>
            <div className="divide-y divide-slate-800/80 rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
              {profileState.activityLogs.map((log) => (
                <div key={log.id} className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white">{log.description}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {log.durationMinutes} mins • MET {log.met} • Logged at {log.timestamp}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-amber-400">+{log.caloriesBurned} kcal</span>
                    <button
                      onClick={() => handleDeleteActivity(log.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 transition cursor-pointer"
                      title="Delete log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-2">
            No activities logged yet. Select an activity above to track metabolic energy expenditure.
          </p>
        )}
      </div>

      {/* ANSUR II Reference Anthropometric Benchmarks */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-white">ANSUR II Reference Anthropometric Standards</h3>
        <p className="text-xs text-slate-400">
          U.S. Army Anthropometric Survey II anatomical percentiles ({unitSystem === 'imperial' ? 'inches' : 'cm'}):
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {ANSUR_II_PROFILES.map((profile, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
              <p className="font-semibold text-sky-300">{profile.name}</p>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] text-slate-400 pt-1">
                <span>Stature: {unitSystem === 'imperial' ? `${cmToInches(profile.statureCm)}"` : `${profile.statureCm}cm`}</span>
                <span>Chest: {unitSystem === 'imperial' ? `${cmToInches(profile.chestCm)}"` : `${profile.chestCm}cm`}</span>
                <span>Waist: {unitSystem === 'imperial' ? `${cmToInches(profile.waistCm)}"` : `${profile.waistCm}cm`}</span>
                <span>Sleeve: {unitSystem === 'imperial' ? `${cmToInches(profile.sleeveCm)}"` : `${profile.sleeveCm}cm`}</span>
                <span>Inseam: {unitSystem === 'imperial' ? `${cmToInches(profile.inseamCm)}"` : `${profile.inseamCm}cm`}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
