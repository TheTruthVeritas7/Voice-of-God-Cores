/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { StudyNote } from '../types/scripture';
import {
  DailyPrayerRecord,
  syncDailyPrayerToCloud,
  loadDailyPrayersFromCloud
} from '../services/cloudSync';

export type PrayerNotesTab = 'notepad' | 'prayers' | 'bookmarks';

export interface SharedPrayerNotesState {
  activeTab: PrayerNotesTab;
  setActiveTab: (tab: PrayerNotesTab) => void;
  newNoteTitle: string;
  setNewNoteTitle: (val: string) => void;
  newNoteTag: string;
  setNewNoteTag: (val: string) => void;
  newNoteText: string;
  setNewNoteText: (val: string) => void;
  saveSuccess: boolean;
  dailyPrayers: DailyPrayerRecord[];
  slotInputs: Record<string, string>;
  setSlotInput: (slotId: string, val: string) => void;
  slotSaving: Record<string, boolean>;
  copiedSlotId: string | null;
  handleSaveNote: (e: React.FormEvent) => void;
  handleSaveSlotPrayer: (slotId: 'morning' | 'midday' | 'pre_bed', slotName: string) => Promise<void>;
  handleCopyOpeningPrayer: (slotId: string, prayer: string) => void;
  handleExportNotes: () => void;
}

/**
 * Single shared Prayer Notes & 3-Slot Daily Prayers state store so both left and right
 * mirrored Prayer Notes rails share identical live drafts, tabs, notes, daily prayers,
 * and controls synced under users/{uid}/dailyPrayers with localStorage fallback.
 */
export function useSharedPrayerNotes(
  isOpen: boolean,
  currentUser: User | null,
  notes: StudyNote[],
  onAddNote: (title: string, text: string) => void
): SharedPrayerNotesState {
  const [activeTab, setActiveTab] = useState<PrayerNotesTab>('notepad');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteTag, setNewNoteTag] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [dailyPrayers, setDailyPrayers] = useState<DailyPrayerRecord[]>([]);
  const [slotInputs, setSlotInputs] = useState<Record<string, string>>({});
  const [slotSaving, setSlotSaving] = useState<Record<string, boolean>>({});
  const [copiedSlotId, setCopiedSlotId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    loadDailyPrayersFromCloud().then((records) => {
      if (!active) return;
      setDailyPrayers(records);
      setSlotInputs((prev) => {
        const next: Record<string, string> = { ...prev };
        records.forEach((r) => {
          if (!next[r.slotId]) {
            next[r.slotId] = r.prayerText;
          }
        });
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [isOpen, currentUser]);

  const setSlotInput = useCallback((slotId: string, val: string) => {
    setSlotInputs((prev) => ({ ...prev, [slotId]: val }));
  }, []);

  const handleSaveSlotPrayer = useCallback(
    async (slotId: 'morning' | 'midday' | 'pre_bed', slotName: string) => {
      const text = slotInputs[slotId]?.trim() || '';
      if (!text) return;
      setSlotSaving((prev) => ({ ...prev, [slotId]: true }));
      const today = new Date().toISOString().split('T')[0];
      const record: DailyPrayerRecord = {
        id: `${slotId}-${today}`,
        slotId,
        name: slotName,
        date: today,
        reflectionText: text,
        prayerText: text,
        completed: true,
        timestamp: Date.now()
      };
      try {
        await syncDailyPrayerToCloud(record);
        setDailyPrayers((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } finally {
        setSlotSaving((prev) => ({ ...prev, [slotId]: false }));
      }
    },
    [slotInputs]
  );

  const handleCopyOpeningPrayer = useCallback((slotId: string, prayer: string) => {
    setSlotInputs((prev) => ({
      ...prev,
      [slotId]: prev[slotId] ? `${prev[slotId]}\n\n${prayer}` : prayer
    }));
    setCopiedSlotId(slotId);
    setTimeout(() => setCopiedSlotId(null), 2000);
  }, []);

  const handleSaveNote = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!newNoteText.trim()) return;
      const fullTitle = newNoteTag.trim()
        ? `${newNoteTitle.trim() || 'Scripture Reflection'} [${newNoteTag.trim()}]`
        : newNoteTitle.trim() || 'Prayer Note';
      onAddNote(fullTitle, newNoteText.trim());
      setNewNoteTitle('');
      setNewNoteTag('');
      setNewNoteText('');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    },
    [newNoteTitle, newNoteTag, newNoteText, onAddNote]
  );

  const handleExportNotes = useCallback(() => {
    const textContent = notes
      .map(
        (n) =>
          `=== ${n.title} ===\nDate: ${new Date(n.timestamp).toLocaleString()}\n\n${n.text}\n\n----------------------------------------\n`
      )
      .join('\n');
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Prayer_Notes_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }, [notes]);

  return {
    activeTab,
    setActiveTab,
    newNoteTitle,
    setNewNoteTitle,
    newNoteTag,
    setNewNoteTag,
    newNoteText,
    setNewNoteText,
    saveSuccess,
    dailyPrayers,
    slotInputs,
    setSlotInput,
    slotSaving,
    copiedSlotId,
    handleSaveNote,
    handleSaveSlotPrayer,
    handleCopyOpeningPrayer,
    handleExportNotes
  };
}
