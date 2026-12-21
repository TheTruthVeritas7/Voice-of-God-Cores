/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DAILY_STUDY_SLOTS } from '../data/traditionsData';
import { DailyStudySlot, UserDailyScheduleConfig } from '../types/traditions';
import {
  Clock,
  Sunrise,
  Sun,
  Moon,
  Users,
  CheckCircle2,
  X,
  Coffee,
  Utensils,
  Heart,
  Sparkles,
  Calendar
} from 'lucide-react';

interface DailyScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSlotId: 'morning' | 'midday' | 'pre_bed';
  onSelectSlot: (slotId: 'morning' | 'midday' | 'pre_bed') => void;
  scheduleConfig: UserDailyScheduleConfig;
  onUpdateScheduleConfig: (config: UserDailyScheduleConfig) => void;
  onReadSlotScripture: (slot: DailyStudySlot) => void;
}

export const DailyScheduleModal: React.FC<DailyScheduleModalProps> = ({
  isOpen,
  onClose,
  activeSlotId,
  onSelectSlot,
  scheduleConfig,
  onUpdateScheduleConfig,
  onReadSlotScripture
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<'morning' | 'midday' | 'pre_bed'>(activeSlotId);
  const [showConfigDrawer, setShowConfigDrawer] = useState<boolean>(false);
  const [configDraft, setConfigDraft] = useState<UserDailyScheduleConfig>(scheduleConfig);

  if (!isOpen) return null;

  const currentSlot =
    DAILY_STUDY_SLOTS.find((s) => s.id === selectedSlotId) || DAILY_STUDY_SLOTS[0];

  const handleSaveConfig = () => {
    onUpdateScheduleConfig(configDraft);
    setShowConfigDrawer(false);
  };

  const getSlotIcon = (id: 'morning' | 'midday' | 'pre_bed') => {
    switch (id) {
      case 'morning':
        return <Sunrise className="w-5 h-5 text-amber-600" />;
      case 'midday':
        return <Sun className="w-5 h-5 text-amber-500" />;
      case 'pre_bed':
        return <Moon className="w-5 h-5 text-indigo-500" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/30 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-stone-50 via-white to-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                  Daily Bible Study Schedule
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                  Meal-Anchored
                </span>
              </div>
              <p className="font-ui text-xs text-stone-500">
                Three daily study slots anchored around your waking day, keeping dinner open for family & community.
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

        {/* Catch-Up / Gentle Pacing Banner */}
        <div className="bg-amber-50/80 px-4 py-2.5 border-b border-amber-200/70 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Low-Pressure Grace:</strong> If you are busy or sidetracked, never feel guilt.
              Scripture study is an oasis, not an obligation.
            </span>
          </div>
          <button
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            className="text-[11px] font-semibold text-[#8A0303] underline hover:text-[#6D0202] shrink-0 ml-2 cursor-pointer"
          >
            {showConfigDrawer ? 'Hide Schedule Setup' : 'Adjust Wake & Meal Times'}
          </button>
        </div>

        {/* Configuration Drawer */}
        {showConfigDrawer && (
          <div className="p-4 bg-stone-50 border-b border-stone-200 space-y-3 animate-in fade-in slide-in-from-top-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-title font-bold text-stone-800 uppercase tracking-wider text-[11px]">
                Preset-Free Routine Anchors
              </span>
              <span className="text-[11px] text-stone-500">
                No personal names or birthdates stored
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Wake Time</label>
                <input
                  type="time"
                  value={configDraft.wakeTime}
                  onChange={(e) => setConfigDraft({ ...configDraft, wakeTime: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Breakfast</label>
                <input
                  type="time"
                  value={configDraft.breakfastTime}
                  onChange={(e) => setConfigDraft({ ...configDraft, breakfastTime: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Lunch</label>
                <input
                  type="time"
                  value={configDraft.lunchTime}
                  onChange={(e) => setConfigDraft({ ...configDraft, lunchTime: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Dinner (Fellowship)</label>
                <input
                  type="time"
                  value={configDraft.dinnerTime}
                  onChange={(e) => setConfigDraft({ ...configDraft, dinnerTime: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Sleep Time</label>
                <input
                  type="time"
                  value={configDraft.sleepTime}
                  onChange={(e) => setConfigDraft({ ...configDraft, sleepTime: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#8A0303]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowConfigDrawer(false)}
                className="px-3 py-1 rounded-xl text-stone-600 hover:bg-stone-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfig}
                className="px-4 py-1 rounded-xl bg-[#8A0303] text-white font-semibold hover:bg-[#6D0202] cursor-pointer shadow-xs"
              >
                Save Times
              </button>
            </div>
          </div>
        )}

        {/* Three Slot Tabs */}
        <div className="p-3 sm:p-4 bg-stone-100 border-b border-stone-200 grid grid-cols-3 gap-2">
          {DAILY_STUDY_SLOTS.map((slot) => {
            const isSelected = slot.id === selectedSlotId;
            const isCurrentClockSlot = slot.id === activeSlotId;
            return (
              <button
                key={slot.id}
                onClick={() => {
                  setSelectedSlotId(slot.id);
                  onSelectSlot(slot.id);
                }}
                className={`p-2.5 sm:p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-white border-[#8A0303]/30 shadow-md text-[#8A0303] ring-1 ring-[#8A0303]/20'
                    : 'bg-white/60 hover:bg-white border-stone-200 text-stone-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {getSlotIcon(slot.id)}
                    <span className="font-bold text-xs sm:text-sm truncate">{slot.slotLabel}</span>
                  </div>
                  {isCurrentClockSlot && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                      Now
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-stone-500 truncate">{slot.windowDescription}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Slot Details */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono text-[#8A0303] uppercase font-bold tracking-wider">
                {currentSlot.anchorDetail}
              </span>
              <h3 className="font-title text-xl font-bold text-stone-900 mt-0.5">
                {currentSlot.name}
              </h3>
              <p className="font-ui text-xs text-stone-500 mt-0.5">
                Theme: <strong>{currentSlot.scriptureTheme}</strong>
              </p>
            </div>
            <button
              onClick={() => onReadSlotScripture(currentSlot)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8A0303] hover:bg-[#6D0202] text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors shrink-0"
            >
              <span>Begin Reading</span>
            </button>
          </div>

          {/* Opening Prayer Card */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
            <span className="font-title text-xs font-bold uppercase tracking-wider text-stone-700 block">
              Suggested Opening Prayer
            </span>
            <p className="font-scripture italic text-stone-800 text-xs sm:text-sm leading-relaxed">
              "{currentSlot.openingPrayer}"
            </p>
          </div>

          {/* Devotional Summary */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-1">
            <span className="font-title text-xs font-bold uppercase tracking-wider text-amber-900 block">
              Devotional Reflection
            </span>
            <p className="font-ui text-xs sm:text-sm text-amber-950 leading-relaxed">
              {currentSlot.devotionalSummary}
            </p>
          </div>

          {/* Scripture Denotations */}
          <div className="space-y-2">
            <span className="font-title text-xs font-bold uppercase tracking-wider text-stone-600 block">
              Denoted Scripture Readings
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentSlot.scriptureDenotations.map((ref, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-800 flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#8A0303] shrink-0" />
                  <span>{ref}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Family & Community Dinner Notice */}
          <div className="p-3 bg-stone-100 rounded-xl text-xs text-stone-600 flex items-center gap-2.5">
            <Users className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Dinner Window Protected:</strong> In accordance with wholesome fellowship, the
              dinner hour is deliberately kept unscheduled so you can freely break bread with family
              and community.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
