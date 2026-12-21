import React, { useMemo, useRef, useState } from 'react';
import {
  CloudOff,
  FileUp,
  Footprints,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProfileSlotState } from '../utils/storageAndSync';
import {
  DeviceEntrySource,
  DeviceSnapshotEntry,
  mergeDeviceSnapshots,
  parseDeviceCsv,
  parseDeviceGpx,
  parseDeviceJson,
  parseDeviceTcx,
  ParseResult,
} from '../utils/deviceImport';
import { UnitSystem } from '../utils/unitConversions';

interface DeviceImportViewProps {
  profileState: ProfileSlotState;
  onUpdateState: (newState: ProfileSlotState) => void;
}

const KM_TO_MILES = 0.621371;

export const DeviceImportView: React.FC<DeviceImportViewProps> = ({
  profileState,
  onUpdateState,
}) => {
  const unitSystem: UnitSystem = profileState.unitSystem || 'imperial';
  const snapshots: DeviceSnapshotEntry[] = profileState.deviceSnapshots || [];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Manual snapshot form state
  const [manualDate, setManualDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [manualSteps, setManualSteps] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [manualLabel, setManualLabel] = useState('Manual Entry');

  // File import preview state
  const [pendingResult, setPendingResult] = useState<ParseResult | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalSteps = snapshots.reduce((acc, s) => acc + s.steps, 0);
    const totalMinutes = snapshots.reduce((acc, s) => acc + s.activeMinutes, 0);
    const totalKm = snapshots.reduce((acc, s) => acc + s.distanceKm, 0);
    return { totalSteps, totalMinutes, totalKm };
  }, [snapshots]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setImportNotice(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    try {
      const content = await file.text();
      let result: ParseResult;
      if (ext === 'json') {
        result = parseDeviceJson(content, 'JSON File Import');
      } else if (ext === 'csv') {
        result = parseDeviceCsv(content, 'CSV File Import');
      } else if (ext === 'tcx') {
        result = parseDeviceTcx(content, 'Activity Track Import');
      } else if (ext === 'gpx') {
        result = parseDeviceGpx(content, 'Route Track Import');
      } else {
        setErrorMsg('Unsupported file type. Please choose a JSON, CSV, TCX, or GPX file.');
        return;
      }

      setPendingFileName(file.name);
      setPendingResult(result);
    } catch {
      setErrorMsg('Unable to read the selected file. Please verify its formatting.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!pendingResult || pendingResult.entries.length === 0) return;

    const { merged, protectedCount, addedCount } = mergeDeviceSnapshots(
      snapshots,
      pendingResult.entries,
      false // Always protect user-entered manual records from silent overwrites
    );

    onUpdateState({
      ...profileState,
      deviceSnapshots: merged,
    });

    const parts = [`Imported ${addedCount} record${addedCount === 1 ? '' : 's'}.`];
    if (protectedCount > 0) {
      parts.push(`Protected ${protectedCount} manual entr${protectedCount === 1 ? 'y' : 'ies'} from overwrite.`);
    }
    if (pendingResult.strippedFields.length > 0) {
      parts.push(`Stripped ${pendingResult.strippedFields.length} restricted field${pendingResult.strippedFields.length === 1 ? '' : 's'}.`);
    }
    setImportNotice(parts.join(' '));
    setPendingResult(null);
    setPendingFileName('');
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setImportNotice(null);

    const steps = Math.max(0, Math.round(Number(manualSteps) || 0));
    const activeMinutes = Math.max(0, Math.round(Number(manualMinutes) || 0));
    const rawDist = Math.max(0, Number(manualDistance) || 0);
    const distanceKm = unitSystem === 'imperial'
      ? Number((rawDist / KM_TO_MILES).toFixed(2))
      : Number(rawDist.toFixed(2));

    if (steps === 0 && activeMinutes === 0 && distanceKm === 0) {
      setErrorMsg('Enter at least one activity value (steps, active minutes, or distance).');
      return;
    }

    const entry: DeviceSnapshotEntry = {
      id: `manual_${Date.now()}`,
      date: manualDate || new Date().toISOString().split('T')[0],
      steps,
      activeMinutes,
      distanceKm,
      customSourceLabel: manualLabel.trim() || 'Manual Entry',
      source: 'manual',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const { merged } = mergeDeviceSnapshots(snapshots, [entry], true);
    onUpdateState({
      ...profileState,
      deviceSnapshots: merged,
    });

    setManualSteps('');
    setManualMinutes('');
    setManualDistance('');
    setImportNotice(`Saved manual snapshot for ${entry.date}. Protected from future silent file overwrites.`);
  };

  const handleDeleteSnapshot = (id: string) => {
    onUpdateState({
      ...profileState,
      deviceSnapshots: snapshots.filter((s) => s.id !== id),
    });
  };

  const sourceBadge = (source: DeviceEntrySource) => {
    if (source === 'manual') {
      return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60';
    }
    if (source === 'file_import') {
      return 'bg-sky-950/70 text-sky-300 border-sky-800/60';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  const sourceLabel = (source: DeviceEntrySource) => {
    if (source === 'manual') return 'manual';
    if (source === 'file_import') return 'file_import';
    return 'future_cloud_sync';
  };

  const formatDist = (km: number) =>
    unitSystem === 'imperial'
      ? `${(km * KM_TO_MILES).toFixed(2)} mi`
      : `${km.toFixed(2)} km`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white">Base Device Import &amp; Activity Snapshots</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-slate-700">
                  Own-Brand Local Ingestion
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Import JSON, CSV, TCX, or GPX files client-side or record manual snapshots • User entries are protected from silent overwrites
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700/80 text-slate-300 shrink-0">
            <CloudOff className="w-3.5 h-3.5 text-slate-400" />
            Cloud Sync (Planned)
          </span>
        </div>
      </div>

      {/* Notices */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/70 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}
      {importNotice && (
        <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-800/60 text-xs text-emerald-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{importNotice}</span>
        </div>
      )}

      {/* Import + Manual Entry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client-side File Import */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileUp className="w-4 h-4 text-sky-400" /> Client-Side File Import
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                JSON • CSV • TCX • GPX — parsed locally in your browser
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/70 border border-dashed border-slate-700 text-center space-y-3">
            <Upload className="w-7 h-7 text-sky-400 mx-auto" />
            <p className="text-xs text-slate-300">
              Choose an exported activity file. Restricted fields, internal identifiers, and personal names are stripped automatically before preview.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,.tcx,.gpx,application/json,text/csv,application/xml,text/xml"
              onChange={handleFileChange}
              className="hidden"
              id="device-file-input"
            />
            <label
              htmlFor="device-file-input"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Select Activity File
            </label>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Privacy &amp; Governance Sanitizer Active
            </div>
            <p>
              Automatically strips excluded body-scale metrics, internal IDs, email addresses, and personal names. Incoming imports never silently overwrite <code className="text-slate-300 font-mono">manual</code> entries.
            </p>
          </div>

          {/* Pending Import Preview */}
          {pendingResult && (
            <div className="p-4 rounded-xl bg-slate-900 border border-sky-700/50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-white">Preview: {pendingFileName}</h4>
                  <p className="text-[11px] text-slate-400">
                    {pendingResult.entries.length} valid row{pendingResult.entries.length === 1 ? '' : 's'} • {pendingResult.skippedCount} skipped
                  </p>
                </div>
                {pendingResult.strippedFields.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/50">
                    Stripped: {pendingResult.strippedFields.join(', ')}
                  </span>
                )}
              </div>

              {pendingResult.entries.length > 0 ? (
                <>
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-800">
                    <table className="w-full text-[11px] text-left">
                      <thead className="bg-slate-950 text-slate-400">
                        <tr>
                          <th className="py-1.5 px-2">Date</th>
                          <th className="py-1.5 px-2">Steps</th>
                          <th className="py-1.5 px-2">Minutes</th>
                          <th className="py-1.5 px-2">Distance</th>
                          <th className="py-1.5 px-2">Label</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-slate-200 font-mono">
                        {pendingResult.entries.slice(0, 8).map((row) => (
                          <tr key={row.id}>
                            <td className="py-1.5 px-2">{row.date}</td>
                            <td className="py-1.5 px-2">{row.steps.toLocaleString()}</td>
                            <td className="py-1.5 px-2">{row.activeMinutes}</td>
                            <td className="py-1.5 px-2">{formatDist(row.distanceKm)}</td>
                            <td className="py-1.5 px-2 font-sans text-slate-300">{row.customSourceLabel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleConfirmImport}
                      className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition cursor-pointer"
                    >
                      Confirm Safe Import
                    </button>
                    <button
                      onClick={() => { setPendingResult(null); setPendingFileName(''); }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-400">No importable activity rows detected in this file.</p>
              )}
            </div>
          )}
        </div>

        {/* Manual Snapshot Entry */}
        <form onSubmit={handleAddManual} className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" /> Manual Device Snapshot
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tagged <code className="text-emerald-300 font-mono">manual</code> and protected from file overwrites
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <label htmlFor="manual-date" className="text-[11px] text-slate-400 block">Date</label>
              <input
                id="manual-date"
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="w-full mt-1 bg-transparent text-xs font-semibold text-white focus:outline-none"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <label htmlFor="manual-label" className="text-[11px] text-slate-400 block">Custom Source Label</label>
              <input
                id="manual-label"
                type="text"
                value={manualLabel}
                onChange={(e) => setManualLabel(e.target.value)}
                placeholder="e.g. Pocket Counter, Walk Log"
                className="w-full mt-1 bg-transparent text-xs font-semibold text-white focus:outline-none"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <label htmlFor="manual-steps" className="text-[11px] text-slate-400 block">Steps</label>
              <input
                id="manual-steps"
                type="number"
                min="0"
                value={manualSteps}
                onChange={(e) => setManualSteps(e.target.value)}
                placeholder="0"
                className="w-full mt-1 bg-transparent text-sm font-bold text-white focus:outline-none"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <label htmlFor="manual-minutes" className="text-[11px] text-slate-400 block">Active Minutes</label>
              <input
                id="manual-minutes"
                type="number"
                min="0"
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                placeholder="0"
                className="w-full mt-1 bg-transparent text-sm font-bold text-white focus:outline-none"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 sm:col-span-2">
              <label htmlFor="manual-distance" className="text-[11px] text-slate-400 block">
                Distance ({unitSystem === 'imperial' ? 'miles' : 'km'})
              </label>
              <input
                id="manual-distance"
                type="number"
                min="0"
                step="0.01"
                value={manualDistance}
                onChange={(e) => setManualDistance(e.target.value)}
                placeholder="0.00"
                className="w-full mt-1 bg-transparent text-sm font-bold text-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Save Protected Manual Snapshot
          </button>

          {/* Planned Cloud Sync Card */}
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-200">Cloud Sync (Planned)</p>
              <p className="text-[11px] text-slate-400">
                Reserved source tag <code className="font-mono text-slate-300">future_cloud_sync</code>. Disabled until explicitly opted in.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700 shrink-0">
              Planned
            </span>
          </div>
        </form>
      </div>

      {/* Recorded Snapshots Table */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Recorded Activity Snapshots ({snapshots.length})</h3>
            <p className="text-xs text-slate-400">
              Totals: {summary.totalSteps.toLocaleString()} steps • {summary.totalMinutes} active min • {formatDist(summary.totalKm)}
            </p>
          </div>
        </div>

        {snapshots.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
            No device snapshots recorded yet. Import a JSON / CSV / TCX / GPX file or add a manual entry above.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Source Tag</th>
                  <th className="py-2.5 px-3">Custom Label</th>
                  <th className="py-2.5 px-3">Steps</th>
                  <th className="py-2.5 px-3">Active Min</th>
                  <th className="py-2.5 px-3">Distance</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {snapshots.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 font-mono">{entry.date}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${sourceBadge(entry.source)}`}>
                        {sourceLabel(entry.source)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">{entry.customSourceLabel}</td>
                    <td className="py-2.5 px-3 font-mono">{entry.steps.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono">{entry.activeMinutes}</td>
                    <td className="py-2.5 px-3 font-mono">{formatDist(entry.distanceKm)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteSnapshot(entry.id)}
                        title="Remove snapshot"
                        className="p-1 rounded text-slate-500 hover:text-rose-400 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
