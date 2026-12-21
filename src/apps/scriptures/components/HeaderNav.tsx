/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  PlayCircle,
  Scale,
  Atom,
  Scroll,
  AudioWaveform,
  Activity,
  MessageSquare,
  Sparkles,
  Compass,
  Clock,
  ShieldCheck,
  Languages,
  Moon,
  Sun,
  Palette,
  Cloud,
  Download,
  ChevronDown,
  X
} from 'lucide-react';
import { AppFunction, ReaderTheme } from '../types/scripture';
import { SupportedLanguage, SUPPORTED_LANGUAGES, TranslationDictionary } from '../data/translations';
import { VeritasEmblem } from './VeritasEmblem';

interface HeaderNavProps {
  activeFunction: AppFunction;
  onSelectFunction: (fn: AppFunction) => void;
  isKidsMode: boolean;
  onToggleKidsMode: () => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  theme: ReaderTheme;
  onThemeChange: (theme: ReaderTheme) => void;
  activeTraditionName: string;
  onOpenTraditionSelector: () => void;
  activeSlotName: string;
  onOpenScheduleModal: () => void;
  onOpenDiagnostics: () => void;
  onOpenCloudSync?: () => void;
  onOpenDownload?: () => void;
  isCloudSynced?: boolean;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeFunction,
  onSelectFunction,
  isKidsMode,
  onToggleKidsMode,
  isChatOpen,
  onToggleChat,
  currentLanguage,
  onLanguageChange,
  theme,
  onThemeChange,
  activeTraditionName,
  onOpenTraditionSelector,
  activeSlotName,
  onOpenScheduleModal,
  onOpenDiagnostics,
  onOpenCloudSync,
  onOpenDownload,
  isCloudSynced
}) => {
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  // The 7-Function Switcher in exact order as specified:
  const functionsList: { id: AppFunction; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'canon', label: 'Canon & Reader', icon: BookOpen },
    { id: 'story', label: 'Continuous Story', icon: PlayCircle },
    { id: 'legal', label: 'Legal Guide', icon: Scale },
    { id: 'veritas', label: 'Veritas 7', icon: Atom },
    { id: 'priesthood', label: 'Priesthood / WWJD', icon: Scroll },
    { id: 'audio', label: 'Voice & Audio', icon: AudioWaveform },
    { id: 'wellbeing', label: 'Well-Being & Log', icon: Activity }
  ];

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <header
      className="sticky top-0 z-50 w-full bg-[#0D1117]/95 backdrop-blur-md border-b border-[#30363D] shadow-md transition-colors"
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2 flex items-center justify-between gap-2 flex-wrap lg:flex-nowrap">
        {/* Left: Gold & Crimson Veritas Emblem + App Title */}
        <div className="flex items-center gap-2 shrink-0">
          <VeritasEmblem size="sm" />
          <div className="flex flex-col">
            <h1 className="font-title text-sm sm:text-base font-extrabold tracking-tight text-[#F0F6FC] leading-none flex items-center gap-1.5">
              <span>The Voice of God</span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-[#DC143C]/20 text-[#DC143C] border border-[#DC143C]/30 font-semibold">
                $0 Non-Commercial
              </span>
            </h1>
            <span className="text-[10px] text-[#D4AF37] font-mono leading-tight">
              Unified Convergence Under God ©
            </span>
          </div>

          {/* Chat Toggle (Zone 1 Start-Edge Conversational Panel) */}
          <button
            onClick={onToggleChat}
            className={`ml-1 sm:ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              isChatOpen
                ? 'bg-[#DC143C] text-white border-[#DC143C]'
                : 'bg-[#161B22] text-[#F0F6FC] border-[#30363D] hover:border-[#D4AF37]/60'
            }`}
            title="Toggle Zone 1 Conversational Study Panel"
            aria-label="Toggle study chat"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="hidden md:inline">Study Chat</span>
          </button>

          {/* One-Tap Child / Easy Entry Mode Toggle */}
          <button
            onClick={onToggleKidsMode}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              isKidsMode
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/50'
            }`}
            title="Toggle Child / Easy Entry Mode (Coloring, Stories, Games)"
            aria-label="Toggle Child Easy Entry Mode"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Kids / Easy Mode</span>
          </button>
        </div>

        {/* Center: The 7-Function Switcher in exact required order */}
        <nav
          className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none order-3 lg:order-2 w-full lg:w-auto justify-start lg:justify-center border-t lg:border-t-0 border-[#30363D]/60 pt-2 lg:pt-0"
          aria-label="7 Primary Sub-App Functions"
        >
          {functionsList.map((fn, idx) => {
            const Icon = fn.icon;
            const isActive = activeFunction === fn.id && !isKidsMode;
            return (
              <button
                key={fn.id}
                onClick={() => {
                  if (isKidsMode) onToggleKidsMode();
                  onSelectFunction(fn.id);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#161B22] text-[#F0F6FC] border border-[#D4AF37] shadow-xs'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-[#161B22]/60'
                }`}
                title={`Function ${idx + 1}: ${fn.label}`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? 'text-[#D4AF37]' : 'text-stone-400'
                  }`}
                />
                <span className="text-[11px] font-medium">{fn.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Tradition Badge, Schedule, Themes, 27 Languages, Diagnostics */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 order-2 lg:order-3">
          {/* 4-Tier Tradition Selector */}
          <button
            onClick={onOpenTraditionSelector}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161B22] hover:bg-[#21262D] text-[#F0F6FC] text-xs font-medium border border-[#30363D] transition-colors cursor-pointer"
            title="Tradition Profile & 4-Tier Hierarchy"
          >
            <Compass className="w-3.5 h-3.5 text-[#DC143C]" />
            <span className="truncate max-w-[85px] sm:max-w-[120px]">{activeTraditionName}</span>
          </button>

          {/* Daily Schedule Slot */}
          <button
            onClick={onOpenScheduleModal}
            className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 text-xs font-medium border border-emerald-800/60 transition-colors cursor-pointer"
            title="Daily Bible Study Schedule"
          >
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span className="truncate max-w-[110px]">{activeSlotName}</span>
          </button>

          {/* Theme Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowThemeMenu(!showThemeMenu);
                setShowLanguageMenu(false);
              }}
              className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-[#161B22] border border-[#30363D] transition-colors cursor-pointer"
              title={`Theme: ${theme.toUpperCase()}`}
              aria-label="Select color theme"
            >
              <Palette className="w-3.5 h-3.5 text-[#D4AF37]" />
            </button>

            {showThemeMenu && (
              <div
                className="absolute right-0 mt-2 w-48 bg-[#161B22] rounded-2xl shadow-2xl border border-[#30363D] p-2 z-50 animate-in fade-in slide-in-from-top-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[10px] font-mono uppercase text-stone-400 px-2 py-1 border-b border-[#30363D]">
                  Color Theme
                </div>
                <div className="mt-1 space-y-1">
                  <button
                    onClick={() => {
                      onThemeChange('dark');
                      setShowThemeMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[#DC143C]/20 text-[#DC143C] font-bold border border-[#DC143C]/40'
                        : 'text-stone-300 hover:bg-[#21262D]'
                    }`}
                  >
                    <span>Dark Mode (Default)</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0D1117] border border-[#DC143C]" />
                  </button>
                  <button
                    onClick={() => {
                      onThemeChange('light');
                      setShowThemeMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[#DC143C]/20 text-[#DC143C] font-bold border border-[#DC143C]/40'
                        : 'text-stone-300 hover:bg-[#21262D]'
                    }`}
                  >
                    <span>Light Mode</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-stone-300" />
                  </button>
                  <button
                    onClick={() => {
                      onThemeChange('sepia');
                      setShowThemeMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                      theme === 'sepia'
                        ? 'bg-[#DC143C]/20 text-[#DC143C] font-bold border border-[#DC143C]/40'
                        : 'text-stone-300 hover:bg-[#21262D]'
                    }`}
                  >
                    <span>Sepia Parchment</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F4E5C3] border border-[#996515]" />
                  </button>
                  <button
                    onClick={() => {
                      onThemeChange('high-contrast');
                      setShowThemeMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                      theme === 'high-contrast'
                        ? 'bg-[#DC143C]/20 text-[#DC143C] font-bold border border-[#DC143C]/40'
                        : 'text-stone-300 hover:bg-[#21262D]'
                    }`}
                  >
                    <span>High Contrast</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-black border border-yellow-400" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 27-Language Selector (Neutral, no country flags) */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLanguageMenu(!showLanguageMenu);
                setShowThemeMenu(false);
              }}
              className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-[#161B22] border border-[#30363D] transition-colors cursor-pointer"
              title={`Language: ${currentLangObj.name} (${currentLangObj.nativeName})`}
              aria-label="Select translation language"
            >
              <Languages className="w-3.5 h-3.5 text-[#F0F6FC]" />
            </button>

            {showLanguageMenu && (
              <div
                className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto bg-[#161B22] rounded-2xl shadow-2xl border border-[#30363D] p-2 z-50 animate-in fade-in slide-in-from-top-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[10px] font-mono uppercase text-stone-400 px-2 py-1 border-b border-[#30363D] flex items-center justify-between">
                  <span>27 Neutral Languages</span>
                  <span className="text-[9px] text-[#D4AF37]">RTL-Aware</span>
                </div>
                <div className="mt-1 space-y-0.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onLanguageChange(lang.code);
                        setShowLanguageMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                        currentLanguage === lang.code
                          ? 'bg-[#DC143C] text-white font-bold'
                          : 'text-stone-300 hover:bg-[#21262D]'
                      }`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-[11px] opacity-70 font-mono">
                        {lang.nativeName} {lang.direction === 'rtl' ? '(RTL)' : ''}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Self-Verification Diagnostics Badge */}
          <button
            onClick={onOpenDiagnostics}
            className="p-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/50 border border-emerald-800/60 transition-colors cursor-pointer"
            title="Self-Verifying Diagnostic Check [PASS]"
            aria-label="Open Diagnostics"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
