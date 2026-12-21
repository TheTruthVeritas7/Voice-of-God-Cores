import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  loginWithGoogle,
  loginWithApple,
  loginWithMicrosoft,
  loginAnonymously,
  logoutUser
} from '../firebase';
import {
  UserProfileCoordinates,
  DEFAULT_USER_COORDINATES,
  syncUserProfileCoordinates,
  loadUserProfileCoordinates,
  loadLocalUserCoordinates
} from '../services/cloudSync';
import { TranslationDictionary } from '../data/translations';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  LogIn,
  LogOut,
  User as UserIcon,
  X,
  ShieldCheck,
  AlertCircle,
  Download,
  FileCode,
  Laptop,
  Smartphone,
  Tablet as TabletIcon,
  CheckCircle2,
  HardDrive,
  Key,
  Compass,
  Save
} from 'lucide-react';

interface CloudSyncModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  isSyncing: boolean;
  onManualUpload: () => Promise<void>;
  onManualDownload: () => Promise<void>;
  bookmarkCount: number;
  noteCount: number;
  readingPercentage: number;
  onDownloadHtml: () => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  t,
  isOpen,
  onClose,
  currentUser,
  isSyncing,
  onManualUpload,
  onManualDownload,
  bookmarkCount,
  noteCount,
  readingPercentage,
  onDownloadHtml
}) => {
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const logoSrc = '/Veritas 7 Final Logo.webp';

  // Veritas 7 Private Anchor Coordinates State (fullName, dob, seedSlots, unitSystem)
  const [coordinates, setCoordinates] = useState<UserProfileCoordinates>(DEFAULT_USER_COORDINATES);
  const [isSavingCoords, setIsSavingCoords] = useState(false);
  const [showCoordsEditor, setShowCoordsEditor] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadUserProfileCoordinates().then((coords) => {
        setCoordinates(coords);
      });
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginWithGoogle();
      setActionSuccess('Successfully signed in with Google!');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      setAuthError(err.message || 'Failed to sign in with Google. Check popup permissions.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginWithApple();
      setActionSuccess('Successfully signed in with Apple ID!');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      console.error('Apple Sign-in failed:', err);
      setAuthError(err.message || 'Failed to sign in with Apple. Check popup permissions.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleMicrosoftLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginWithMicrosoft();
      setActionSuccess('Successfully signed in with Microsoft Account!');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      console.error('Microsoft Sign-in failed:', err);
      setAuthError(err.message || 'Failed to sign in with Microsoft. Check popup permissions.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAnonLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginAnonymously();
      setActionSuccess('Signed in as Guest with Cloud Sync enabled!');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      console.error('Anonymous sign-in failed:', err);
      setAuthError(err.message || 'Failed to initialize anonymous cloud session.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveCoordinates = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCoords(true);
    try {
      await syncUserProfileCoordinates(coordinates);
      setActionSuccess('Private anchor coordinates saved & synchronized with Veritas 7!');
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: any) {
      setAuthError('Failed to save coordinates to cloud.');
    } finally {
      setIsSavingCoords(false);
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    try {
      await logoutUser();
      setActionSuccess('Signed out. Your reading data remains saved locally on this device.');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      console.error('Logout failed:', err);
      setAuthError(err.message || 'Logout encountered an issue.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpload = async () => {
    setAuthError(null);
    try {
      await onManualUpload();
      setActionSuccess('Local bookmarks, notes, and reading state successfully uploaded to Cloud Firestore!');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setAuthError(err.message || 'Upload to Cloud failed.');
    }
  };

  const handleDownloadCloud = async () => {
    setAuthError(null);
    try {
      await onManualDownload();
      setActionSuccess('Restored data from Cloud Firestore!');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setAuthError(err.message || 'Download from Cloud failed.');
    }
  };

  const handleDownload = () => {
    onDownloadHtml();
    setDownloadStarted(true);
    setTimeout(() => setDownloadStarted(false), 4000);
  };

  const handlePromptInstall = () => {
    setActionSuccess('Offline PWA is cached and ready. Use your browser menu to select "Install App" or "Add to Home Screen".');
    setTimeout(() => setActionSuccess(null), 5000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-title text-base sm:text-lg font-bold text-[#8A0303]">
                Login & Offline Download Center
              </h3>
              <p className="font-ui text-xs text-stone-500">
                Unified Cloud Sync & Standalone Offline Downloads ($0 Non-Commercial)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {actionSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {authError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Part 1: User Account & Cloud Sync */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-ui text-xs font-semibold text-stone-600 uppercase tracking-wider">
                Cloud Account & Sync
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {currentUser ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    Cloud Sync Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[11px]">
                    Local Guest Mode
                  </span>
                )}
              </div>
            </div>

            {currentUser ? (
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'User'}
                      className="w-10 h-10 rounded-full border border-stone-300"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#8A0303]/10 text-[#8A0303] flex items-center justify-center font-bold">
                      <UserIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-stone-900">
                      {currentUser.displayName || (currentUser.isAnonymous ? 'Guest User' : 'Authenticated Reader')}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate max-w-[200px]">
                      {currentUser.email || 'Private Cloud Session Active'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-stone-600 leading-relaxed">
                  Sign in with Google, Apple, Microsoft, or Guest Cloud Sync to preserve your bookmarks, Prayer Notes, reading position, and shared Veritas 7 profile across all devices.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#8A0303] hover:bg-[#6D0202] text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Google</span>
                  </button>
                  <button
                    onClick={handleAppleLogin}
                    disabled={authLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black hover:bg-stone-800 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Apple</span>
                  </button>
                  <button
                    onClick={handleMicrosoftLogin}
                    disabled={authLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00A4EF] hover:bg-[#0082BD] text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Microsoft</span>
                  </button>
                  <button
                    onClick={handleAnonLogin}
                    disabled={authLoading}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <span>Guest</span>
                  </button>
                </div>
              </div>
            )}

            {/* Veritas 7 Private Anchor Coordinates (3 Total Slots: Primary + 2 Sub-Slots, No 4th Slot) */}
            <div className="pt-3 border-t border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 uppercase tracking-wider">
                  <Compass className="w-3.5 h-3.5 text-[#8A0303]" />
                  <span>Private Anchor Coordinates (3 Total Slots • Preset-Free)</span>
                </div>
                <button
                  onClick={() => setShowCoordsEditor(!showCoordsEditor)}
                  className="text-[11px] text-[#8A0303] hover:underline font-semibold cursor-pointer"
                >
                  {showCoordsEditor ? 'Hide Editor' : 'Edit Coordinates'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-stone-400 block text-[9px] uppercase font-bold">
                    {coordinates.roleLabel || coordinates.role || 'Primary Anchor'}
                  </span>
                  <span className="font-semibold text-stone-800 truncate block">
                    {coordinates.fullName || 'Unset (Default)'}
                  </span>
                </div>
                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-stone-400 block text-[9px] uppercase font-bold">Date of Birth</span>
                  <span className="font-mono text-stone-800 truncate block">
                    {coordinates.dob || '00/00/0000'}
                  </span>
                </div>
                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-stone-400 block text-[9px] uppercase font-bold">Unit System</span>
                  <span className="font-semibold text-stone-800 capitalize block">
                    {coordinates.unitSystem || 'metric'}
                  </span>
                </div>
                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-stone-400 block text-[9px] uppercase font-bold">Sub-Slots (Max 2)</span>
                  <span className="font-mono text-stone-800 text-[10px] truncate block">
                    {coordinates.subSlots.map((s) => s.seedCode || '00000000').join(' • ')}
                  </span>
                </div>
              </div>

              {showCoordsEditor && (
                <form onSubmit={handleSaveCoordinates} className="p-3 bg-white rounded-2xl border border-stone-300 space-y-3 mt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 uppercase">Primary Full Name</label>
                      <input
                        type="text"
                        value={coordinates.fullName}
                        onChange={(e) => setCoordinates({ ...coordinates, fullName: e.target.value })}
                        placeholder="Your Full Name..."
                        className="w-full px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 uppercase">Date of Birth (DOB)</label>
                      <input
                        type="text"
                        value={coordinates.dob}
                        onChange={(e) => setCoordinates({ ...coordinates, dob: e.target.value })}
                        placeholder="00/00/0000"
                        className="w-full px-2.5 py-1.5 text-xs font-mono border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 uppercase">Unit System</label>
                      <select
                        value={coordinates.unitSystem}
                        onChange={(e) =>
                          setCoordinates({
                            ...coordinates,
                            unitSystem: e.target.value as 'metric' | 'imperial' | 'standard'
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                      >
                        <option value="metric">Metric</option>
                        <option value="imperial">Imperial</option>
                        <option value="standard">Standard</option>
                      </select>
                    </div>
                  </div>

                  {/* Exactly 2 Sub-Slots (3 Total Slots Including Primary; No 4th Slot) */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <span className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                      Shared Anchor Sub-Slots (2 Sub-Slots • 3 Total Slots Max)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {coordinates.subSlots.slice(0, 2).map((slot, idx) => (
                        <div key={slot.id || `sub-${idx + 1}`} className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-[#8A0303] uppercase">
                              {slot.roleLabel || slot.role || slot.label || `Sub-Slot ${idx + 1}`}
                            </span>
                            <span className="text-[9px] font-mono text-stone-400">
                              Slot {idx + 2} of 3
                            </span>
                          </div>
                          <input
                            type="text"
                            value={slot.fullName}
                            onChange={(e) => {
                              const nextSubs = [...coordinates.subSlots] as typeof coordinates.subSlots;
                              nextSubs[idx] = { ...nextSubs[idx], fullName: e.target.value };
                              setCoordinates({ ...coordinates, subSlots: nextSubs });
                            }}
                            placeholder="Sub-slot Name..."
                            className="w-full px-2 py-1 text-xs bg-white border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={slot.dob}
                              onChange={(e) => {
                                const nextSubs = [...coordinates.subSlots] as typeof coordinates.subSlots;
                                nextSubs[idx] = { ...nextSubs[idx], dob: e.target.value };
                                setCoordinates({ ...coordinates, subSlots: nextSubs });
                              }}
                              placeholder="00/00/0000"
                              className="w-full px-2 py-1 text-[11px] font-mono bg-white border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                            />
                            <input
                              type="text"
                              value={slot.seedCode}
                              onChange={(e) => {
                                const nextSubs = [...coordinates.subSlots] as typeof coordinates.subSlots;
                                nextSubs[idx] = { ...nextSubs[idx], seedCode: e.target.value };
                                const nextSeeds: [string, string, string] = [
                                  coordinates.seedSlots[0] || '00000000',
                                  idx === 0 ? e.target.value : coordinates.seedSlots[1] || '00000000',
                                  idx === 1 ? e.target.value : coordinates.seedSlots[2] || '00000000'
                                ];
                                setCoordinates({ ...coordinates, subSlots: nextSubs, seedSlots: nextSeeds });
                              }}
                              placeholder="00000000"
                              className="w-full px-2 py-1 text-[11px] font-mono bg-white border border-stone-200 rounded-lg focus:outline-hidden focus:border-[#8A0303]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-stone-500">
                      Private encrypted profile sync ({currentUser ? 'Cloud + Local' : 'Local Only'})
                    </span>
                    <button
                      type="submit"
                      disabled={isSavingCoords}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8A0303] hover:bg-[#6D0202] text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingCoords ? 'Saving...' : 'Save Coordinates'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {currentUser && (
              <div className="flex gap-2 pt-2 border-t border-stone-200">
                <button
                  onClick={handleUpload}
                  disabled={isSyncing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold border border-stone-300 cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5 text-[#8A0303]" />
                  <span>Upload to Cloud</span>
                </button>
                <button
                  onClick={handleDownloadCloud}
                  disabled={isSyncing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold border border-stone-300 cursor-pointer"
                >
                  <CloudDownload className="w-3.5 h-3.5 text-[#8A0303]" />
                  <span>Pull from Cloud</span>
                </button>
              </div>
            )}
          </div>

          {/* Part 2: Standalone HTML & Device PWA Downloads */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
            <div className="flex items-center gap-2 text-stone-900 font-semibold text-xs uppercase tracking-wider">
              <HardDrive className="w-4 h-4 text-[#8A0303]" />
              <span>Standalone Offline & PWA Packages</span>
            </div>
            <p className="font-ui text-xs text-stone-600 leading-relaxed">
              Download a single standalone <code>.html</code> file or install the PWA for offline reading across your devices.
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#8A0303] hover:bg-[#6D0202] text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                {downloadStarted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Download Generated!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{t.downloadOffline || 'Download Standalone .HTML'}</span>
                  </>
                )}
              </button>
              <a
                href={logoSrc}
                download="Veritas7FinalLogo.webp"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold border border-stone-300"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Logo</span>
              </a>
            </div>

            {/* PWA Device Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
              <button onClick={handlePromptInstall} className="p-2.5 bg-white rounded-xl border border-stone-200 hover:bg-stone-100 text-left cursor-pointer">
                <Laptop className="w-3.5 h-3.5 text-[#8A0303] mb-1" />
                <div className="font-bold text-stone-900">Windows / PC</div>
                <div className="text-stone-500 text-[10px]">PWA Manifest Ready</div>
              </button>
              <button onClick={handlePromptInstall} className="p-2.5 bg-white rounded-xl border border-stone-200 hover:bg-stone-100 text-left cursor-pointer">
                <Laptop className="w-3.5 h-3.5 text-[#8A0303] mb-1" />
                <div className="font-bold text-stone-900">macOS</div>
                <div className="text-stone-500 text-[10px]">Add to Dock</div>
              </button>
              <button onClick={handlePromptInstall} className="p-2.5 bg-white rounded-xl border border-stone-200 hover:bg-stone-100 text-left cursor-pointer">
                <Smartphone className="w-3.5 h-3.5 text-[#8A0303] mb-1" />
                <div className="font-bold text-stone-900">Android</div>
                <div className="text-stone-500 text-[10px]">Home Screen</div>
              </button>
              <button onClick={handlePromptInstall} className="p-2.5 bg-white rounded-xl border border-stone-200 hover:bg-stone-100 text-left cursor-pointer">
                <TabletIcon className="w-3.5 h-3.5 text-[#8A0303] mb-1" />
                <div className="font-bold text-stone-900">iOS / Tablet</div>
                <div className="text-stone-500 text-[10px]">Standalone PWA</div>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-stone-500 justify-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Private & secure. Scripture text is never altered; notes remain confidential.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
