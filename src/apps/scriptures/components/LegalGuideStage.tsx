/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Scale,
  ShieldCheck,
  DollarSign,
  FileText,
  Lock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { NON_COMMERCIAL_USD } from '../utils/governanceCheck';

export const LegalGuideStage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 3 • Legal Guide & Governance
          </span>
          <span className="text-xs text-stone-400 font-mono">
            Strict $0 Non-Commercial License
          </span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          Governance, Fair Use & Non-Commercial Concordance
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          The Voice of God and Unified Convergence Under God (UCUG) are governed by strict ethical,
          legal, and copyright standards ensuring perpetual $0 public access, scholarly integrity,
          and protection of personal conscience.
        </p>
      </div>

      {/* Primary Governance Invariants Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* $0 Non-Commercial Invariant */}
        <div className="p-5 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-2.5">
          <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-sm">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Strict $0 Non-Commercial Rule</span>
          </div>
          <div className="font-mono text-xl text-emerald-400 font-bold">
            non_commercial_usd = {NON_COMMERCIAL_USD}
          </div>
          <p className="text-xs text-stone-300 leading-relaxed">
            The entire 115-book corpus, audio read-along, scholarly apparatus, and sub-apps are
            freely provided without paywalls, subscriptions, paid feature gating, or commercial monetization.
          </p>
        </div>

        {/* Meaning of the "©" Mark */}
        <div className="p-5 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-2.5">
          <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-[#DC143C]" />
            <span>The Meaning of the "©" Mark</span>
          </div>
          <div className="font-mono text-sm text-[#D4AF37] font-bold">
            Correlated Under UCUG ©
          </div>
          <p className="text-xs text-stone-300 leading-relaxed">
            In UCUG, <strong>"©"</strong> does NOT signify proprietary commercial monopoly or fee extraction.
            It designates <em>little Christs</em> and sacred fellowship under divine grace, affirming human
            brotherhood and stewardship of truth.
          </p>
        </div>
      </div>

      {/* Free-Source Gating & Scholar Mode Rules */}
      <div className="p-6 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-[#F0F6FC]">
          <BookOpen className="w-5 h-5 text-[#D4AF37]" />
          <h3>Free-Source Gating & Scholar Mode Fallback</h3>
        </div>
        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
          To protect copyright holders while ensuring comprehensive academic and spiritual exploration:
        </p>
        <ul className="space-y-2.5 text-xs text-stone-300">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Public Domain & Open Access Texts:</strong> All 115 books in the continuous canon
              are derived from ancient public domain manuscripts and unmerged historical texts.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Scholar Mode Fallback:</strong> Where modern copyrighted translations exist with
              no free publication available (<code className="font-mono text-[11px] text-[#D4AF37]">no_free_publication_available: true</code>),
              the application provides concise educational summaries and denotes chapter/verse citations
              without reproducing proprietary text verbatim.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Preset-Free Shared Templates:</strong> Shared templates default to neutral preset-free
              values (<code className="font-mono text-[11px] text-[#D4AF37]">00000000</code> / <code className="font-mono text-[11px] text-[#D4AF37]">00/00/0000</code>),
              with user profile seed slots strictly isolated in client state (capped at 3 slots).
            </span>
          </li>
        </ul>
      </div>

      {/* Privacy Hygiene & Internal ID Scrubbing */}
      <div className="p-6 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-3">
        <div className="flex items-center gap-2 text-base font-bold text-[#F0F6FC]">
          <Lock className="w-5 h-5 text-emerald-400" />
          <h3>Privacy Hygiene & ID Sanitization Guarantee</h3>
        </div>
        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
          Zero internal Drive IDs, personal database tokens, or real-world author names are exposed
          in client UI outputs. All data processing occurs locally on your device or via secure,
          isolated proxy routes.
        </p>
      </div>
    </div>
  );
};
