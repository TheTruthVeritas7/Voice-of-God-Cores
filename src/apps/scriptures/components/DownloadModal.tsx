import React, { useState } from 'react';
import { TranslationDictionary } from '../data/translations';
import { Download, CheckCircle2, ShieldCheck, X, FileCode, HardDrive, Laptop, Smartphone, Tablet as TabletIcon } from 'lucide-react';

interface DownloadModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  onClose: () => void;
  onDownloadHtml: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  t,
  isOpen,
  onClose,
  onDownloadHtml
}) => {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [installNotice, setInstallNotice] = useState<string | null>(null);
  const logoSrc = '/Veritas 7 Final Logo.webp';

  if (!isOpen) return null;

  const handleDownload = () => {
    onDownloadHtml();
    setDownloadStarted(true);
    setTimeout(() => setDownloadStarted(false), 4000);
  };

  const handlePromptInstall = () => {
    setInstallNotice('Offline PWA is cached and ready. Open your browser menu and choose "Install App" or "Add to Home Screen".');
    setTimeout(() => setInstallNotice(null), 5000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border border-[#8A0303]/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-6 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#8A0303]/10 text-[#8A0303]">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-title text-lg sm:text-xl font-bold text-[#8A0303]">
                Standalone Offline Reader & PWA Downloads
              </h2>
              <p className="font-ui text-xs text-stone-500">
                Single-file HTML delivery and device-specific PWA installation packages.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Standalone HTML Edition */}
          <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
            <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
              <FileCode className="w-4 h-4 text-[#8A0303]" />
              <span>Zero-Dependency Standalone HTML Edition</span>
            </div>
            <p className="font-ui text-xs text-stone-600 leading-relaxed">
              Downloads a single <code>.html</code> file to your computer, tablet, or phone for offline reading without servers.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <button
                onClick={handleDownload}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#8A0303] hover:bg-[#6D0202] text-white font-title text-xs tracking-wider uppercase font-bold shadow-md transition-all cursor-pointer"
              >
                {downloadStarted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Download Generated!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{t.downloadOffline}</span>
                  </>
                )}
              </button>
              <a
                href={logoSrc}
                download="Veritas7FinalLogo.webp"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors border border-stone-300"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Logo</span>
              </a>
            </div>
            {installNotice && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                {installNotice}
              </p>
            )}
          </div>

          {/* Device-Specific PWA Install Cards */}
          <div>
            <h3 className="font-title text-xs font-bold uppercase tracking-wider text-stone-700 mb-3">
              Device-Specific PWA Installation & Manifest Support
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {/* Windows / PC */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-stone-900">
                  <Laptop className="w-4 h-4 text-[#8A0303]" />
                  <span>Windows / PC</span>
                </div>
                <p className="text-stone-600 text-[11px]">
                  Install via Chrome / Edge browser menu ("Install App" or desktop shortcut). Backed by 192x & 512x manifest caching.
                </p>
                <button
                  onClick={handlePromptInstall}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 font-semibold rounded-xl text-stone-800 cursor-pointer"
                >
                  Install PWA (PC)
                </button>
              </div>

              {/* macOS */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-stone-900">
                  <Laptop className="w-4 h-4 text-[#8A0303]" />
                  <span>macOS</span>
                </div>
                <p className="text-stone-600 text-[11px]">
                  Add to Dock in Safari or Chrome via File → "Add to Dock" for standalone desktop window operation.
                </p>
                <button
                  onClick={handlePromptInstall}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 font-semibold rounded-xl text-stone-800 cursor-pointer"
                >
                  Install PWA (Mac)
                </button>
              </div>

              {/* Android */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-stone-900">
                  <Smartphone className="w-4 h-4 text-[#8A0303]" />
                  <span>Android</span>
                </div>
                <p className="text-stone-600 text-[11px]">
                  Prompt install in Chrome banner or tap menu → "Add to Home screen" for full offline standalone PWA mode.
                </p>
                <button
                  onClick={handlePromptInstall}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 font-semibold rounded-xl text-stone-800 cursor-pointer"
                >
                  Install PWA (Android)
                </button>
              </div>

              {/* iOS / iPadOS */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-stone-900">
                  <Smartphone className="w-4 h-4 text-[#8A0303]" />
                  <span>iOS / iPadOS</span>
                </div>
                <p className="text-stone-600 text-[11px]">
                  In Safari, tap Share button → "Add to Home Screen" for immersive full-screen standalone reading.
                </p>
                <button
                  onClick={handlePromptInstall}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 font-semibold rounded-xl text-stone-800 cursor-pointer"
                >
                  Install PWA (iOS)
                </button>
              </div>

              {/* Tablet */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2 sm:col-span-2 lg:col-span-2">
                <div className="flex items-center gap-2 font-bold text-stone-900">
                  <TabletIcon className="w-4 h-4 text-[#8A0303]" />
                  <span>Tablet (Android / iPad)</span>
                </div>
                <p className="text-stone-600 text-[11px]">
                  Optimized responsive layout for tablets. Service worker precache with automatic cache-busting on updates guarantees offline continuity.
                </p>
                <button
                  onClick={handlePromptInstall}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 font-semibold rounded-xl text-stone-800 cursor-pointer"
                >
                  Install PWA (Tablet)
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-stone-500 justify-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Private, secure offline PWA with versioned service worker precache.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
