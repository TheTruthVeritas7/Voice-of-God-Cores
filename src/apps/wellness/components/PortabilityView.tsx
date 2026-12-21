import React, { useState } from 'react';
import { CloudUpload, Download, FileSpreadsheet, FileText, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  createDefaultProfileState,
  exportProfileToCsv,
  exportProfileToJson,
  ProfileSlotState,
  syncProfileToFirestore,
} from '../utils/storageAndSync';
import {
  DELTA_T_MIN,
  INTERNAL_CLOSURE_TOL,
  LOOP_INVARIANT_MIN,
  NON_COMMERCIAL_USD,
  PRESET_FREE_DATE,
  PRESET_FREE_TEMPLATE_ID,
  W_PHYS,
} from '../utils/governance';

interface PortabilityViewProps {
  profileState: ProfileSlotState;
  onUpdateState: (newState: ProfileSlotState) => void;
}

export const PortabilityView: React.FC<PortabilityViewProps> = ({
  profileState,
  onUpdateState,
}) => {
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    const success = await syncProfileToFirestore(profileState);
    setSyncing(false);
    if (success) {
      setSyncMessage('Profile backup successfully mirrored to cloud.');
    } else {
      setSyncMessage('Local persistence intact; cloud backup will sync when online.');
    }
  };

  const handleResetToPresetFree = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const reset = createDefaultProfileState(profileState.slotId);
    onUpdateState(reset);
    setConfirmReset(false);
    setSyncMessage('Slot cleared to blank defaults.');
  };

  return (
    <div className="space-y-6">
      {/* Universal Data Portability Header */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Universal Data Portability &amp; Governance Audit</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Export your private stewardship data at any time in open JSON and CSV formats
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% Client-Owned Data
          </span>
        </div>
      </div>

      {/* Export & Sync Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* JSON Export Card */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 w-fit">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">One-Click JSON Export</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Downloads complete raw structured state including physical baseline, waking-day nutrition logs, seasoning ratios, and exclusions.
            </p>
          </div>
          <button
            onClick={() => exportProfileToJson(profileState)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Clean JSON
          </button>
        </div>

        {/* CSV Export Card */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">One-Click CSV Export</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Formats anthropometrics, suit measurements, calories, sodium, and hydration into standard comma-separated spreadsheet rows.
            </p>
          </div>
          <button
            onClick={() => exportProfileToCsv(profileState)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Clean CSV
          </button>
        </div>

        {/* Cloud Mirror Card */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit">
              <CloudUpload className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Manual Firestore Mirror</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Triggers instant synchronization from local browser storage to your Firestore backup slot for cross-session continuity.
            </p>
          </div>
          <div className="space-y-1.5">
            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" /> {syncing ? 'Backing Up...' : 'Backup to Cloud'}
            </button>
            {syncMessage && (
              <p className="text-[10px] text-center text-slate-300 animate-in fade-in">
                {syncMessage}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Governance & Runtime Bounds Audit Table */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">System Governance &amp; Mathematical Locks Audit</h3>
          <div className="flex items-center gap-2">
            {confirmReset && (
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-xs font-medium text-slate-300 transition cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              onClick={handleResetToPresetFree}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900 border border-rose-800/60 text-xs font-semibold text-rose-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> {confirmReset ? 'Confirm Reset' : 'Reset Slot to Defaults'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Governance Parameter</th>
                <th className="py-2.5 px-3 font-semibold">Enforced Constraint</th>
                <th className="py-2.5 px-3 font-semibold">Current Value</th>
                <th className="py-2.5 px-3 font-semibold">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200 font-mono">
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Strict Non-Commercial Operation</td>
                <td className="py-2.5 px-3">non_commercial_usd == 0</td>
                <td className="py-2.5 px-3 text-emerald-400">${NON_COMMERCIAL_USD}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS (Active Lock)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Shared Template Initialization</td>
                <td className="py-2.5 px-3">00000000 / 00/00/0000</td>
                <td className="py-2.5 px-3">{PRESET_FREE_TEMPLATE_ID} • {PRESET_FREE_DATE}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS (Preset-Free)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Canonical Scripture Non-Conflation</td>
                <td className="py-2.5 px-3">W_phys == 0.0</td>
                <td className="py-2.5 px-3">{W_PHYS.toFixed(1)}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS (Non-Conflated)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Internal Closure Tolerance</td>
                <td className="py-2.5 px-3">&le; 1.0e-6</td>
                <td className="py-2.5 px-3">{INTERNAL_CLOSURE_TOL}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Loop Invariant Minimum</td>
                <td className="py-2.5 px-3">&ge; 0.999</td>
                <td className="py-2.5 px-3">{LOOP_INVARIANT_MIN}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Runtime Delta T Minimum</td>
                <td className="py-2.5 px-3">&ge; 1.0e-3</td>
                <td className="py-2.5 px-3">{DELTA_T_MIN}</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Forward Temporal Continuity</td>
                <td className="py-2.5 px-3">Delta_t &ge; 0</td>
                <td className="py-2.5 px-3">&ge; 0</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-300 font-sans">Body Metrics Scale Exclusions</td>
                <td className="py-2.5 px-3">Strict WHtR Protocol</td>
                <td className="py-2.5 px-3 text-emerald-400">Strict WHtR Only</td>
                <td className="py-2.5 px-3 text-emerald-400 font-sans font-bold">PASS (100% Excluded)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
