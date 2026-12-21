import React, { useState, useEffect } from 'react';
import { Database, Download, RefreshCw, X, Check, FileText, Clock, Cloud } from 'lucide-react';
import { SavedLedgerItem, AuditEntry } from '../types';
import { fetchServerSavedLedgers, fetchServerSavedLedgerById } from '../firebase';

interface SavedLedgersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestoreLedger: (ledger: AuditEntry[]) => void;
}

export const SavedLedgersModal: React.FC<SavedLedgersModalProps> = ({
  isOpen,
  onClose,
  onRestoreLedger,
}) => {
  const [ledgers, setLedgers] = useState<SavedLedgerItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadLedgers();
    }
  }, [isOpen]);

  const loadLedgers = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const list = await fetchServerSavedLedgers();
      setLedgers(list);
    } catch {
      setStatusMessage('Unable to fetch ledgers from project storage.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePullLedger = async (id: string) => {
    setRestoringId(id);
    setStatusMessage(null);
    try {
      const fullLedger = await fetchServerSavedLedgerById(id);
      if (fullLedger && Array.isArray(fullLedger)) {
        onRestoreLedger(fullLedger);
        setStatusMessage(`Successfully pulled ${fullLedger.length} ledger entries into active workspace.`);
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setStatusMessage('No entries found in selected ledger snapshot.');
      }
    } catch (e: any) {
      setStatusMessage(`Error pulling ledger: ${e.message}`);
    } finally {
      setRestoringId(null);
    }
  };

  const handleDownloadSnapshot = async (id: string, fileName: string) => {
    try {
      const fullLedger = await fetchServerSavedLedgerById(id);
      if (!fullLedger) return;
      const blob = new Blob([JSON.stringify(fullLedger, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `VERITAS-7-LEDGER-${id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setStatusMessage('Failed to download ledger file.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Project Storage: Saved Audit Ledgers</h3>
              <p className="text-xs text-slate-400">Pull, retrieve, or download past locked cryptographic ledger snapshots</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={loadLedgers}
              disabled={isLoading}
              className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-800 transition-colors"
              title="Refresh list"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-200 flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
              <span>Scanning project server storage for locked ledgers...</span>
            </div>
          ) : ledgers.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl p-6">
              <FileText className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="font-semibold text-slate-400">No saved ledger files found on project storage yet.</p>
              <p className="text-slate-500 text-[11px] mt-1">
                When you lock items or save ledger records, snapshots are automatically backed up here.
              </p>
            </div>
          ) : (
            ledgers.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selectedLedgerId === item.id
                    ? 'bg-slate-800/90 border-cyan-500/50'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold font-mono text-cyan-300">{item.id}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/50 font-semibold">
                      {item.entriesCount} entries
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      $0 Non-Commercial
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 font-mono">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>Saved: {new Date(item.savedAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDownloadSnapshot(item.id, item.fileName)}
                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1"
                    title="Download JSON copy"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                  <button
                    onClick={() => handlePullLedger(item.id)}
                    disabled={restoringId === item.id}
                    className="px-3.5 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5"
                  >
                    {restoringId === item.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Pulling...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Pull / Retrieve</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <p className="text-[11px] text-slate-500">
            Backed up automatically under <code className="text-slate-400">/data/saved_ledgers</code>
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
