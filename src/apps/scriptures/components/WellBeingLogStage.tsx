/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Activity,
  Clock,
  Heart,
  Calendar,
  Lock,
  Plus,
  Trash2,
  CheckCircle2,
  Sunrise,
  Sun,
  Moon,
  Coffee,
  Users
} from 'lucide-react';
import {
  DailyStudySlot,
  UserDailyScheduleConfig,
  SeedSlotsConfig
} from '../types/traditions';
import { DAILY_STUDY_SLOTS } from '../data/traditionsData';

interface WellBeingLogStageProps {
  scheduleConfig: UserDailyScheduleConfig;
  onUpdateScheduleConfig: (cfg: UserDailyScheduleConfig) => void;
  seedSlots: SeedSlotsConfig;
  onUpdateSeedSlots: (slots: SeedSlotsConfig) => void;
}

interface ReflectionEntry {
  id: string;
  timestamp: number;
  slot: string;
  text: string;
}

export const WellBeingLogStage: React.FC<WellBeingLogStageProps> = ({
  scheduleConfig,
  onUpdateScheduleConfig,
  seedSlots,
  onUpdateSeedSlots
}) => {
  const [activeSlotTab, setActiveSlotTab] = useState<'morning' | 'midday' | 'pre_bed'>('morning');
  const [reflectionText, setReflectionText] = useState<string>('');
  const [reflections, setReflections] = useState<ReflectionEntry[]>([
    {
      id: 'demo-1',
      timestamp: Date.now() - 3600000 * 2,
      slot: 'Morning Devotional',
      text: 'Meditated on the Primordial Light (Genesis 1). Dedicated today’s labor to honest service and righteousness in Christ.'
    }
  ]);

  // Seed slot drafts
  const [primarySeedDraft, setPrimarySeedDraft] = useState<string>(seedSlots.primarySeed || '00000000');
  const [secSeed1Draft, setSecSeed1Draft] = useState<string>(seedSlots.secondarySeed1 || '00000000');
  const [secSeed2Draft, setSecSeed2Draft] = useState<string>(seedSlots.secondarySeed2 || '00000000');
  const [templateDateDraft, setTemplateDateDraft] = useState<string>(seedSlots.templateDate || '00/00/0000');
  const [seedSaveMessage, setSeedSaveMessage] = useState<string>('');

  const handleSaveSeedSlots = () => {
    onUpdateSeedSlots({
      primarySeed: primarySeedDraft.trim() || '00000000',
      secondarySeed1: secSeed1Draft.trim() || '00000000',
      secondarySeed2: secSeed2Draft.trim() || '00000000',
      templateDate: templateDateDraft.trim() || '00/00/0000'
    });
    setSeedSaveMessage('Seed slots updated in local client memory.');
    setTimeout(() => setSeedSaveMessage(''), 3000);
  };

  const handleAddReflection = () => {
    if (!reflectionText.trim()) return;
    const currentSlotObj = DAILY_STUDY_SLOTS.find((s) => s.id === activeSlotTab);
    const newEntry: ReflectionEntry = {
      id: `ref-${Date.now()}`,
      timestamp: Date.now(),
      slot: currentSlotObj?.name || 'Daily Reflection',
      text: reflectionText.trim()
    };
    setReflections([newEntry, ...reflections]);
    setReflectionText('');
  };

  const handleDeleteReflection = (id: string) => {
    setReflections(reflections.filter((r) => r.id !== id));
  };

  const currentSlotData =
    DAILY_STUDY_SLOTS.find((s) => s.id === activeSlotTab) || DAILY_STUDY_SLOTS[0];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 7 • Well-Being & Spiritual Log
          </span>
          <span className="text-xs text-stone-400 font-mono">
            Meal-Anchored Schedule & Client-Isolated Seed Slots
          </span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          Daily Well-Being, Spiritual Rhythms & Seed Slots
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          Ground your waking day in sacred meditation anchored around morning, midday, and bedtime.
          The evening family dinner window is deliberately kept open for fellowship.
        </p>
      </div>

      {/* Preset-Free Seed Slots (Capped at 3 slots) */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              Preset-Free Client Seed Slots (Max 3 Slots)
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[11px] border border-emerald-500/30">
            Strictly Isolated in Client State
          </span>
        </div>

        <p className="text-xs text-stone-300 leading-relaxed">
          Shared public templates default to preset-free zeroes (00000000 / 00/00/0000). Your individual
          seed slots remain isolated strictly in your browser and are capped at 3 slots (primary seed + 2 secondary slots).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-mono text-stone-400 text-[11px]">Primary Seed Slot (default: 00000000)</label>
            <input
              type="text"
              value={primarySeedDraft}
              onChange={(e) => setPrimarySeedDraft(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0D1117] border border-[#30363D] font-mono text-[#D4AF37] focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-stone-400 text-[11px]">Template Date (default: 00/00/0000)</label>
            <input
              type="text"
              value={templateDateDraft}
              onChange={(e) => setTemplateDateDraft(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0D1117] border border-[#30363D] font-mono text-stone-300 focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-stone-400 text-[11px]">Secondary Seed Slot 1 (default: 00000000)</label>
            <input
              type="text"
              value={secSeed1Draft}
              onChange={(e) => setSecSeed1Draft(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0D1117] border border-[#30363D] font-mono text-stone-300 focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-stone-400 text-[11px]">Secondary Seed Slot 2 (default: 00000000)</label>
            <input
              type="text"
              value={secSeed2Draft}
              onChange={(e) => setSecSeed2Draft(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0D1117] border border-[#30363D] font-mono text-stone-300 focus:outline-hidden"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] font-mono text-emerald-400">
            {seedSaveMessage}
          </span>
          <button
            onClick={handleSaveSeedSlots}
            className="px-4 py-2 rounded-xl bg-[#DC143C] text-white text-xs font-semibold hover:bg-[#b01030] cursor-pointer"
          >
            Save Seed Slots
          </button>
        </div>
      </div>

      {/* 3 Meal-Anchored Daily Study Schedule */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              3 Meal-Anchored Daily Study Slots
            </h3>
          </div>
          <span className="text-xs text-stone-400 font-mono">3 Daily Slots</span>
        </div>

        {/* Protected Family Dinner Notice */}
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
          <Users className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Protected Family & Community Dinner Window:</strong> The evening dinner slot
            (17:30 - 20:00) has NO scheduled scripture study. It is intentionally preserved for family fellowship,
            neighborly hospitality, and community love in alignment with Christ.
          </p>
        </div>

        {/* 3 Slot Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DAILY_STUDY_SLOTS.map((slot) => {
            const isSelected = activeSlotTab === slot.id;
            return (
              <button
                key={slot.id}
                onClick={() => setActiveSlotTab(slot.id)}
                className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0D1117] border-[#D4AF37] ring-1 ring-[#D4AF37]/50 shadow-md'
                    : 'bg-[#0D1117]/60 border-[#30363D] hover:border-stone-500'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] mb-1">
                  {slot.id === 'morning' && <Sunrise className="w-4 h-4 text-amber-400" />}
                  {slot.id === 'midday' && <Sun className="w-4 h-4 text-amber-300" />}
                  {slot.id === 'pre_bed' && <Moon className="w-4 h-4 text-indigo-400" />}
                  <span>{slot.slotLabel}</span>
                </div>
                <div className="text-[11px] text-stone-300 font-medium">
                  {slot.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Slot Details */}
        <div className="p-4 rounded-2xl bg-[#0D1117] border border-[#30363D] space-y-3 text-xs">
          <div className="flex items-center justify-between text-stone-400 font-mono text-[11px]">
            <span>{currentSlotData.windowDescription}</span>
            <span className="text-[#D4AF37] font-semibold">{currentSlotData.scriptureTheme}</span>
          </div>

          <div className="space-y-1">
            <span className="font-bold text-stone-300 uppercase tracking-wider text-[10px]">
              Opening Prayer:
            </span>
            <p className="font-scripture italic text-stone-200 text-xs sm:text-sm leading-relaxed p-3 rounded-xl bg-[#161B22] border border-[#30363D]">
              "{currentSlotData.openingPrayer}"
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-bold text-stone-300 uppercase tracking-wider text-[10px]">
              Scripture Denotations:
            </span>
            <ul className="space-y-1 text-stone-300">
              {currentSlotData.scriptureDenotations.map((d, i) => (
                <li key={i} className="flex items-center gap-1.5 font-mono text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Spiritual Reflection Journal */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#DC143C]" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              Spiritual Journal & Examen of Conscience
            </h3>
          </div>
          <span className="text-xs text-stone-400 font-mono">{reflections.length} Entries</span>
        </div>

        <div className="space-y-2">
          <textarea
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Record your daily gratitude, prayer concerns, or study insights..."
            rows={3}
            className="w-full p-3 rounded-2xl bg-[#0D1117] border border-[#30363D] text-xs sm:text-sm text-[#F0F6FC] placeholder-stone-600 focus:outline-hidden font-ui"
          />

          <div className="flex items-center justify-end">
            <button
              onClick={handleAddReflection}
              disabled={!reflectionText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC143C] text-white text-xs font-semibold hover:bg-[#b01030] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save Journal Entry</span>
            </button>
          </div>
        </div>

        {/* Reflection History List */}
        <div className="space-y-2.5 pt-2">
          {reflections.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-2xl bg-[#0D1117] border border-[#30363D] flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[#D4AF37] font-bold text-[11px]">{r.slot}</span>
                  <span className="text-stone-500 font-mono text-[10px]">
                    {new Date(r.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-stone-200 leading-relaxed">{r.text}</p>
              </div>

              <button
                onClick={() => handleDeleteReflection(r.id)}
                className="p-1 text-stone-500 hover:text-rose-400 cursor-pointer"
                title="Delete entry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
