import React, { useState } from 'react';
import { User, Shield, X, Save, Check } from 'lucide-react';

interface PersonalSeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  seeds: [string, string, string];
  onSaveSeeds: (seeds: [string, string, string]) => void;
}

export const PersonalSeedModal: React.FC<PersonalSeedModalProps> = ({
  isOpen,
  onClose,
  seeds,
  onSaveSeeds,
}) => {
  const [draftSeeds, setDraftSeeds] = useState<[string, string, string]>(seeds);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSeeds(draftSeeds);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Personal Profile Seed Slots</h3>
              <p className="text-xs text-slate-400">Isolated strictly in user/client state • Never in shared public templates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-start space-x-2">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-400">Governance Rule:</span> Public shared templates remain strictly preset-free by default (ID: <code className="text-cyan-300">00000000</code>, Date: <code className="text-cyan-300">00/00/0000</code>). Any personal seed profiles (up to 3 total) are stored exclusively in your browser client storage.
            </div>
          </div>

          {[0, 1, 2].map((idx) => (
            <div key={idx} className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Personal Seed Slot #{idx + 1}</span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {draftSeeds[idx] ? 'Configured (Client Only)' : 'Unset / Preset-Free'}
                </span>
              </label>
              <input
                type="text"
                value={draftSeeds[idx]}
                onChange={(e) => {
                  const updated: [string, string, string] = [...draftSeeds];
                  updated[idx] = e.target.value;
                  setDraftSeeds(updated);
                }}
                placeholder={`Slot #${idx + 1} Identifier (e.g. SEED-ALPHA-0${idx + 1})`}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3.5 py-2 text-xs text-slate-200 font-mono placeholder:text-slate-600 focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            onClick={() => setDraftSeeds(['', '', ''])}
            className="text-xs text-slate-400 hover:text-rose-400 transition-colors"
          >
            Clear All Seeds (Reset to Default)
          </button>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors flex items-center space-x-1.5"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4 text-emerald-950" />
                  <span>Saved to Client</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Client Seeds</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
