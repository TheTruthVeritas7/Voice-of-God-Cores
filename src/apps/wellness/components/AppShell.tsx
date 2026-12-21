import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Database,
  Droplets,
  Flower2,
  Footprints,
  Menu,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { AppViewKey, useAppState } from '../state/AppStateContext';
import { PROFILE_SLOTS, ProfileSlotId } from '../utils/governance';
import { getSlotAnchorDetails } from '../utils/anchorSchema';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface NavGroup {
  label: string;
  items: { key: AppViewKey; label: string; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Daily Practice',
    items: [
      { key: 'dashboard', label: 'Fuel & Hydration', icon: <Droplets className="w-4 h-4 shrink-0" /> },
      { key: 'physical', label: 'Physical Baseline', icon: <Activity className="w-4 h-4 shrink-0" /> },
      { key: 'devices', label: 'Device Import', icon: <Footprints className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    label: 'Rhythm & Counsel',
    items: [
      { key: 'prayers', label: 'Prayer & Love Letters', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
      { key: 'wwjd', label: 'WWJD Sermons', icon: <Compass className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    label: 'Kitchen & Care',
    items: [
      { key: 'exclusions', label: 'Allergy Engine', icon: <ShieldAlert className="w-4 h-4 shrink-0" /> },
      { key: 'cookbook', label: 'Cookbook', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
      { key: 'naturalcare', label: 'Natural Care', icon: <Flower2 className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    label: 'System',
    items: [
      { key: 'portability', label: 'Data & Audit', icon: <Database className="w-4 h-4 shrink-0" /> },
    ],
  },
];

const VIEW_TITLES: Record<AppViewKey, string> = {
  dashboard: 'Waking-Day Fuel & Hydration',
  physical: 'Physical Baseline',
  devices: 'Device Import',
  prayers: 'Daily Prayer & Love Letters',
  exclusions: 'Allergy Engine',
  cookbook: 'Cookbook',
  naturalcare: 'Natural Care',
  wwjd: 'WWJD Sermons',
  portability: 'Data & Audit',
};

const LogoBadge: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => (
  <BrandLogo size={size} />
);

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeView,
    setActiveView,
    activeSlot,
    selectSlot,
    slotInfo,
    sharedAnchor,
    unitSystem,
    setUnitSystem,
    currentUser,
    syncStatus,
    setIsAuthModalOpen,
    setIsUpdateModalOpen,
  } = useAppState();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (view: AppViewKey) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Lockup */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.07] shrink-0">
        <button
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
        >
          <LogoBadge />
          <span className="text-[15px] font-bold tracking-tight text-slate-50 whitespace-nowrap">
            Live With God
          </span>
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Application Sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-2.5 pb-1 text-[11px] font-medium text-slate-500 tracking-wide">
              {group.label}
            </p>
            {group.items.map((item) => {
              const isActive = activeView === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavigate(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isActive
                      ? 'bg-sky-500/12 text-sky-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] font-medium'
                  }`}
                >
                  <span className={isActive ? 'text-sky-400' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom 3-Slot Anchor Switcher (Strictly 3 total slots, no 4th slot) */}
      <div className="p-3 border-t border-white/[0.07] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-medium text-slate-500">Profile Slots (3 max)</span>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setIsAuthModalOpen(true);
            }}
            className="text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            Edit anchors
          </button>
        </div>

        <div className="space-y-1">
          {PROFILE_SLOTS.map((s) => {
            const info = getSlotAnchorDetails(sharedAnchor, s.id as ProfileSlotId);
            const selected = activeSlot === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  selectSlot(s.id);
                  setMobileMenuOpen(false);
                }}
                aria-label={`Select ${info.defaultLabel}: ${info.displayName}`}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  selected
                    ? 'bg-white/[0.08] text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                <span className="truncate">{info.displayName}</span>
                <span className="text-[10px] font-mono text-slate-500 shrink-0 ml-2">
                  S{info.slotNumber}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>Non-Commercial · $0</span>
          <span>{syncStatus === 'synced' ? 'Cloud synced' : 'Local ready'}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090c12] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-[#0c1018] border-r border-white/[0.07] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0c1018] border-r border-white/[0.08] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Workspace Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Single-Row Top Header */}
        <header className="sticky top-0 z-30 h-14 bg-[#090c12]/90 backdrop-blur-md border-b border-white/[0.07] px-4 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/[0.06] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden shrink-0">
              <LogoBadge size="sm" />
            </div>
            <div className="hidden sm:flex items-center gap-2 min-w-0 text-sm">
              <span className="text-slate-500 whitespace-nowrap">
                {slotInfo.displayName}
              </span>
              <span className="text-slate-700" aria-hidden="true">/</span>
              <h1 className="font-semibold text-slate-100 truncate whitespace-nowrap">
                {VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          {/* Right: Compact Interactive Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Segmented Imperial / Metric toggle */}
            <div className="flex items-center p-0.5 rounded-lg bg-[#0f141e] border border-white/[0.08]">
              <button
                onClick={() => setUnitSystem('imperial')}
                aria-label="Set Imperial Units"
                aria-pressed={unitSystem === 'imperial'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  unitSystem === 'imperial'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Imperial
              </button>
              <button
                onClick={() => setUnitSystem('metric')}
                aria-label="Set Metric Units"
                aria-pressed={unitSystem === 'metric'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  unitSystem === 'metric'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Metric
              </button>
            </div>

            <button
              onClick={() => setIsUpdateModalOpen(true)}
              aria-label="Open Update Gate"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#0f141e] hover:bg-white/[0.06] border border-white/[0.08] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>Update Gate</span>
            </button>

            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserCircle className="w-3.5 h-3.5" />
              <span className="max-w-[92px] truncate">
                {currentUser ? slotInfo.displayName : 'Sign In'}
              </span>
            </button>

            <div className="hidden md:block">
              <PWAInstallButton />
            </div>
          </div>
        </header>

        {/* Active View Content — only active view is mounted */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
