import React, { useEffect, useState } from 'react';
import { Check, LogIn, LogOut, RotateCcw, Save, ShieldCheck, Users, X } from 'lucide-react';
import {
  loginAnonymously,
  loginWithApple,
  loginWithGoogle,
  loginWithMicrosoft,
  logoutUser,
  User,
} from '../lib/firebase';
import { SharedUserProfile } from '../utils/storageAndSync';
import {
  createPresetFreeAnchorProfile,
  isPresetFreeDate,
  isPresetFreeName,
  SecondarySubSlot,
} from '../utils/anchorSchema';
import { PRESET_FREE_DATE, PRESET_FREE_TEMPLATE_ID } from '../utils/governance';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  sharedProfile: SharedUserProfile;
  onSaveAnchorProfile: (profile: SharedUserProfile) => Promise<boolean>;
}

const toEditableName = (value: string): string => (isPresetFreeName(value) ? '' : value);
const toEditableDate = (value: string): string => (isPresetFreeDate(value) ? '' : value);

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  sharedProfile,
  onSaveAnchorProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'anchors' | 'account'>('anchors');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Plain-English form values backed by exact users/{uid} keys (3 slots total, no 4th slot)
  const [primaryName, setPrimaryName] = useState(() => toEditableName(sharedProfile.fullName));
  const [primaryBirthday, setPrimaryBirthday] = useState(() => toEditableDate(sharedProfile.dob));
  const [secondPerson, setSecondPerson] = useState<SecondarySubSlot>(() => ({
    name: toEditableName(sharedProfile.subSlots[0].name),
    date: toEditableDate(sharedProfile.subSlots[0].date),
  }));
  const [thirdPerson, setThirdPerson] = useState<SecondarySubSlot>(() => ({
    name: toEditableName(sharedProfile.subSlots[1].name),
    date: toEditableDate(sharedProfile.subSlots[1].date),
  }));

  useEffect(() => {
    if (isOpen) {
      setPrimaryName(toEditableName(sharedProfile.fullName));
      setPrimaryBirthday(toEditableDate(sharedProfile.dob));
      setSecondPerson({
        name: toEditableName(sharedProfile.subSlots[0].name),
        date: toEditableDate(sharedProfile.subSlots[0].date),
      });
      setThirdPerson({
        name: toEditableName(sharedProfile.subSlots[1].name),
        date: toEditableDate(sharedProfile.subSlots[1].date),
      });
      setErrorMsg(null);
      setSavedBanner(null);
    }
  }, [isOpen, sharedProfile]);

  if (!isOpen) return null;

  const handleAuth = async (action: () => Promise<User>) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await action();
      setActiveTab('anchors');
      setSavedBanner('Signed in. Your saved profiles and cloud account merged safely.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await logoutUser();
      setSavedBanner('Signed out. Your saved profiles remain safely stored on this device.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error signing out.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAnchors = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSavedBanner(null);

    const payload: SharedUserProfile = {
      ...sharedProfile,
      fullName: primaryName.trim() || PRESET_FREE_TEMPLATE_ID,
      dob: primaryBirthday.trim() || PRESET_FREE_DATE,
      subSlots: [
        {
          name: secondPerson.name.trim() || PRESET_FREE_TEMPLATE_ID,
          date: secondPerson.date.trim() || PRESET_FREE_DATE,
        },
        {
          name: thirdPerson.name.trim() || PRESET_FREE_TEMPLATE_ID,
          date: thirdPerson.date.trim() || PRESET_FREE_DATE,
        },
      ],
      updated_at: new Date().toISOString(),
    };

    try {
      const synced = await onSaveAnchorProfile(payload);
      setSavedBanner(
        currentUser
          ? synced
            ? 'Saved on this device and synced to your cloud account.'
            : 'Saved on this device. Cloud sync will resume when online.'
          : 'Saved on this device across all three profile slots.'
      );
    } catch {
      setErrorMsg('Could not save profile details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetBlank = () => {
    const empty = createPresetFreeAnchorProfile(sharedProfile.uid);
    setPrimaryName(toEditableName(empty.fullName));
    setPrimaryBirthday(toEditableDate(empty.dob));
    setSecondPerson({ name: '', date: '' });
    setThirdPerson({ name: '', date: '' });
    setSavedBanner('Cleared all three profile fields. Click Save Anchor Profile to apply.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="anchor-modal-title"
        className="w-full max-w-lg rounded-2xl bg-[#0f141e] border border-white/[0.1] shadow-2xl text-slate-100 max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <h3 id="anchor-modal-title" className="text-sm font-bold text-white leading-tight">
                Shared Anchor &amp; Sign-In
              </h3>
              <p className="text-xs text-slate-400">
                {currentUser ? 'Cloud connected · 3 total profiles' : 'Saved locally · 3 total profiles'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tab Switch */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090c12] border border-white/[0.07]">
            <button
              onClick={() => setActiveTab('anchors')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'anchors'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Profile Slots (3)
            </button>
            <button
              onClick={() => setActiveTab('account')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'account'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {currentUser ? 'Cloud Account' : 'Cloud Sign-In'}
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800/70 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}
          {savedBanner && (
            <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-800/60 text-xs text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{savedBanner}</span>
            </div>
          )}

          {activeTab === 'anchors' ? (
            <form onSubmit={handleSaveAnchors} className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Keep up to three private profiles on this device. Leave any field blank if you prefer not to fill it in right now.
              </p>

              {/* Profile 1 — Primary */}
              <div className="space-y-2.5 pb-4 border-b border-white/[0.07]">
                <h4 className="text-xs font-semibold text-white">Profile 1 · Primary</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="slot1-name" className="text-[11px] text-slate-400 block mb-1">
                      Your Name
                    </label>
                    <input
                      id="slot1-name"
                      type="text"
                      value={primaryName}
                      onChange={(e) => setPrimaryName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="slot1-dob" className="text-[11px] text-slate-400 block mb-1">
                      Your Birthday
                    </label>
                    <input
                      id="slot1-dob"
                      type="text"
                      value={primaryBirthday}
                      onChange={(e) => setPrimaryBirthday(e.target.value)}
                      placeholder="MM/DD/YYYY"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Profile 2 — Second Person */}
              <div className="space-y-2.5 pb-4 border-b border-white/[0.07]">
                <h4 className="text-xs font-semibold text-white">Profile 2 · Second Person</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="slot2-name" className="text-[11px] text-slate-400 block mb-1">
                      Second Person Name
                    </label>
                    <input
                      id="slot2-name"
                      type="text"
                      value={secondPerson.name}
                      onChange={(e) => setSecondPerson((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter name"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="slot2-date" className="text-[11px] text-slate-400 block mb-1">
                      Second Person Birthday
                    </label>
                    <input
                      id="slot2-date"
                      type="text"
                      value={secondPerson.date}
                      onChange={(e) => setSecondPerson((prev) => ({ ...prev, date: e.target.value }))}
                      placeholder="MM/DD/YYYY"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Profile 3 — Third Person */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-white">Profile 3 · Third Person</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="slot3-name" className="text-[11px] text-slate-400 block mb-1">
                      Third Person Name
                    </label>
                    <input
                      id="slot3-name"
                      type="text"
                      value={thirdPerson.name}
                      onChange={(e) => setThirdPerson((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter name"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="slot3-date" className="text-[11px] text-slate-400 block mb-1">
                      Third Person Birthday
                    </label>
                    <input
                      id="slot3-date"
                      type="text"
                      value={thirdPerson.date}
                      onChange={(e) => setThirdPerson((prev) => ({ ...prev, date: e.target.value }))}
                      placeholder="MM/DD/YYYY"
                      className="w-full px-3 py-2 rounded-lg bg-[#090c12] border border-white/[0.1] text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" /> Save Anchor Profile
                </button>
                <button
                  type="button"
                  onClick={handleResetBlank}
                  className="flex items-center gap-1.5 py-2.5 px-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-slate-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
            </form>
          ) : currentUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#090c12] border border-white/[0.07] space-y-1.5">
                <p className="text-xs text-slate-400">
                  Status · {currentUser.isAnonymous ? 'Guest Session' : 'Cloud Verified'}
                </p>
                <p className="text-sm font-semibold text-white">
                  {currentUser.displayName || (primaryName.trim() ? primaryName.trim() : 'Active Account')}
                </p>
                <p className="text-xs font-mono text-slate-400">
                  {currentUser.email || 'Private local session'}
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Your saved profiles, preferred units, dietary exclusions, and daily prayers stay safely merged between this device and your cloud account without overwriting existing entries with blanks.
              </p>

              <button
                onClick={handleSignOut}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] text-xs font-semibold text-rose-300 border border-white/[0.08] transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-400 leading-relaxed">
                Sign in to sync your three profile slots, unit preference, dietary exclusions, and daily prayers across devices. Anything saved on this device is kept automatically.
              </p>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() => handleAuth(loginWithGoogle)}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  Continue with Google
                </button>

                <button
                  onClick={() => handleAuth(loginWithApple)}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-[#090c12] hover:bg-white/[0.06] text-white text-xs font-semibold border border-white/[0.12] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.42c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.98.6-2.61 1.35-.55.64-.99 1.68-.86 2.72 1 .08 2.01-.52 2.54-1.22z" />
                  </svg>
                  Continue with Apple
                </button>

                <button
                  onClick={() => handleAuth(loginWithMicrosoft)}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-[#090c12] hover:bg-white/[0.06] text-white text-xs font-semibold border border-white/[0.12] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 23 23">
                    <path fill="#f35325" d="M1 1h10v10H1z" />
                    <path fill="#81bc06" d="M12 1h10v10H12z" />
                    <path fill="#05a6f0" d="M1 12h10v10H1z" />
                    <path fill="#ffba08" d="M12 12h10v10H12z" />
                  </svg>
                  Continue with Microsoft
                </button>

                <button
                  onClick={() => handleAuth(loginAnonymously)}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-xs font-medium border border-white/[0.08] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-3.5 h-3.5 text-sky-400" />
                  Continue Anonymously
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
