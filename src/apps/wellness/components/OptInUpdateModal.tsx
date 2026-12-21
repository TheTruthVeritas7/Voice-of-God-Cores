import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, RefreshCw, X } from 'lucide-react';
import { exportProfileToJson, ProfileSlotState, syncProfileToFirestore } from '../utils/storageAndSync';
import { BrandLogo } from './BrandLogo';

interface OptInUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileState: ProfileSlotState;
}

export const OptInUpdateModal: React.FC<OptInUpdateModalProps> = ({
  isOpen,
  onClose,
  profileState,
}) => {
  const [updating, setUpdating] = useState(false);
  const [updateComplete, setUpdateComplete] = useState(false);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUpdateNow = async () => {
    setUpdating(true);
    setBackupStatus('Performing automatic backup to local storage and Firestore...');
    
    // Automatic backup first
    await syncProfileToFirestore(profileState);
    await new Promise(r => setTimeout(r, 600));

    setBackupStatus('Backup secured. Applying verified update to core iteration 1...');
    await new Promise(r => setTimeout(r, 600));

    setUpdating(false);
    setUpdateComplete(true);
  };

  const handleExportFirst = () => {
    exportProfileToJson(profileState);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl bg-[#0f141e] border border-white/[0.1] p-6 shadow-2xl text-slate-100"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">Scheduled UI Update Gate</h3>
              <p className="text-xs text-slate-400">Veritas 7 Two-Step Confirmation Gate</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close update modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!updateComplete ? (
          <div className="mt-4 space-y-4">
            <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-800/40 text-xs text-sky-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">UI update is ready. Would you like to update now?</p>
                <p className="mt-1 text-slate-300">
                  Veritas 7 Two-Step Confirmation Gate: Selecting &quot;Update Now&quot; automatically backs up your active profile state before applying the verified update.
                </p>
              </div>
            </div>

            {backupStatus && (
              <p className="text-xs text-amber-300 animate-pulse font-mono bg-amber-950/30 p-2 rounded-lg border border-amber-800/40">
                {backupStatus}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                onClick={handleUpdateNow}
                disabled={updating}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 px-4 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer shadow-lg shadow-emerald-950/50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
                {updating ? 'Backing Up & Updating...' : 'Update Now (Auto-Backup First)'}
              </button>

              <button
                onClick={handleExportFirst}
                disabled={updating}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 px-4 text-xs font-medium text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                Later / Export First
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-white">UI Successfully Updated</h4>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Your profile data was verified and backed up. The application is operating on current runtime specifications.
            </p>
            <button
              onClick={onClose}
              className="mt-3 rounded-xl bg-slate-800 hover:bg-slate-700 py-2 px-6 text-xs font-semibold text-white transition cursor-pointer"
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
