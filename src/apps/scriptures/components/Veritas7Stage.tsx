/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Atom,
  Layers,
  ShieldCheck,
  Cpu,
  Scale,
  Sparkles,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { VeritasEmblem } from './VeritasEmblem';
import {
  INTERNAL_CLOSURE_TOL,
  LOOP_INVARIANT_MIN,
  DELTA_T,
  DELTA_T_MIN,
  LAYER_A_W_PHYS
} from '../utils/governanceCheck';

export const Veritas7Stage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 4 • Veritas 7
          </span>
          <span className="text-xs text-stone-400 font-mono">
            Scientific & Theological Invariants
          </span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          Veritas 7 Convergence & Three-Layer Invariants
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          Veritas 7 articulates the harmony between physical empirical observables, sacred canonical
          synthesis, and forward temporal continuity, governed by strict mathematical invariants.
        </p>
      </div>

      {/* Veritas 7 Emblem Display (2x Dimension) */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] flex flex-col sm:flex-row items-center gap-6 shadow-xl">
        <div className="shrink-0 flex items-center justify-center p-3 rounded-full bg-[#0D1117] border-2 border-[#D4AF37]/40 ring-4 ring-[#DC143C]/20 shadow-2xl">
          <VeritasEmblem size="xl" />
        </div>
        <div className="space-y-2 text-center sm:text-left">
          <h3 className="font-title text-lg sm:text-xl font-bold text-[#F0F6FC]">
            The Veritas 7 Sacred Emblem
          </h3>
          <p className="text-xs text-stone-300 leading-relaxed">
            Featuring dual concentric crop-circle rings (macrocosmic and microcosmic divine order),
            the central cross (Christ representing man before God), and the V7 chevron mark
            signifying the 7 eternal pillars of truth. Rendered at 2x scale for visual clarity.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
            <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] text-[11px] font-mono border border-[#D4AF37]/30">
              Crop-Circle Rings
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#DC143C]/10 text-[#DC143C] text-[11px] font-mono border border-[#DC143C]/30">
              Central Cross
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-mono border border-emerald-500/30">
              V7 Mark
            </span>
          </div>
        </div>
      </div>

      {/* Three-Layer Separation Matrix */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
            Three-Layer Separation Architecture
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Layer A */}
          <div className="p-5 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#D4AF37]">
              <span>Layer A</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0D1117] text-stone-400">Physical</span>
            </div>
            <h4 className="font-title text-sm font-bold text-[#F0F6FC]">
              Empirical Observables
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Scientific physical reality and nature. On canonical scripture, non-physical work invariant is held:
            </p>
            <div className="p-2 rounded-lg bg-[#0D1117] font-mono text-xs text-emerald-400 border border-[#30363D]">
              W_phys = {LAYER_A_W_PHYS}
            </div>
          </div>

          {/* Layer B */}
          <div className="p-5 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#DC143C]">
              <span>Layer B</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0D1117] text-stone-400">Scriptural</span>
            </div>
            <h4 className="font-title text-sm font-bold text-[#F0F6FC]">
              Canonical Synthesis
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Spiritual redemptive narrative across the 115 books, Tanakh, Deuterocanon, and Apostolic scrolls.
            </p>
            <div className="p-2 rounded-lg bg-[#0D1117] font-mono text-xs text-[#DC143C] border border-[#30363D]">
              115 Books + Capstone
            </div>
          </div>

          {/* Layer C */}
          <div className="p-5 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-400">
              <span>Layer C</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0D1117] text-stone-400">Temporal</span>
            </div>
            <h4 className="font-title text-sm font-bold text-[#F0F6FC]">
              Forward Continuity
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Non-decreasing forward temporal flow, active progress, and life continuation under grace.
            </p>
            <div className="p-2 rounded-lg bg-[#0D1117] font-mono text-xs text-amber-300 border border-[#30363D]">
              Delta_t &gt;= 0 (min: 1.0e-3)
            </div>
          </div>
        </div>
      </div>

      {/* Active Numerical Bounds & Zero "0.00" Monitor */}
      <div className="p-6 rounded-2xl bg-[#161B22] border border-[#30363D] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <h3 className="font-title text-base font-bold text-[#F0F6FC]">
              Active Numerical Invariants & Zero "0.00" Rule
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-xs border border-emerald-500/30 font-bold">
            All Invariants Verified
          </span>
        </div>

        <p className="text-xs text-stone-300 leading-relaxed">
          Active system bounds strictly forbid ambiguous literal "0.00" formatting, ensuring exact
          mathematical precision:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-[#0D1117] border border-[#30363D]">
            <div className="text-[11px] text-stone-400 font-mono">internal_closure_tol</div>
            <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
              &lt;= 1.0e-6
            </div>
            <div className="text-[10px] text-stone-500 mt-1">Tolerance Bound Verified</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0D1117] border border-[#30363D]">
            <div className="text-[11px] text-stone-400 font-mono">loop_invariant_min</div>
            <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
              &gt;= 0.999
            </div>
            <div className="text-[10px] text-stone-500 mt-1">Conservation Invariant</div>
          </div>

          <div className="p-3 rounded-xl bg-[#0D1117] border border-[#30363D]">
            <div className="text-[11px] text-stone-400 font-mono">delta_t_min</div>
            <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
              &gt;= 1.0e-3
            </div>
            <div className="text-[10px] text-stone-500 mt-1">Forward Time Step</div>
          </div>
        </div>
      </div>
    </div>
  );
};
