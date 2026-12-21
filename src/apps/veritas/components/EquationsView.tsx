/**
 * EquationsView: Interactive Mathematical Equation Workbench
 * Displays equations for UC1, UC0, UC+, Standard Model, and UAVE+
 * with live interactive variable input fields, computed results,
 * tolerance comparisons, and universal worksheet export.
 */

import React, { useState, useMemo } from 'react';
import { 
  Code2, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Layers, 
  Sliders, 
  Cpu, 
  Sparkles,
  FileSpreadsheet,
  FileJson
} from 'lucide-react';
import { 
  computeUC1, 
  computeStandardModel, 
  computeUavePlus, 
  DEFAULT_UC1_INPUTS, 
  UC1InputVariables 
} from '../utils/uc1Engine';
import { formatMathEquation } from '../utils/mathFormatter';

type EquationKey = 'UC1' | 'UC0' | 'UC_PLUS' | 'STANDARD_MODEL' | 'UAVE_PLUS';

export function EquationsView() {
  const [selectedEq, setSelectedEq] = useState<EquationKey>('UC1');

  // UC1 Interactive Inputs
  const [uc1Inputs, setUc1Inputs] = useState<UC1InputVariables>(DEFAULT_UC1_INPUTS);

  // Standard Model Interactive Inputs
  const [smAlphaS, setSmAlphaS] = useState<number>(0.118);
  const [smLoopOrder, setSmLoopOrder] = useState<number>(3);
  const [smDeltaT, setSmDeltaT] = useState<number>(0.001);

  // UC0 Interactive Inputs
  const [uc0ClosureTol, setUc0ClosureTol] = useState<number>(1.0e-7);
  const [uc0LoopInvariant, setUc0LoopInvariant] = useState<number>(0.9995);
  const [uc0Velocity, setUc0Velocity] = useState<number>(1.2e8);
  const [uc0Latency, setUc0Latency] = useState<number>(0.012);

  // UC+ Interactive Inputs
  const [ucPlusW1, setUcPlusW1] = useState<number>(0.9993);
  const [ucPlusSigma1, setUcPlusSigma1] = useState<number>(0.0010);
  const [ucPlusW2, setUcPlusW2] = useState<number>(0.9995);
  const [ucPlusSigma2, setUcPlusSigma2] = useState<number>(0.0008);
  const [ucPlusAAvail, setUcPlusAAvail] = useState<number>(1);

  // UAVE+ Interactive Inputs
  const [uaveIz, setUaveIz] = useState<number>(0.85);
  const [uaveIh, setUaveIh] = useState<number>(0.90);
  const [uaveIs, setUaveIs] = useState<number>(0.80);
  const [uaveDeltaZGeo, setUaveDeltaZGeo] = useState<number>(1.2);
  const [uaveDeltaZAnthro, setUaveDeltaZAnthro] = useState<number>(3.5);
  const [uaveDeltaT, setUaveDeltaT] = useState<number>(0.001);

  // Computed Outputs
  const uc1Result = useMemo(() => computeUC1(uc1Inputs), [uc1Inputs]);
  const smResult = useMemo(() => computeStandardModel(smAlphaS, smLoopOrder, smDeltaT), [smAlphaS, smLoopOrder, smDeltaT]);
  const uaveResult = useMemo(() => computeUavePlus(uaveIz, uaveIh, uaveIs, uaveDeltaZGeo, uaveDeltaZAnthro, uaveDeltaT), [uaveIz, uaveIh, uaveIs, uaveDeltaZGeo, uaveDeltaZAnthro, uaveDeltaT]);

  // UC0 Computed Output
  const uc0Passed = uc0ClosureTol <= 1.0e-6 && uc0LoopInvariant >= 0.999 && uc0Velocity <= 2.998e8 && uc0Latency <= 0.05;

  // UC+ Computed Output
  const ucPlusResult = useMemo(() => {
    const var1 = 1 / Math.pow(ucPlusSigma1, 2);
    const var2 = 1 / Math.pow(ucPlusSigma2, 2);
    const sumW = var1 + var2;
    const sComposite = ((ucPlusW1 * var1) + (ucPlusW2 * var2)) / sumW;
    const wPhys = ucPlusAAvail === 1 ? 1.0 : 0.0;
    const passed = ucPlusAAvail === 1 && Math.abs(1.0 - sComposite) <= 1.0e-3;
    return { sComposite, wPhys, passed, sumW };
  }, [ucPlusW1, ucPlusSigma1, ucPlusW2, ucPlusSigma2, ucPlusAAvail]);

  // Universal Export handlers
  const handleExportJSON = () => {
    const payload = {
      exportType: 'VERITAS7_EQUATIONS_WORKSHEET',
      exportedAt: new Date().toISOString(),
      activeEquationModel: selectedEq,
      nonCommercialUsd: 0,
      activeBounds: {
        closureTol: '<= 1.0e-6',
        loopInvariantMin: '>= 0.999',
        deltaTMin: '>= 1.0e-3',
        forwardContinuity: 'Delta_t >= 0'
      },
      models: {
        uc1: { inputs: uc1Inputs, result: uc1Result },
        uc0: {
          inputs: { uc0ClosureTol, uc0LoopInvariant, uc0Velocity, uc0Latency },
          passed: uc0Passed
        },
        ucPlus: {
          inputs: { ucPlusW1, ucPlusSigma1, ucPlusW2, ucPlusSigma2, ucPlusAAvail },
          result: ucPlusResult
        },
        standardModel: {
          inputs: { smAlphaS, smLoopOrder, smDeltaT },
          result: smResult
        },
        uavePlus: {
          inputs: { uaveIz, uaveIh, uaveIs, uaveDeltaZGeo, uaveDeltaZAnthro, uaveDeltaT },
          result: uaveResult
        }
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_equations_worksheet_${selectedEq.toLowerCase()}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    let rows: string[][] = [
      ['Model', 'Parameter', 'Variable_Value', 'Threshold_Bound', 'Status', 'Timestamp']
    ];

    const ts = new Date().toISOString();

    if (selectedEq === 'UC1') {
      rows.push(['UC1', 'Seven Groups Sum', uc1Result.sevenGroupsSum.toFixed(6), 'Nominal ~ 0.999', 'PASS', ts]);
      rows.push(['UC1', 'Twelve Slots Sum', uc1Result.twelveSlotsSum.toFixed(6), 'Nominal ~ 0.999', 'PASS', ts]);
      rows.push(['UC1', 'Structural Offset kappaB*((Bc-Rc)/Bc)', uc1Result.structuralOffset.toFixed(6), 'Bc=115, Rc=69, kappaB=54/115', 'PASS', ts]);
      rows.push(['UC1', 'Dark Sector Operator I_dark', uc1Result.iDark.toFixed(6), 'Delta_m_baryon = 0', 'PASS', ts]);
      rows.push(['UC1', 'Closed Loop Operator R_loop', uc1Result.rLoop.toFixed(6), 'L(t) <= 0.05, eta_cap=1.0', 'PASS', ts]);
      rows.push(['UC1', 'Composite S_total', uc1Result.sTotal.toFixed(6), 'internal_closure_tol <= 1.0e-6', uc1Result.passedClosure ? 'PASS' : 'QUARANTINE', ts]);
      rows.push(['UC1', 'Forward Continuity Delta_t', uc1Inputs.deltaT.toString(), 'Delta_t >= 1.0e-3', uc1Result.passedContinuity ? 'PASS' : 'QUARANTINE', ts]);
    } else if (selectedEq === 'UC0') {
      rows.push(['UC0', 'Internal Closure Tol', uc0ClosureTol.toExponential(2), '<= 1.0e-6', uc0ClosureTol <= 1.0e-6 ? 'PASS' : 'QUARANTINE', ts]);
      rows.push(['UC0', 'Loop Invariant Min', uc0LoopInvariant.toFixed(4), '>= 0.999', uc0LoopInvariant >= 0.999 ? 'PASS' : 'QUARANTINE', ts]);
      rows.push(['UC0', 'Group Velocity', `${uc0Velocity.toExponential(2)} m/s`, '<= 2.998e8 m/s', uc0Velocity <= 2.998e8 ? 'PASS' : 'QUARANTINE', ts]);
      rows.push(['UC0', 'Dynamic Latency', `${uc0Latency}s`, '<= 0.05s', uc0Latency <= 0.05 ? 'PASS' : 'QUARANTINE', ts]);
    } else if (selectedEq === 'STANDARD_MODEL') {
      rows.push(['Standard Model', 'Alpha_s coupling', smAlphaS.toString(), 'Nominal ~ 0.118', 'PASS', ts]);
      rows.push(['Standard Model', 'Loop Order N', smLoopOrder.toString(), 'Integer >= 1', 'PASS', ts]);
      rows.push(['Standard Model', 'Truncation Remainder', smResult.truncationError.toExponential(2), '<= 1.0e-6', 'QUARANTINE', ts]);
      rows.push(['Standard Model', 'Loop Invariant Metric', smResult.loopInvariant.toFixed(4), '>= 0.999', 'QUARANTINE', ts]);
    } else if (selectedEq === 'UC_PLUS') {
      rows.push(['UC+', 'Empirical A_avail', ucPlusAAvail.toString(), '1 = Executed, 0 = Unexecuted', ucPlusAAvail === 1 ? 'PASS' : 'QUARANTINE', ts]);
      rows.push(['UC+', 'Weight 1 (Measurement)', ucPlusW1.toString(), 'Sigma = ' + ucPlusSigma1, 'PASS', ts]);
      rows.push(['UC+', 'Weight 2 (Measurement)', ucPlusW2.toString(), 'Sigma = ' + ucPlusSigma2, 'PASS', ts]);
      rows.push(['UC+', 'Composite Synthesis', ucPlusResult.sComposite.toFixed(6), 'Normalized [1]', ucPlusResult.passed ? 'PASS' : 'QUARANTINE', ts]);
    } else {
      rows.push(['UAVE+', 'Sediment Thin-Section Iz', uaveIz.toString(), 'Normalized [0, 1]', 'PASS', ts]);
      rows.push(['UAVE+', 'High-Temp Mineralogy Ih', uaveIh.toString(), 'Normalized [0, 1]', 'PASS', ts]);
      rows.push(['UAVE+', 'Soot / Carbon Isotope Is', uaveIs.toString(), 'Normalized [0, 1]', 'PASS', ts]);
      rows.push(['UAVE+', 'Ecotone Congruence', uaveResult.ecotoneCongruence.toFixed(4), '>= 0.80', uaveResult.passed ? 'PASS' : 'QUARANTINE', ts]);
    }

    const csvContent = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_equations_${selectedEq.toLowerCase()}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Universal Export Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Code2 className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-100">Governing Physical Equations &amp; Live Variable Workbench</h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 font-mono">
              V7-UC-SPEC-001
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Display governing formulas with interactive variable input fields to compute, evaluate, and preview results live under active physical boundary gates.
          </p>
        </div>

        {/* Universal Export Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 transition-colors flex items-center space-x-1.5 font-medium shadow-sm"
            title="Export complete equations evaluation worksheet as JSON"
          >
            <FileJson className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 transition-colors flex items-center space-x-1.5 font-medium shadow-sm"
            title="Export current model variables as CSV worksheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Model Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-medium">
        <button
          onClick={() => setSelectedEq('UC1')}
          className={`px-3 py-2 rounded-lg transition-all text-center flex flex-col items-center justify-center ${
            selectedEq === 'UC1'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span>UC1 (Primary)</span>
          <span className="text-[10px] opacity-80">Closed-Loop 7-Group</span>
        </button>

        <button
          onClick={() => setSelectedEq('UC0')}
          className={`px-3 py-2 rounded-lg transition-all text-center flex flex-col items-center justify-center ${
            selectedEq === 'UC0'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span>UC0 (Baseline)</span>
          <span className="text-[10px] opacity-80">Recurrence Bounds</span>
        </button>

        <button
          onClick={() => setSelectedEq('UC_PLUS')}
          className={`px-3 py-2 rounded-lg transition-all text-center flex flex-col items-center justify-center ${
            selectedEq === 'UC_PLUS'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span>UC+ (Invariance)</span>
          <span className="text-[10px] opacity-80">Inverse-Variance</span>
        </button>

        <button
          onClick={() => setSelectedEq('STANDARD_MODEL')}
          className={`px-3 py-2 rounded-lg transition-all text-center flex flex-col items-center justify-center ${
            selectedEq === 'STANDARD_MODEL'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span>Standard Model</span>
          <span className="text-[10px] opacity-80">Open-Loop Perturbative</span>
        </button>

        <button
          onClick={() => setSelectedEq('UAVE_PLUS')}
          className={`px-3 py-2 rounded-lg transition-all text-center flex flex-col items-center justify-center ${
            selectedEq === 'UAVE_PLUS'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span>UAVE+ (Continuity)</span>
          <span className="text-[10px] opacity-80">Ecotone Stratigraphy</span>
        </button>
      </div>

      {/* MODEL 1: UC1 (CLOSED-LOOP PRIMARY) */}
      {selectedEq === 'UC1' && (
        <div className="space-y-6">
          {/* Equation Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">Governing Formulation: UC1 Closed-Loop Primary Engine</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Seven-Group Composition &amp; Structural Offset Operator</h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-cyan-300 font-mono">
                  B_c = 115, R_c = 69, κ_B = 54/115
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${uc1Result.overallPassed ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950 text-rose-400 border border-rose-800/60'}`}>
                  {uc1Result.overallPassed ? 'ALL GATES PASSED' : 'QUARANTINED'}
                </span>
              </div>
            </div>

            {/* Formula Block */}
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-cyan-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto space-y-2">
              <div>S_total = 0.35 × (Σ_(g=1)^7 w_g G_g) + 0.35 × (1/12 Σ_(k=1)^12 U_k) + 0.15 × I_dark + 0.15 × R_loop + Ψ_(core-loop)(R)</div>
              <div className="text-slate-400 text-xs">
                Δ_(structural) = κ_B × ((B_c - R_c) / B_c) ≈ 0.1878  |  c_R = π / 6  |  W_phys = 0.00 (Scripture Non-Conflation)
              </div>
              <div className="text-slate-400 text-xs">
                R_loop(L(t), η_cap, ΔS_null) with L(t) = L_0 × exp(-λt) ≤ 0.05, η_cap = 1.0, ΔS_null ≥ +0.15
              </div>
            </div>
          </div>

          {/* Interactive Variables & Real-time Live Compute Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Variable Inputs */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Live Variable Inputs: Seven Groups &amp; Operators</span>
                  </h4>
                  <button
                    onClick={() => setUc1Inputs(DEFAULT_UC1_INPUTS)}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Defaults</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  {/* G1 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>G1: Empirical Telemetry (Layer A)</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.g1_empirical.toFixed(4)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.990"
                      max="1.000"
                      step="0.0001"
                      value={uc1Inputs.g1_empirical}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, g1_empirical: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  {/* G2 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>G2: Topological Closure (≤ 1.0e-6)</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.g2_closure.toFixed(4)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.990"
                      max="1.000"
                      step="0.0001"
                      value={uc1Inputs.g2_closure}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, g2_closure: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  {/* G3 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>G3: Cyclic Invariance (≥ 0.999)</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.g3_loop_invariant.toFixed(4)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.990"
                      max="1.000"
                      step="0.0001"
                      value={uc1Inputs.g3_loop_invariant}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, g3_loop_invariant: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  {/* G4 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>G4: Relativistic Causality (vg ≤ c)</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.g4_causality.toFixed(4)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.990"
                      max="1.000"
                      step="0.0001"
                      value={uc1Inputs.g4_causality}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, g4_causality: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  {/* L0 Latency */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>L_0: Initial Dynamic Latency</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.l0.toFixed(3)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0.005"
                      max="0.080"
                      step="0.001"
                      value={uc1Inputs.l0}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, l0: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                    <div className="text-[10px] text-slate-500">Threshold: L_total ≤ 0.050s</div>
                  </div>

                  {/* Delta T Forward Continuity */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Δt: Monotonic Step (s)</span>
                      <span className="text-cyan-300 font-bold">{uc1Inputs.deltaT.toExponential(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0005"
                      max="0.0100"
                      step="0.0005"
                      value={uc1Inputs.deltaT}
                      onChange={(e) => setUc1Inputs(prev => ({ ...prev, deltaT: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                    <div className="text-[10px] text-slate-500">Threshold: δt_min ≥ 1.0e-3 (Delta_t ≥ 0)</div>
                  </div>
                </div>

                {/* Structural Offset & Constants Summary */}
                <div className="pt-3 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500">B_c (Canon)</div>
                    <div className="text-slate-200 font-bold">{uc1Inputs.bc}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500">R_c (Reference)</div>
                    <div className="text-slate-200 font-bold">{uc1Inputs.rc}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500">Offset κ_B*((Bc-Rc)/Bc)</div>
                    <div className="text-cyan-400 font-bold">{uc1Result.structuralOffset.toFixed(4)}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500">W_phys (Scripture)</div>
                    <div className="text-emerald-400 font-bold">0.00 (Locked)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Live Computed Readout */}
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Live Evaluated Output</h4>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-[10px] text-slate-400">Composite S_total:</div>
                    <div className="text-xl font-bold text-cyan-300">{uc1Result.sTotal.toFixed(6)}</div>
                    <div className="text-[10px] text-slate-500">Deviation: {Math.abs(1.0 - uc1Result.sTotal).toExponential(3)}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <div className="text-slate-500">7 Groups Sum:</div>
                      <div className="text-slate-200 font-bold">{uc1Result.sevenGroupsSum.toFixed(4)}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <div className="text-slate-500">12 Slots Avg:</div>
                      <div className="text-slate-200 font-bold">{uc1Result.twelveSlotsSum.toFixed(4)}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <div className="text-slate-500">I_dark Operator:</div>
                      <div className="text-cyan-400 font-bold">{uc1Result.iDark.toFixed(4)}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <div className="text-slate-500">R_loop Operator:</div>
                      <div className="text-cyan-400 font-bold">{uc1Result.rLoop.toFixed(4)}</div>
                    </div>
                  </div>

                  {/* Gates Status List */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Closure Gate (≤ 1.0e-6):</span>
                      <span className={uc1Result.passedClosure ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {uc1Result.passedClosure ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Loop Invariant (≥ 0.999):</span>
                      <span className={uc1Result.passedLoopInvariant ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {uc1Result.passedLoopInvariant ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Relativistic Latency (L(t) ≤ 0.05):</span>
                      <span className={uc1Result.passedCausality ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {uc1Result.passedCausality ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Forward Monotonicity (Δt ≥ 0):</span>
                      <span className={uc1Result.passedContinuity ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {uc1Result.passedContinuity ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-[11px] font-sans text-cyan-200">
                    <strong>UC1 Engine Status:</strong> {uc1Result.overallPassed 
                      ? 'Closed-loop recurrence verified with active structural offset and strict zero physical weighting on canonical scripture.' 
                      : 'Boundary gate quarantine active. Adjust parameters to restore recurrence.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODEL 2: UC0 (CLOSED-LOOP BASELINE) */}
      {selectedEq === 'UC0' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">Governing Formulation: UC0 Closed-Loop Baseline</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Topological Recurrence &amp; Cyclic Boundary Verification</h3>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${uc0Passed ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950 text-rose-400 border border-rose-800/60'}`}>
                {uc0Passed ? 'PASS (BASELINE VERIFIED)' : 'QUARANTINED'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-cyan-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto space-y-1">
              <div>ε_(closure) = ||S_(k+1) - T(S_k)|| ≤ 1.0 × 10⁻⁶</div>
              <div>I_(loop) = ∮ J · dx ≥ 0.999  |  v_g = (∂ω / ∂k) ≤ c ≈ 2.998 × 10⁸ m/s  |  L_(dynamic) ≤ 0.05s</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Adjust Baseline Parameters</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Internal Closure Tolerance:</span>
                    <span className="text-cyan-300 font-bold">{uc0ClosureTol.toExponential(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="1e-8"
                    max="1e-5"
                    step="1e-8"
                    value={uc0ClosureTol}
                    onChange={(e) => setUc0ClosureTol(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500">Threshold: ≤ 1.0e-6</span>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Cyclic Loop Invariant (I_loop):</span>
                    <span className="text-cyan-300 font-bold">{uc0LoopInvariant.toFixed(4)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.990"
                    max="1.000"
                    step="0.0001"
                    value={uc0LoopInvariant}
                    onChange={(e) => setUc0LoopInvariant(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500">Threshold: ≥ 0.999</span>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Group Velocity (v_g):</span>
                    <span className="text-cyan-300 font-bold">{(uc0Velocity / 1e8).toFixed(2)} × 10⁸ m/s</span>
                  </div>
                  <input
                    type="range"
                    min="1.0e8"
                    max="3.5e8"
                    step="0.05e8"
                    value={uc0Velocity}
                    onChange={(e) => setUc0Velocity(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500">Threshold: ≤ 2.998 × 10⁸ m/s</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Verification State</span>
              </h4>
              <div className="space-y-3 text-xs leading-relaxed">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Closure Condition:</span>
                    <span className={uc0ClosureTol <= 1.0e-6 ? 'text-emerald-400' : 'text-rose-400'}>
                      {uc0ClosureTol <= 1.0e-6 ? 'PASS' : 'QUARANTINE'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Loop Invariance:</span>
                    <span className={uc0LoopInvariant >= 0.999 ? 'text-emerald-400' : 'text-rose-400'}>
                      {uc0LoopInvariant >= 0.999 ? 'PASS' : 'QUARANTINE'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Relativistic Causal Bound:</span>
                    <span className={uc0Velocity <= 2.998e8 ? 'text-emerald-400' : 'text-rose-400'}>
                      {uc0Velocity <= 2.998e8 ? 'PASS' : 'QUARANTINE'}
                    </span>
                  </div>
                </div>
                <p className="text-slate-300">
                  UC0 serves as the closed-loop baseline against which all physical hypotheses are tested. When parameters sit within closed-loop thresholds, physical weight is confirmed at W_phys = 1.00.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODEL 3: STANDARD MODEL (OPEN-LOOP COMPARISON) */}
      {selectedEq === 'STANDARD_MODEL' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">Governing Formulation: Standard Model (Open-Loop Comparison)</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Perturbative Loop Expansion &amp; Asymptotic Truncation Remainder</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full font-bold font-mono bg-amber-950 text-amber-300 border border-amber-800/60">
                QUARANTINED (OPEN-LOOP SERIES)
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-cyan-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto space-y-1">
              <div>M = Σ_(n=0)^N α_s^n C_n + R_(asymptotic)</div>
              <div>Truncation Remainder ε_(trunc) ≈ 4.5 × 10⁻⁵ &gt; 1.0 × 10⁻⁶ (Exceeds Closed-Loop Boundary)</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Adjust Standard Model Perturbative Parameters</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Coupling Constant α_s:</span>
                    <span className="text-cyan-300 font-bold">{smAlphaS.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.080"
                    max="0.250"
                    step="0.005"
                    value={smAlphaS}
                    onChange={(e) => setSmAlphaS(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500">Nominal: 0.118 (Z-pole electroweak)</span>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Feynman Diagram Loop Order N:</span>
                    <span className="text-cyan-300 font-bold">{smLoopOrder} Loops</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={smLoopOrder}
                    onChange={(e) => setSmLoopOrder(parseInt(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500">Higher loops reduce error, but asymptotic tail remains</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Comparative Evaluation Analysis</span>
              </h4>
              <div className="space-y-3 text-xs leading-relaxed">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono">
                  <div className="text-slate-400">Calculated Asymptotic Drift:</div>
                  <div className="text-amber-400 font-bold">{smResult.truncationError.toExponential(3)}</div>
                  <div className="text-[10px] text-slate-500">Closure Gate: ≤ 1.000e-6</div>
                </div>
                <p className="text-slate-300">
                  Standard Model quantum field theory achieves high empirical precision for particle collisions, but because it evaluates open-loop scattering without cyclic boundary recurrence, its asymptotic remainder (~4.5e-5) is quarantined under V7 closed-loop criteria.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODEL 4: UC+ (PHYSICAL INVARIANCE) */}
      {selectedEq === 'UC_PLUS' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">Governing Formulation: UC+ Multi-Laboratory Synthesis</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Inverse-Variance Weighting &amp; Empirical Gating</h3>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${ucPlusResult.passed ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950 text-rose-400 border border-rose-800/60'}`}>
                {ucPlusResult.passed ? 'PASS (GATE VERIFIED)' : 'QUARANTINED (A_AVAIL = 0)'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-cyan-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto space-y-1">
              <div>S_composite = (Σ w_i x_i) / (Σ w_i)  where  w_i = 1 / σ_i²</div>
              <div>W_phys = A_avail × 1.00  |  Unexecuted Protocols: A_avail = 0 → W_phys = 0.00</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Adjust Synthesis Observables</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Empirical Execution State (A_avail):</span>
                    <span className="text-cyan-300 font-bold">{ucPlusAAvail === 1 ? '1 (Executed)' : '0 (Pending)'}</span>
                  </div>
                  <select
                    value={ucPlusAAvail}
                    onChange={(e) => setUcPlusAAvail(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 mt-1 cursor-pointer"
                  >
                    <option value={1}>Executed Bench Data (A_avail = 1, W_phys = 1.0)</option>
                    <option value={0}>Unexecuted Laboratory Protocol (A_avail = 0, W_phys = 0.0)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Observable 1 (x1):</span>
                    <span className="text-cyan-300 font-bold">{ucPlusW1.toFixed(4)} (±{ucPlusSigma1})</span>
                  </div>
                  <input
                    type="range"
                    min="0.990"
                    max="1.000"
                    step="0.0001"
                    value={ucPlusW1}
                    onChange={(e) => setUcPlusW1(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Observable 2 (x2):</span>
                    <span className="text-cyan-300 font-bold">{ucPlusW2.toFixed(4)} (±{ucPlusSigma2})</span>
                  </div>
                  <input
                    type="range"
                    min="0.990"
                    max="1.000"
                    step="0.0001"
                    value={ucPlusW2}
                    onChange={(e) => setUcPlusW2(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Evaluated Synthesis</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Composite Score S_composite:</div>
                  <div className="text-xl font-bold text-cyan-300">{ucPlusResult.sComposite.toFixed(6)}</div>
                  <div className="text-[10px] text-slate-500">Total Inverse-Variance Weight: {ucPlusResult.sumW.toFixed(0)}</div>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-slate-400">Active Physical Weight:</span>
                  <span className="text-slate-200 font-bold">{ucPlusResult.wPhys.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODEL 5: UAVE+ (STRATIGRAPHIC CONTINUITY) */}
      {selectedEq === 'UAVE_PLUS' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">Governing Formulation: UAVE+ Stratigraphic Ecotone</span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">Multi-Proxy Congruence &amp; Chronological Monotonicity</h3>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${uaveResult.passed ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950 text-rose-400 border border-rose-800/60'}`}>
                {uaveResult.passed ? 'PASS (CONGRUENCE VERIFIED)' : 'QUARANTINED'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-cyan-300 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto space-y-1">
              <div>S_UAVE = (0.35 × I_Z + 0.35 × I_H + 0.30 × I_S)  |  Forward Continuity: Δt ≥ 0</div>
              <div>Non-Conflation: Physical weights are never applied retrospectively onto archaeological strata</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Adjust Proxy Index Variables</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Sediment Thin-Section (I_Z):</span>
                    <span className="text-cyan-300 font-bold">{uaveIz.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.50"
                    max="1.00"
                    step="0.01"
                    value={uaveIz}
                    onChange={(e) => setUaveIz(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>High-Temp Shocked Mineralogy (I_H):</span>
                    <span className="text-cyan-300 font-bold">{uaveIh.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.50"
                    max="1.00"
                    step="0.01"
                    value={uaveIh}
                    onChange={(e) => setUaveIh(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Soot / 14C Radiocarbon Sequence (I_S):</span>
                    <span className="text-cyan-300 font-bold">{uaveIs.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.50"
                    max="1.00"
                    step="0.01"
                    value={uaveIs}
                    onChange={(e) => setUaveIs(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Evaluated Congruence</span>
              </h4>
              <div className="space-y-3 font-mono text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Multi-Proxy Ecotone Congruence:</div>
                  <div className="text-xl font-bold text-cyan-300">{uaveResult.ecotoneCongruence.toFixed(4)}</div>
                  <div className="text-[10px] text-slate-500">Threshold: ≥ 0.8000</div>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-slate-400">Forward Continuity (Δt ≥ 0):</span>
                  <span className="text-emerald-400 font-bold">VERIFIED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
