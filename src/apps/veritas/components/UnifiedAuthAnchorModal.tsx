/**
 * UnifiedAuthAnchorModal.tsx
 * Unified Anchor Controller & Investigator Identity for Veritas 7
 * System ID: V7-UC-SPEC-001
 * Strict Non-Commercial Lock: non_commercial_usd = 0
 *
 * Strictly 3 Total Seed Slots on an Equal Horizontal Baseline:
 * - Slot 1 (Primary): Lead Investigator (fullName) + Date of Birth (dob)
 * - Slot 2 (Secondary 1): Researcher 2 Name (subSlots[0].name) + Date of Birth (subSlots[0].dob)
 * - Slot 3 (Secondary 2): Researcher 3 Name (subSlots[1].name) + Date of Birth (subSlots[1].dob)
 *
 * Active Default Unit System: Imperial ('imperial')
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  User as UserIcon,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  LogOut,
  Save,
  Key,
  Layers,
  Award
} from 'lucide-react';
import { User } from 'firebase/auth';
import { UserAnchorCoordinates, DEFAULT_ANCHOR_COORDINATES, SubSlotAnchor } from '../types';
import {
  signInWithGoogle,
  signInWithApple,
  signInWithMicrosoft,
  signInAnonymousUser,
  logOut,
  saveUserAnchorCoordinates,
  saveLocalAnchorCoordinates,
  syncAnchorCoordinates,
  parseSubSlot,
  normalizeUnitSystem
} from '../firebase';

interface UnifiedAuthAnchorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  anchorCoordinates: UserAnchorCoordinates;
  onUpdateCoordinates: (coords: UserAnchorCoordinates) => void;
}

export function UnifiedAuthAnchorModal({
  isOpen,
  onClose,
  currentUser,
  anchorCoordinates,
  onUpdateCoordinates
}: UnifiedAuthAnchorModalProps) {
  const [formData, setFormData] = useState<UserAnchorCoordinates>(() => ({
    ...anchorCoordinates,
    unitSystem: normalizeUnitSystem(anchorCoordinates.unitSystem)
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  useEffect(() => {
    setFormData({
      ...anchorCoordinates,
      unitSystem: normalizeUnitSystem(anchorCoordinates.unitSystem)
    });
  }, [anchorCoordinates]);

  if (!isOpen) return null;

  // Secondary slot helpers
  const slot2 = parseSubSlot(formData.subSlots?.[0] || formData.seedSlots?.[0]);
  const slot3 = parseSubSlot(formData.subSlots?.[1] || formData.seedSlots?.[1]);

  const handleUpdateSubSlot = (index: 0 | 1, field: 'name' | 'dob', val: string) => {
    const s0 = parseSubSlot(formData.subSlots?.[0] || formData.seedSlots?.[0]);
    const s1 = parseSubSlot(formData.subSlots?.[1] || formData.seedSlots?.[1]);
    if (index === 0) {
      s0[field] = val;
    } else {
      s1[field] = val;
    }
    const updatedSlots: SubSlotAnchor[] = [s0, s1, { name: '', dob: '' }];
    setFormData(prev => ({
      ...prev,
      subSlots: updatedSlots,
      seedSlots: updatedSlots
    }));
  };

  const handleSignIn = async (provider: 'google' | 'apple' | 'microsoft' | 'anonymous') => {
    setAuthError(null);
    setAuthLoading(provider);
    try {
      let user: User;
      if (provider === 'google') user = await signInWithGoogle();
      else if (provider === 'apple') user = await signInWithApple();
      else if (provider === 'microsoft') user = await signInWithMicrosoft();
      else user = await signInAnonymousUser();

      if (user) {
        setSyncStatus('Synchronizing investigator coordinates...');
        const synced = await syncAnchorCoordinates(user.uid, formData);
        onUpdateCoordinates(synced);
        setSyncStatus('Successfully synchronized across your devices.');
      }
    } catch (err: any) {
      console.warn('Sign in error:', err);
      setAuthError(err.message || 'Authentication could not complete. Local offline storage remains active.');
    } finally {
      setAuthLoading(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setSyncStatus('Signed out. Local coordinates remain safely cached in browser.');
    } catch (err: any) {
      setAuthError('Sign out error: ' + err.message);
    }
  };

  const handleSaveAnchors = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setAuthError(null);

    try {
      const s0 = parseSubSlot(formData.subSlots?.[0] || formData.seedSlots?.[0]);
      const s1 = parseSubSlot(formData.subSlots?.[1] || formData.seedSlots?.[1]);
      const formattedSlots: SubSlotAnchor[] = [s0, s1, { name: '', dob: '' }];

      const updated: UserAnchorCoordinates = {
        fullName: formData.fullName || '',
        dob: formData.dob || '',
        subSlots: formattedSlots,
        seedSlots: formattedSlots,
        unitSystem: normalizeUnitSystem(formData.unitSystem),
        lastSyncedAt: new Date().toISOString(),
        uid: currentUser?.uid
      };

      // 1. Immediately save to local browser storage
      saveLocalAnchorCoordinates(updated);
      onUpdateCoordinates(updated);

      // 2. If signed in and online, write to Firestore users/{uid}
      if (currentUser && navigator.onLine) {
        setSyncStatus('Synchronizing investigator coordinates...');
        const success = await saveUserAnchorCoordinates(currentUser.uid, updated);
        if (success) {
          setSyncStatus('Saved and synchronized successfully at ' + new Date().toLocaleTimeString());
        } else {
          setSyncStatus('Saved locally (cloud sync write queued).');
        }
      } else {
        setSyncStatus('Saved locally in browser storage.');
      }
    } catch (err: any) {
      setAuthError('Error saving anchor coordinates: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToPresetFree = () => {
    const presetFree: UserAnchorCoordinates = {
      fullName: '',
      dob: '',
      subSlots: [
        { name: '', dob: '' },
        { name: '', dob: '' },
        { name: '', dob: '' }
      ],
      seedSlots: [
        { name: '', dob: '' },
        { name: '', dob: '' },
        { name: '', dob: '' }
      ],
      unitSystem: 'imperial',
      lastSyncedAt: new Date().toISOString(),
      uid: currentUser?.uid
    };
    setFormData(presetFree);
    saveLocalAnchorCoordinates(presetFree);
    onUpdateCoordinates(presetFree);
    if (currentUser && navigator.onLine) {
      saveUserAnchorCoordinates(currentUser.uid, presetFree);
    }
    setSyncStatus('Investigator anchors reset to preset-free baseline (00000000 / 00/00/0000).');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl my-8">
        {/* MODAL HEADER */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 aspect-square rounded-xl overflow-hidden bg-[#020617] border border-cyan-500/40 shadow-lg shadow-cyan-950/50 flex items-center justify-center shrink-0">
              <img
                src="/Veritas 7 Final Logo.webp?v=20261220"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.triedFallback) {
                    target.dataset.triedFallback = 'true';
                    target.src = '/Veritas7FinalLogo.webp?v=20261220';
                  }
                }}
                alt="Veritas 7 Emblem"
                className="w-full h-full object-contain block"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-slate-100">Investigator Profile &amp; Anchor Settings</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40 font-mono font-bold">
                  V7-UC-SPEC-001
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                  $0 USD Lock
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Investigator seed slots, measurement unit conventions, and account synchronization.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* PUBLIC INSTRUMENT BASELINE NOTICE */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  Public Instrument Baseline
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">
                Preset-Free Public Default
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Shared public templates (UC1 Primary, UC0 Baseline, Standard Model, UAVE+) remain strictly preset-free (
              <code className="text-cyan-400 font-mono bg-slate-900 px-1 py-0.5 rounded">00000000</code> /{' '}
              <code className="text-cyan-400 font-mono bg-slate-900 px-1 py-0.5 rounded">00/00/0000</code>). Investigator
              anchor coordinates are private to your session and account, and are never written to public ledgers or shared templates.
            </p>
          </div>

          {/* AUTHENTICATION SECTION */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Account &amp; Cloud Synchronization
                </h3>
              </div>
              {currentUser ? (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-800/60 text-emerald-400 font-mono font-bold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Authenticated</span>
                </span>
              ) : (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                  Anonymous / Offline Mode
                </span>
              )}
            </div>

            {currentUser ? (
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-300 font-bold shrink-0">
                    {currentUser.photoURL ? (
                      <img src={currentUser.photoURL} alt="Avatar" className="w-9 h-9 rounded-lg object-cover" />
                    ) : (
                      currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-100 flex items-center space-x-2">
                      <span>{currentUser.displayName || (currentUser.isAnonymous ? 'Anonymous Researcher' : 'Authenticated User')}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 font-mono">
                        {currentUser.isAnonymous ? 'Anonymous' : (currentUser.providerData[0]?.providerId || 'Account')}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Session Active
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition-colors flex items-center space-x-1.5"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Sign in with your preferred identity provider to enable multi-device synchronization of your investigator profile and research tracker.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleSignIn('google')}
                    disabled={!!authLoading}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all flex flex-col items-center justify-center space-y-1.5 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>{authLoading === 'google' ? 'Connecting...' : 'Google'}</span>
                  </button>

                  <button
                    onClick={() => handleSignIn('apple')}
                    disabled={!!authLoading}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all flex flex-col items-center justify-center space-y-1.5 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.8c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.98.6-2.62 1.35-.57.65-1.07 1.72-.94 2.74 1 .08 2.02-.49 2.63-1.24z"/>
                    </svg>
                    <span>{authLoading === 'apple' ? 'Connecting...' : 'Apple'}</span>
                  </button>

                  <button
                    onClick={() => handleSignIn('microsoft')}
                    disabled={!!authLoading}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all flex flex-col items-center justify-center space-y-1.5 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
                      <rect x="13" y="1" width="10" height="10" fill="#7FBA00"/>
                      <rect x="1" y="13" width="10" height="10" fill="#00A4EF"/>
                      <rect x="13" y="13" width="10" height="10" fill="#FFB900"/>
                    </svg>
                    <span>{authLoading === 'microsoft' ? 'Connecting...' : 'Microsoft'}</span>
                  </button>

                  <button
                    onClick={() => handleSignIn('anonymous')}
                    disabled={!!authLoading}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all flex flex-col items-center justify-center space-y-1.5 disabled:opacity-50"
                  >
                    <UserIcon className="w-4 h-4 text-cyan-400" />
                    <span>{authLoading === 'anonymous' ? 'Connecting...' : 'Anonymous'}</span>
                  </button>
                </div>
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
          </div>

          {/* INVESTIGATOR ANCHOR COORDINATES: STRICTLY 3 SEED SLOTS ON EQUAL BASELINE */}
          <form onSubmit={handleSaveAnchors} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Investigator Anchor Coordinates (3 Seed Slots)
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-cyan-300 font-mono">
                Equal Horizontal Baseline
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Investigator anchor coordinates are private to your session and account. They remain strictly isolated from
              shared public templates and public audit ledgers.
            </p>

            {/* STRICTLY 3 SLOTS ON AN EQUAL HORIZONTAL BASELINE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
              {/* SEED SLOT 1 (PRIMARY: LEAD INVESTIGATOR) */}
              <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between space-y-3 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-[11px] font-bold text-cyan-400 flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>Seed Slot 1 (Primary)</span>
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40 font-mono font-medium">
                    Lead
                  </span>
                </div>

                <div className="space-y-3 flex-1 flex flex-col justify-start">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Lead Investigator
                    </label>
                    <input
                      type="text"
                      placeholder="Enter lead investigator name"
                      value={formData.fullName}
                      onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Date of Birth
                    </label>
                    <input
                      type="text"
                      placeholder="00/00/0000"
                      value={formData.dob}
                      onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SEED SLOT 2 (SECONDARY 1: RESEARCHER 2) */}
              <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between space-y-3 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span>Seed Slot 2 (Secondary 1)</span>
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono font-medium">
                    Co-Investigator
                  </span>
                </div>

                <div className="space-y-3 flex-1 flex flex-col justify-start">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Researcher 2 Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter researcher name"
                      value={slot2.name}
                      onChange={(e) => handleUpdateSubSlot(0, 'name', e.target.value)}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Date of Birth
                    </label>
                    <input
                      type="text"
                      placeholder="00/00/0000"
                      value={slot2.dob}
                      onChange={(e) => handleUpdateSubSlot(0, 'dob', e.target.value)}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SEED SLOT 3 (SECONDARY 2: RESEARCHER 3) */}
              <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between space-y-3 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span>Seed Slot 3 (Secondary 2)</span>
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono font-medium">
                    Co-Investigator
                  </span>
                </div>

                <div className="space-y-3 flex-1 flex flex-col justify-start">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Researcher 3 Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter researcher name"
                      value={slot3.name}
                      onChange={(e) => handleUpdateSubSlot(1, 'name', e.target.value)}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 h-4 leading-4 truncate">
                      Date of Birth
                    </label>
                    <input
                      type="text"
                      placeholder="00/00/0000"
                      value={slot3.dob}
                      onChange={(e) => handleUpdateSubSlot(1, 'dob', e.target.value)}
                      className="w-full h-9 bg-slate-950 border border-slate-800 rounded-lg px-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIVE DEFAULT UNIT SYSTEM (IMPERIAL DEFAULT, SI TOGGLEABLE) */}
            <div className="pt-2 border-t border-slate-900 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block">
                  Measurement Unit System
                </span>
                <span className="text-[10px] text-slate-500">
                  Select active unit conventions for measurement telemetry and analytical readouts
                </span>
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, unitSystem: 'imperial' }))}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    (formData.unitSystem || 'imperial').toLowerCase() === 'imperial'
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Imperial (ft/s, lb, °F)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, unitSystem: 'si' }))}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    (formData.unitSystem || 'imperial').toLowerCase() === 'si'
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  SI Metric (m/s, kg, K)
                </button>
              </div>
            </div>

            {syncStatus && (
              <div className="p-2.5 rounded-lg bg-cyan-950/40 border border-cyan-800/50 text-cyan-300 text-[11px] flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{syncStatus}</span>
              </div>
            )}

            {/* BUTTONS */}
            <div className="pt-3 border-t border-slate-900 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetToPresetFree}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs transition-colors flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Preset-Free Defaults</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-bold text-xs transition-colors flex items-center space-x-1.5 shadow-lg shadow-cyan-950/50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving & Syncing...' : 'Save & Sync Anchors'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* MODAL FOOTER */}
        <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>Non-Commercial Scientific Instrument ($0 USD Lock)</span>
          <span>Private Browser &amp; Account Persistence</span>
        </div>
      </div>
    </div>
  );
}
