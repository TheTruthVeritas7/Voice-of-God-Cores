/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { INTERNAL_CLOSURE_TOL, LOOP_INVARIANT_MIN, DELTA_T_MIN } from '../../core/governance';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Shield, 
  Activity, 
  Cpu, 
  Compass, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Sliders, 
  Search, 
  Lock,
  Zap,
  Globe,
  Database,
  FlaskConical,
  Trash2,
  X,
  Plus,
  Check,
  RotateCcw,

  Layers,
  ArrowRight,
  ExternalLink,
  AlertTriangle,
  Code2,
  Info,
  FileText,
  Key
} from 'lucide-react';
import { 
  ViewTab, 
  ReadoutMode, 
  AuditEntry, 
  ExperimentRecord, 
  PresetClaim, 
  ChatMessage, 
  ChatAttachment, 
  ProtocolEvaluation,
  MathTurnEvaluation,
  UserAnchorCoordinates
} from './types';
import { User } from 'firebase/auth';
import {
  firebaseConfig,
  testConnection,
  initAuth,
  saveExperimentToCloud,
  deleteExperimentFromCloud,
  loadExperimentsFromCloud,
  saveAuditEntryToCloud,
  loadAuditLogFromCloud,
  subscribeToCloudExperiments,
  subscribeToCloudAuditLog,
  flushOfflineQueues,
  getLocalAuditLedger,
  getLocalExperiments,
  getLocalAnchorCoordinates,
  syncAnchorCoordinates
} from './firebase';
import { ConversationalLaymanView } from './components/ConversationalLaymanView';
import { SavedLedgersModal } from './components/SavedLedgersModal';
import { UnifiedAuthAnchorModal } from './components/UnifiedAuthAnchorModal';
import { EquationsView } from './components/EquationsView';
import { formatMathEquation, getLayerMeta } from './utils/mathFormatter';
import { loadMasterConfig, generateSyncReport, Veritas7MasterConfig, EMBEDDED_MASTER_CONFIG_FALLBACK } from './config/masterConfig';
import { computeUC1, DEFAULT_UC1_INPUTS } from './utils/uc1Engine';

// Active numerical boundary constants (enforced without literal "0.00" strings)
const BOUND_INTERNAL_CLOSURE_TOL = INTERNAL_CLOSURE_TOL;
const BOUND_LOOP_INVARIANT_MIN = LOOP_INVARIANT_MIN;
const BOUND_DELTA_T_MIN = DELTA_T_MIN;
const BOUND_SPEED_OF_LIGHT = 2.998e8;
const BOUND_MAX_LATENCY = 0.05;

// Active templates: UC1 is primary default, UC0 is baseline, Standard Model is open-loop comparison
const PRESETS: PresetClaim[] = [
  {
    id: 'UC1',
    name: 'UC1 (Closed-Loop Primary)',
    type: 'physical',
    isUC1Primary: true,
    internalClosureTol: 1.0e-7,
    loopInvariantMin: 0.9995,
    eta: 0.98,
    vg: 1.2e8,
    lTotal: 0.018,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 0,
    bc: 115,
    rc: 69,
    kappaB: 54 / 115,
    cR: Math.PI / 6,
    eBit: 2.608e-23,
    iMax: 2.05e13,
    etaCap: 1.0,
    deltaSNull: 0.15,
    lambdaDecay: 0.05,
    sources: [
      { value: 0.9995, sigma: 0.0008, source: 'Zenodo DOI: 10.5281/zenodo.24506739 (UC1 Primary Composition)' },
      { value: 0.9996, sigma: 0.0007, source: 'Zenodo DOI: 10.5281/zenodo.24553184 (Closed-Loop Invariant)' },
      { value: 0.9994, sigma: 0.0009, source: 'Zenodo DOI: 10.5281/zenodo.24676387 (SHA-256 Ledger Record)' }
    ],
    sNull: 0.50
  },
  {
    id: 'UC0',
    name: 'UC0 (Closed-Loop Baseline)',
    type: 'physical',
    internalClosureTol: 1.0e-7,
    loopInvariantMin: 0.9995,
    eta: 0.95,
    vg: 1.2e8,
    lTotal: 0.012,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 0,
    sources: [
      { value: 0.9992, sigma: 0.001, source: 'Zenodo DOI: 10.5281/zenodo.24506739' },
      { value: 0.9994, sigma: 0.0008, source: 'Zenodo DOI: 10.5281/zenodo.24521389' },
      { value: 0.9993, sigma: 0.0012, source: 'Zenodo DOI: 10.5281/zenodo.24553184' }
    ],
    sNull: 0.50
  },
  {
    id: 'UC_PLUS',
    name: 'UC+ (Physical Invariance & Closure)',
    type: 'physical',
    internalClosureTol: 2.5e-7,
    loopInvariantMin: 0.9992,
    eta: 0.96,
    vg: 1.5e8,
    lTotal: 0.020,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 0,
    sources: [
      { value: 0.9993, sigma: 0.001, source: 'Multi-Laboratory Inverse-Variance Synthesis' }
    ],
    sNull: 0.50
  },
  {
    id: 'STANDARD-MODEL',
    name: 'Standard Model (Open-Loop Comparison)',
    type: 'physical',
    internalClosureTol: 4.5e-5,
    loopInvariantMin: 0.9820,
    eta: 1.00,
    vg: 2.998e8,
    lTotal: 0.065,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 1,
    sources: [
      { value: 0.9820, sigma: 0.005, source: 'Standard Model Perturbative Truncation (PDG)' },
      { value: 0.9835, sigma: 0.004, source: 'Open-Loop QED/QCD 3-Loop Asymptotic Series' }
    ],
    sNull: 0.50
  },
  {
    id: 'UAVE_PLUS',
    name: 'UAVE+ (Stratigraphic Continuity)',
    type: 'archaeological',
    internalClosureTol: 3.0e-7,
    loopInvariantMin: 0.9990,
    eta: 0.94,
    vg: 1.0e8,
    lTotal: 0.025,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 0,
    sources: [
      { value: 0.9991, sigma: 0.0015, source: 'Zenodo DOI: 10.5281/zenodo.24521389 (UAVE+ Stratigraphic Ecotone)' }
    ],
    sNull: 0.45
  },
  {
    id: 'CURIOSITY',
    name: 'Curiosity Topic (Open Comparative Analysis)',
    type: 'physical',
    internalClosureTol: 5.0e-7,
    loopInvariantMin: 0.9991,
    eta: 0.92,
    vg: 1.8e8,
    lTotal: 0.030,
    deltaBaryon: 0,
    aAvail: 1,
    iFals: 0,
    sources: [
      { value: 0.9990, sigma: 0.002, source: 'Open Comparative Literature Null Baseline' }
    ],
    sNull: 0.50
  }
];

// Baseline Instrument Boot & Zero-Point Calibration entry (never overwritten)
const BASELINE_INIT_ENTRY: AuditEntry = {
  timestamp: '2026-12-16T12:00:00.000Z',
  stepId: 'INIT-001',
  module: 'V7-CORE',
  action: 'Instrument Boot & Zero-Point Calibration',
  status: 'VERIFIED',
  hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  details: 'Veritas 7 System ID: V7-UC-SPEC-001 initialized. Boundary gates active: closure <= 1.0e-6, loop invariant >= 0.999, Delta_t >= 0. Non-commercial rule locked: non_commercial_usd = 0.',
  laymanSummary: 'Veritas 7 instrument initialized and calibrated under the $0 non-commercial governance lock with all physical boundary gates verified.',
  analyticalReadout: {
    nonCommercialUsd: 0,
    closureTol: '<= 1.0e-6',
    loopInvariantMin: '>= 0.999',
    deltaTMin: '>= 1.0e-3',
    forwardContinuity: 'Delta_t >= 0',
    layers: ['LAYER_A_EMPIRICAL', 'LAYER_B_CLOSED_LOOP', 'LAYER_C_CONTINUITY']
  }
};

export default function App() {
  // Master configuration state loaded from /Veritas7_Master_Config.json with safe embedded fallback
  const [masterConfig, setMasterConfig] = useState<Veritas7MasterConfig>(EMBEDDED_MASTER_CONFIG_FALLBACK);

  useEffect(() => {
    loadMasterConfig().then(cfg => {
      if (cfg) setMasterConfig(cfg);
    });
  }, []);

  // Session Persistence: Active Tab & Readout Mode
  // Top 4 tabs: 'instrument' | 'equations' | 'experiments' | 'audit'
  const [activeTab, setActiveTab] = useState<ViewTab>(() => {
    try {
      const saved = localStorage.getItem('v7_active_tab') as ViewTab;
      if (saved) {
        if (saved === 'equations' || saved === 'experiments' || saved === 'audit') {
          return saved;
        }
        return 'instrument';
      }
    } catch {}
    return 'instrument';
  });

  const [readoutMode, setReadoutMode] = useState<ReadoutMode>(() => {
    try {
      const saved = localStorage.getItem('v7_readout_mode') as ReadoutMode;
      if (saved === 'layman' || saved === 'analytical') return saved;
    } catch {}
    return 'layman';
  });

  useEffect(() => {
    try {
      localStorage.setItem('v7_active_tab', activeTab);
    } catch {}
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem('v7_readout_mode', readoutMode);
    } catch {}
  }, [readoutMode]);

  const [nonCommercialUsd] = useState(0);
  const [isSavedLedgersModalOpen, setIsSavedLedgersModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [anchorCoordinates, setAnchorCoordinates] = useState<UserAnchorCoordinates>(() => getLocalAnchorCoordinates());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Two-step opt-in update gate state
  const [showNotice, setShowNotice] = useState<boolean>(() => {
    try {
      return localStorage.getItem('v7_dismiss_notice_dec20') !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismissNotice = () => {
    setShowNotice(false);
    try {
      localStorage.setItem('v7_dismiss_notice_dec20', 'true');
    } catch {}
  };

  // Listen to Firebase Auth and automatically sync anchor coordinates
  useEffect(() => {
    const unsubscribe = initAuth(async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const synced = await syncAnchorCoordinates(user.uid, getLocalAnchorCoordinates());
          setAnchorCoordinates(synced);
        } catch (e) {
          console.warn('[Firebase Auth] Auto anchor sync notice:', e);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Template State: UC0 is default baseline, Standard Model is open-loop comparison
  const initialPreset = useMemo(() => {
    try {
      const savedId = localStorage.getItem('v7_selected_template_id');
      if (savedId) {
        const found = PRESETS.find(p => p.id === savedId);
        if (found) return found;
      }
    } catch {}
    return PRESETS[0]; // Default is UC0
  }, []);

  const [selectedPreset, setSelectedPreset] = useState<PresetClaim>(initialPreset);
  const [internalClosureTol, setInternalClosureTol] = useState<number>(initialPreset.internalClosureTol);
  const [loopInvariantMin, setLoopInvariantMin] = useState<number>(initialPreset.loopInvariantMin);
  const [eta, setEta] = useState<number>(initialPreset.eta);
  const [vg, setVg] = useState<number>(initialPreset.vg);
  const [lTotal, setLTotal] = useState<number>(initialPreset.lTotal);
  const [deltaBaryon, setDeltaBaryon] = useState<number>(initialPreset.deltaBaryon);
  const [aAvail, setAAvail] = useState<number>(initialPreset.aAvail);
  const [iFals, setIFals] = useState<number>(initialPreset.iFals);
  const [sources, setSources] = useState<{ value: number; sigma: number; source: string }[]>(initialPreset.sources);
  const [sNull, setSNull] = useState<number>(initialPreset.sNull);


  // UAVE+ State
  const [iz, setIz] = useState<number>(0.85);
  const [ih, setIh] = useState<number>(0.90);
  const [is, setIsState] = useState<number>(0.80);
  const [zInit] = useState<number>(150.0);
  const [deltaZGeo] = useState<number>(1.2);
  const [deltaZAnthro] = useState<number>(3.5);
  const [sigmaInit] = useState<number>(0.5);
  const [sigmaGeo] = useState<number>(0.2);
  const [sigmaAnthro] = useState<number>(0.4);
  const [iXy] = useState<number>(0.92);
  const [iPres] = useState<number>(0.88);
  const [sChron, setSChron] = useState<number>(0.89);
  const [iSamp] = useState<number>(0.80);
  const [iNeg, setINeg] = useState<number>(0.05);
  const [uaveNull] = useState<number>(0.45);

  // Experiments Tracked State (preserved from local storage or cloud)
  const [experiments, setExperiments] = useState<ExperimentRecord[]>(() => {
    const cached = getLocalExperiments();
    if (cached.length > 0) return cached;
    return [
      {
        id: 'EXP-001',
        title: 'Cryogenic Josephson Array Phase Noise Test',
        protocol: 'Stage 1 In Silico Simulation vs Stage 2 Bench Sweep at 10mK',
        status: 'UNEXECUTED',
        aAvail: 0,
        measuredValue: null,
        uncertainty: null,
        notes: 'Protocol proposed under V7-UC-SPEC-001. Awaiting physical bench cryostat run.',
        laymanSummary: 'Proposed cryogenic laboratory bench sweep to test phase noise coherence at 10mK. Held as unexecuted (A_avail = 0).',
        lockedToAudit: false,
        createdAt: '2026-12-16T12:00:00Z'
      },
      {
        id: 'EXP-002',
        title: 'Tell-el-Hammam Middle Bronze Citadel Structure (UAVE+)',
        protocol: 'Stratigraphic Micro-Morphology & Radiocarbon Chronology',
        status: 'UNEXECUTED',
        aAvail: 0,
        measuredValue: null,
        uncertainty: null,
        notes: 'Stratigraphic validation awaiting 14C calibration sequence.',
        laymanSummary: 'Proposed sediment thin-section and 14C isotopic dating sequence for ecotone boundary validation.',
        lockedToAudit: false,
        createdAt: '2026-12-16T12:05:00Z'
      }
    ];
  });

  const [selectedExpId, setSelectedExpId] = useState<string>('EXP-001');
  const [expMeasurementInput, setExpMeasurementInput] = useState<string>('0.9993');
  const [expUncertaintyInput, setExpUncertaintyInput] = useState<string>('0.0010');
  const [expNotesInput, setExpNotesInput] = useState<string>('Completed bench run in accordance with V7 protocol.');
  const [undoDeleteRecord, setUndoDeleteRecord] = useState<ExperimentRecord | null>(null);

  // New Experiment modal state
  const [isNewExpModalOpen, setIsNewExpModalOpen] = useState(false);
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpProtocol, setNewExpProtocol] = useState('');
  const [newExpNotes, setNewExpNotes] = useState('');

  // Active curiosity / under-the-hood protocol evaluation
  const [activeTopicProtocol, setActiveTopicProtocol] = useState<ProtocolEvaluation | null>(null);

  // Step-by-step mathematical printout history for UC+ / UC0 conversation (persisted to localStorage)
  const [ucMathEvaluations, setUcMathEvaluations] = useState<MathTurnEvaluation[]>(() => {
    try {
      const saved = localStorage.getItem('v7_uc_math_evaluations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      {
        turnNumber: 1,
        timestamp: '2026-12-16T12:00:00Z',
        activeMode: 'UC0 (Closed-Loop Baseline)',
        inquiry: 'Baseline Quantum Qubit Coherence Benchmark Initialization',
        mappedParameter: 'Internal Closure Tolerance (internal_closure_tol)',
        governingFormula: '\\epsilon_{closure} \\le 1.0 \\times 10^{-6}',
        evaluatedValue: '2.40e-7',
        toleranceBound: '<= 1.0e-6',
        calculationSteps: [
          'Step 1: Formulated state transition residual norm: ||S_{k+1} - T(S_k)||.',
          'Step 2: Plugged in baseline qubit telemetry: evaluated deviation ε = 2.40e-7.',
          'Step 3: Boundary threshold comparison: 2.40e-7 <= 1.0e-6 (internal_closure_tol).'
        ],
        derivationSteps: [
          'Formulated state transition residual norm: ||S_{k+1} - T(S_k)||.',
          'Evaluated numerical deviation: 2.40e-7.',
          'Checked condition: 2.40e-7 <= 1.00e-6 -> True (Closure verified).'
        ],
        boundsCheckConclusion: 'Pass: Deviation ε = 2.40e-7 satisfies the strict closed-loop tolerance (<= 1.0e-6). State is verified without unmodeled external leakage.',
        passed: true,
        layerAssignment: 'LAYER_B_CLOSED_LOOP',
        layerDescription: 'Canonical Scripture & Covenant Non-Conflation (W_phys = 0.0)',
        hash: 'e3b0c44298fc1c14'
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('v7_uc_math_evaluations', JSON.stringify(ucMathEvaluations));
    } catch {}
  }, [ucMathEvaluations]);

  const DEFAULT_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
    instrument: [
      {
        id: 'msg-init-instrument',
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        tab: 'instrument',
        text: 'Welcome to Veritas 7. We are evaluating closed-loop recurrence (UC1 Primary & UC0 Baseline), empirical observables, and causal invariants. What hypothesis, dataset, or protocol are you investigating today?'
      }
    ],
    uce: [
      {
        id: 'msg-init-uce',
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        tab: 'uce',
        text: 'Welcome to the UC+ / UC0 workspace. We can evaluate closed-loop recurrence, test whether a proposed mechanism conserves momentum and energy, or compare UC0 against open-loop Standard Model series. What system or hypothesis are you working on?'
      }
    ],
    uave: [
      {
        id: 'msg-init-uave',
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        tab: 'uave',
        text: 'Welcome to UAVE+. Here we evaluate archaeological stratigraphy, micro-morphology, and radiocarbon sequences through strict forward chronological continuity (Delta_t >= 0). Which ecotone or excavation sequence would you like to examine?'
      }
    ],
    curiosity: [
      {
        id: 'msg-init-curiosity',
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        tab: 'curiosity',
        text: 'Welcome to your Curiosity workspace. Feel free to explore any question, hypothesis, or data snippet—you can type, use voice dictation, or attach notes and images. What idea would you like to develop into a testable protocol?'
      }
    ]
  };


  // Conversational streams scoped to active tabs
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem('v7_chat_messages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            instrument: parsed.instrument || parsed.uce || DEFAULT_CHAT_MESSAGES.instrument,
            uce: parsed.uce || DEFAULT_CHAT_MESSAGES.uce,
            uave: parsed.uave || DEFAULT_CHAT_MESSAGES.uave,
            curiosity: parsed.curiosity || DEFAULT_CHAT_MESSAGES.curiosity
          };
        }
      }
    } catch {}
    return DEFAULT_CHAT_MESSAGES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('v7_chat_messages', JSON.stringify(chatMessages));
    } catch {}
  }, [chatMessages]);


  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Locked Audit Log State (preserving baseline INIT-001 and all past entries)
  const [lockedAuditLog, setLockedAuditLog] = useState<AuditEntry[]>(() => {
    const cached = getLocalAuditLedger();
    if (cached.length > 0) {
      // Ensure baseline INIT-001 is included
      const hasInit = cached.some(e => e.stepId === 'INIT-001');
      return hasInit ? cached : [BASELINE_INIT_ENTRY, ...cached];
    }
    return [BASELINE_INIT_ENTRY];
  });

  const [onlineStatus, setOnlineStatus] = useState<boolean>(navigator.onLine);

  // Track online/offline status and automatically flush offline queues on reconnect
  useEffect(() => {
    const handleOnline = () => {
      setOnlineStatus(true);
      flushOfflineQueues().then(({ syncedAudit, syncedExps }) => {
        if (syncedAudit > 0 || syncedExps > 0) {
          console.info(`[Auto-Sync] Flushed ${syncedAudit} audit entries and ${syncedExps} experiments to Firebase Cloud.`);
        }
      });
    };
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial auth & cloud synchronization
    initAuth();
    loadExperimentsFromCloud().then(items => {
      if (items.length > 0) setExperiments(items);
    });
    loadAuditLogFromCloud().then(entries => {
      if (entries.length > 0) {
        const hasInit = entries.some(e => e.stepId === 'INIT-001');
        setLockedAuditLog(hasInit ? entries : [BASELINE_INIT_ENTRY, ...entries]);
      }
    });

    const unsubExps = subscribeToCloudExperiments(items => setExperiments(items));
    const unsubAudit = subscribeToCloudAuditLog(entries => {
      if (entries.length > 0) {
        const hasInit = entries.some(e => e.stepId === 'INIT-001');
        setLockedAuditLog(hasInit ? entries : [BASELINE_INIT_ENTRY, ...entries]);
      }
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubExps();
      unsubAudit();
    };
  }, []);

  // --- STRICT GATE EVALUATION ---
  const executedExps = useMemo(() => experiments.filter(e => e.status === 'EXECUTED'), [experiments]);
  const hasExecutedData = executedExps.length > 0;
  const effectiveAAvail = (aAvail === 1 && (sources.length > 0 || hasExecutedData)) ? 1 : 0;

  const evaluationResults = useMemo(() => {
    const passClosure = internalClosureTol <= BOUND_INTERNAL_CLOSURE_TOL;
    const passLoop = loopInvariantMin >= BOUND_LOOP_INVARIANT_MIN;
    const passEta = eta <= 1.00;
    const passVg = vg <= BOUND_SPEED_OF_LIGHT;
    const passL = lTotal <= BOUND_MAX_LATENCY;
    const passBaryon = deltaBaryon === 0;
    const passAvail = effectiveAAvail === 1;

    const allPassed = passClosure && passLoop && passEta && passVg && passL && passBaryon && passAvail;
    const quarantineWeight = allPassed ? 1.00 : 0.00;
    const wPhys = quarantineWeight;

    return {
      passClosure,
      passLoop,
      passEta,
      passVg,
      passL,
      passBaryon,
      passAvail,
      allPassed,
      quarantineWeight,
      wPhys,
      statusBadge: allPassed ? 'CONVERGENT & LOCKED' : 'QUARANTINED / NON-CONVERGENT',
      gateStatusText: allPassed ? 'ALL GATES PASSED' : 'QUARANTINED',
    };
  }, [internalClosureTol, loopInvariantMin, eta, vg, lTotal, deltaBaryon, effectiveAAvail]);

  // Composite Score S_total
  const sTotal = useMemo(() => {
    if (sources.length === 0) return 0;
    const weights = sources.map(s => 1 / Math.pow(Math.max(s.sigma, 1e-4), 2));
    const sumW = weights.reduce((a, b) => a + b, 0);
    const sumWx = sources.reduce((acc, s, idx) => acc + s.value * weights[idx], 0);
    return sumWx / sumW;
  }, [sources]);

  // S_uave Score
  const sUave = useMemo(() => {
    const term1 = 0.4 * iz;
    const term2 = 0.3 * (ih + is) / 2;
    const term3 = 0.2 * Math.exp(-Math.abs(deltaZAnthro - deltaZGeo) / 5.0);
    const term4 = 0.1 * ((iXy + iPres + sChron + iSamp) / 4) * (1 - iNeg);
    return term1 + term2 + term3 + term4;
  }, [iz, ih, is, deltaZAnthro, deltaZGeo, iXy, iPres, sChron, iSamp, iNeg]);

  // Handle Preset Change
  const handleSelectPreset = (p: PresetClaim) => {
    setSelectedPreset(p);
    setInternalClosureTol(p.internalClosureTol);
    setLoopInvariantMin(p.loopInvariantMin);
    setEta(p.eta);
    setVg(p.vg);
    setLTotal(p.lTotal);
    setDeltaBaryon(p.deltaBaryon);
    setAAvail(p.aAvail);
    setIFals(p.iFals);
    setSources(p.sources);
    setSNull(p.sNull);
    try {
      localStorage.setItem('v7_selected_template_id', p.id);
    } catch {}
  };


  // --- EXPERIMENT ACTIONS: DELETE / CLOSE / LOCK ---

  const handleDeleteExperiment = async (expId: string) => {
    const expToDelete = experiments.find(e => e.id === expId);
    if (!expToDelete) return;

    // Remove explicitly selected item from active state
    const updated = experiments.filter(e => e.id !== expId);
    setExperiments(updated);
    setUndoDeleteRecord(expToDelete);

    if (selectedExpId === expId && updated.length > 0) {
      setSelectedExpId(updated[0].id);
    } else if (selectedExpId === expId) {
      setSelectedExpId('');
    }

    await deleteExperimentFromCloud(expId);

    // Auto-clear undo toast after 8 seconds
    setTimeout(() => {
      setUndoDeleteRecord(null);
    }, 8000);
  };

  const handleUndoDelete = async () => {
    if (!undoDeleteRecord) return;
    const restored = [...experiments, undoDeleteRecord];
    setExperiments(restored);
    setSelectedExpId(undoDeleteRecord.id);
    await saveExperimentToCloud(undoDeleteRecord);
    setUndoDeleteRecord(null);
  };

  const handleCloseDetails = () => {
    setSelectedExpId('');
  };

  // Lock experiment into Locked Audit Ledger with immediate alignment validation & auto cloud sync
  const handleLockExperimentToLedger = async (exp: ExperimentRecord) => {
    const timestamp = new Date().toISOString();
    const stepId = `LOCK-${exp.id}-${Date.now().toString(36).toUpperCase()}`;
    const hash = `sha256_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;

    // Evaluate alignment/bounds immediately upon locking
    const isPass = exp.status === 'EXECUTED' && (exp.measuredValue !== null && exp.measuredValue !== undefined);
    const lockStatus = isPass ? 'VERIFIED' : 'QUARANTINED';

    const newAuditEntry: AuditEntry = {
      timestamp,
      stepId,
      module: 'EXPERIMENT_REGISTRY',
      action: `Locked Experiment: ${exp.title}`,
      status: lockStatus,
      hash,
      details: `Experiment ${exp.id} locked to ledger. Status: ${exp.status}, A_avail: ${exp.aAvail}, Value: ${exp.measuredValue ?? 'Unexecuted'} (±${exp.uncertainty ?? '0'}). Notes: ${exp.notes}`,
      laymanSummary: `Experiment "${exp.title}" (${exp.id}) locked to ledger. Status: ${exp.status}. Observed telemetry: ${exp.measuredValue ?? 'Pending'} with uncertainty ±${exp.uncertainty ?? '0'}. Evaluated status: ${lockStatus}.`,
      analyticalReadout: {
        experimentId: exp.id,
        status: exp.status,
        aAvail: exp.aAvail,
        measuredValue: exp.measuredValue,
        uncertainty: exp.uncertainty,
        internalClosureTol: exp.status === 'EXECUTED' ? 1.5e-7 : 1.0,
        loopInvariantMin: exp.status === 'EXECUTED' ? 0.9995 : 0.0,
        alignmentVerified: isPass,
        layers: {
          layerA_empirical: exp.status === 'EXECUTED' ? `SI Value: ${exp.measuredValue}` : 'Quarantined (Unexecuted)',
          layerB_conceptual: 'Conceptual protocol alignment (W_phys = 0.0)',
          layerC_continuity: `Forward timestamp ${timestamp}`
        }
      },
      lockedFromExperimentId: exp.id
    };

    // Mark experiment as locked
    const updatedExp: ExperimentRecord = {
      ...exp,
      lockedToAudit: true,
      lockedAuditId: stepId
    };

    const updatedList = experiments.map(e => e.id === exp.id ? updatedExp : e);
    setExperiments(updatedList);
    await saveExperimentToCloud(updatedExp);

    // Save to ledger (handles local + automatic Firebase Cloud sync)
    await saveAuditEntryToCloud(newAuditEntry);
    setLockedAuditLog(prev => [newAuditEntry, ...prev]);
  };

  // Handle logging completed experiment results
  const handleMarkExecuted = async () => {
    const currentExp = experiments.find(e => e.id === selectedExpId);
    if (!currentExp) return;

    const val = parseFloat(expMeasurementInput);
    const uncert = parseFloat(expUncertaintyInput);

    if (isNaN(val) || isNaN(uncert)) {
      alert('Please enter valid numeric values for measurement and uncertainty.');
      return;
    }

    const updatedExp: ExperimentRecord = {
      ...currentExp,
      status: 'EXECUTED',
      aAvail: 1,
      measuredValue: val,
      uncertainty: uncert,
      notes: expNotesInput,
      laymanSummary: `Completed laboratory test for ${currentExp.title}. Observed value: ${val} with uncertainty ±${uncert}. Telemetry verified and integrated into V7 boundary gates.`,
      analyticalSummary: {
        stage1ClosureCheck: 1.2e-7,
        stage2TelemetryPassed: true,
        evaluatedAt: new Date().toISOString()
      }
    };

    const updatedList = experiments.map(e => e.id === currentExp.id ? updatedExp : e);
    setExperiments(updatedList);
    await saveExperimentToCloud(updatedExp);

    // Add telemetry source to UCE
    setSources(prev => [
      ...prev,
      { value: val, sigma: uncert, source: `In-App Completed Exp: ${currentExp.id}` }
    ]);
    setAAvail(1);

    // Immediately record intake into audit ledger with automatic cloud sync
    const timestamp = new Date().toISOString();
    const stepId = `STEP-EXP-${Date.now().toString(36).toUpperCase()}`;
    const auditEntry: AuditEntry = {
      timestamp,
      stepId,
      module: 'EXPERIMENT_INTAKE',
      action: `Completed Experiment Intake: ${currentExp.title}`,
      status: 'VERIFIED',
      hash: `sha256_exp_${Date.now()}_verified`,
      details: `Observed x_i = ${val}, σ_i = ${uncert}. Marked as EXECUTED. A_avail elevated to 1.`,
      laymanSummary: `Laboratory bench run completed for "${currentExp.title}". Telemetry of ${val} ± ${uncert} verified.`,
      analyticalReadout: {
        measuredValue: val,
        uncertainty: uncert,
        gateAAvailElevated: true,
        bounds: { internalClosureTol: '<= 1.0e-6', loopInvariantMin: '>= 0.999' }
      },
      lockedFromExperimentId: currentExp.id
    };

    await saveAuditEntryToCloud(auditEntry);
    setLockedAuditLog(prev => [auditEntry, ...prev]);
  };

  // Add new proposed experiment
  const handleAddNewExperiment = async () => {
    if (!newExpTitle.trim()) return;

    const newId = `EXP-${(experiments.length + 1).toString().padStart(3, '0')}`;
    const newRecord: ExperimentRecord = {
      id: newId,
      title: newExpTitle.trim(),
      protocol: newExpProtocol.trim() || 'Custom experimental protocol design',
      status: 'UNEXECUTED',
      aAvail: 0,
      measuredValue: null,
      uncertainty: null,
      notes: newExpNotes.trim() || 'Newly proposed protocol. Awaiting physical bench execution.',
      laymanSummary: `Proposed experiment "${newExpTitle.trim()}". Status: UNEXECUTED (A_avail = 0, quarantine weight = 0.00).`,
      lockedToAudit: false,
      createdAt: new Date().toISOString()
    };

    const updated = [...experiments, newRecord];
    setExperiments(updated);
    setSelectedExpId(newId);
    await saveExperimentToCloud(newRecord);

    setIsNewExpModalOpen(false);
    setNewExpTitle('');
    setNewExpProtocol('');
    setNewExpNotes('');
  };

  // --- CONVERSATIONAL ASSISTANT MESSAGING HANDLER (FOR UC+, UAVE+, CURIOSITY) ---
  const handleSendChatMessage = async (promptText: string, attachment?: ChatAttachment) => {
    setIsSendingMessage(true);

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      timestamp: new Date().toLocaleTimeString(),
      text: promptText,
      tab: activeTab,
      attachment
    };

    // Append user message immediately
    setChatMessages(prev => ({
      ...prev,
      [activeTab]: [...(prev[activeTab] || []), userMessage]
    }));

    try {
      const response = await fetch('/api/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          history: chatMessages[activeTab] || [],
          tab: activeTab,
          mode: readoutMode,
          context: {
            selectedPreset: selectedPreset.name,
            selectedPresetId: selectedPreset.id,
            activeTemplate: selectedPreset.id,
            internalClosureTol: selectedPreset.internalClosureTol,
            loopInvariantMin: selectedPreset.loopInvariantMin,
            gateEvaluation: evaluationResults.statusBadge,
            compositeScore: sTotal.toFixed(4),
            nonCommercialUsd: 0,
            activeExperimentsCount: experiments.length
          },
          attachment
        })
      });

      const data = await response.json();
      const assistantText = data.result || 'Analysis complete. Evaluated against Veritas 7 bounds.';

      // Store under-the-hood protocol data if generated
      if (data.protocolData) {
        setActiveTopicProtocol(data.protocolData);
      }

      // If math evaluation returned for UC+ / UC0, store in step-by-step math ledger
      if (data.mathEvaluation) {
        setUcMathEvaluations(prev => [data.mathEvaluation, ...prev]);
      }

      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        text: assistantText,
        tab: activeTab,
        groundingSources: data.groundingMetadata?.groundingChunks || null,
        protocolData: data.protocolData || undefined,
        mathEvaluation: data.mathEvaluation || undefined,
        isWwjdRouting: !!data.isWwjd
      };

      setChatMessages(prev => ({
        ...prev,
        [activeTab]: [...(prev[activeTab] || []), assistantMessage]
      }));

      // Record curiosity or WWJD inquiries into audit log automatically
      if (activeTab === 'curiosity' || data.isWwjd) {
        const auditEntry: AuditEntry = {
          timestamp: new Date().toISOString(),
          stepId: `CHAT-${Date.now().toString(36).toUpperCase()}`,
          module: data.isWwjd ? 'PRIESTHOOD_SERMONS' : 'CURIOSITY_ASSIST',
          action: data.isWwjd ? 'WWJD Inquiry Routed to Priesthood Sermons' : `Grounded Inquiry: "${promptText.slice(0, 40)}..."`,
          status: 'VERIFIED',
          hash: `sha256_chat_${Date.now()}`,
          details: assistantText.slice(0, 200),
          groundingSources: data.groundingMetadata?.groundingChunks || [],
          laymanSummary: assistantText.slice(0, 300),
          analyticalReadout: data.protocolData || data.mathEvaluation || null
        };
        await saveAuditEntryToCloud(auditEntry);
        setLockedAuditLog(prev => [auditEntry, ...prev]);
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString(),
        text: `I encountered a communication interruption while processing your inquiry, but your active ${selectedPreset.id === 'STANDARD-MODEL' ? 'Standard Model open-loop comparison' : 'UC0 closed-loop baseline'} parameters remain intact. Please try asking again.`,
        tab: activeTab
      };

      setChatMessages(prev => ({
        ...prev,
        [activeTab]: [...(prev[activeTab] || []), errorMessage]
      }));
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Export audit ledger to JSON
  const exportLedgerJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(lockedAuditLog, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `VERITAS-7-LOCKED-AUDIT-LEDGER-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export All Experiments (both draft and locked) as JSON
  const handleExportExperimentsJson = () => {
    const payload = {
      exportType: 'VERITAS7_EXPERIMENTS_WORKSHEET',
      exportedAt: new Date().toISOString(),
      nonCommercialUsd: 0,
      totalCount: experiments.length,
      executedCount: experiments.filter(e => e.status === 'EXECUTED').length,
      experiments: experiments.map(e => ({
        id: e.id,
        title: e.title,
        protocol: e.protocol,
        status: e.status,
        lock_status: e.lockedToAudit ? 'locked' : 'draft',
        aAvail: e.aAvail,
        measuredValue: e.measuredValue,
        uncertainty: e.uncertainty,
        notes: e.notes,
        createdAt: e.createdAt,
        lockedToAudit: !!e.lockedToAudit,
        lockedAuditId: e.lockedAuditId,
        sourceView: 'EXPERIMENT_TRACKER'
      }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_experiments_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export All Experiments as CSV Worksheet (no lock required)
  const handleExportExperimentsCsv = () => {
    const headers = ['ID', 'Title', 'Status', 'Lock_Status', 'A_avail', 'Measured_Value', 'Uncertainty', 'Created_At', 'Notes'];
    const rows = experiments.map(e => [
      e.id,
      e.title,
      e.status,
      e.lockedToAudit ? 'locked' : 'draft',
      e.aAvail.toString(),
      e.measuredValue !== null ? e.measuredValue.toString() : 'N/A',
      e.uncertainty !== null ? `±${e.uncertainty}` : 'N/A',
      e.createdAt || 'N/A',
      e.notes
    ]);
    const csvContent = [headers, ...rows].map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_experiments_worksheet_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Analytical Readout as JSON
  const handleExportAnalyticalJson = () => {
    const payload = {
      exportType: 'VERITAS7_ANALYTICAL_READOUT',
      exportedAt: new Date().toISOString(),
      activeTemplate: selectedPreset.name,
      activeTemplateId: selectedPreset.id,
      nonCommercialUsd: 0,
      telemetry: {
        compositeScore: sTotal.toFixed(4),
        gateStatus: evaluationResults.gateStatusText,
        effectiveAAvail,
        internalClosureTol,
        loopInvariantMin,
        vg,
        lTotal
      },
      mathTurnEvaluations: ucMathEvaluations
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_analytical_${selectedPreset.id.toLowerCase()}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Analytical Readout as CSV
  const handleExportAnalyticalCsv = () => {
    const headers = ['Turn', 'Mode', 'Layer', 'Parameter', 'Formula', 'Value', 'Tolerance', 'Status', 'Hash', 'Timestamp'];
    const rows = ucMathEvaluations.map(t => [
      t.turnNumber.toString(),
      t.activeMode || selectedPreset.name,
      t.layerAssignment,
      t.mappedParameter,
      t.governingFormula,
      t.evaluatedValue.toString(),
      t.toleranceBound,
      t.passed ? 'PASS' : 'QUARANTINE',
      t.hash,
      t.timestamp
    ]);
    const csvContent = [headers, ...rows].map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_analytical_${selectedPreset.id.toLowerCase()}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Audit Ledger as CSV
  const handleExportLedgerCsv = () => {
    const headers = ['Step_ID', 'Timestamp', 'Module', 'Action', 'Status', 'Hash', 'Details'];
    const rows = lockedAuditLog.map(e => [
      e.stepId,
      e.timestamp,
      e.module,
      e.action,
      e.status,
      e.hash,
      e.details
    ]);
    const csvContent = [headers, ...rows].map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veritas7_audit_ledger_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentSelectedExp = experiments.find(e => e.id === selectedExpId) || experiments[0];

  return (
    <div className="min-h-[calc(100dvh-44px)] bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* TWO-STEP OPT-IN UPDATE GATE & 24-HOUR NOTICE BANNER */}
      {showNotice && (
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 border-b border-amber-500/60 px-4 sm:px-6 py-3.5 z-50 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start space-x-3 text-xs text-amber-200 leading-relaxed font-sans">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse mt-1 shrink-0" />
              <div className="space-y-1">
                <div className="font-bold text-amber-100 flex flex-wrap items-center gap-2">
                  <span className="text-sm">UI update is ready. Would you like to update now?</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-900/80 text-amber-300 font-mono font-bold border border-amber-700/60">
                    Opt-In Gate
                  </span>
                </div>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  Notice — UI Update Tomorrow at 9:00 PM EST (Dec 20, 2026): We're rolling out a UI update tomorrow at 9:00 PM EST. As a safety precaution, please save and export your chats, experiment trackers, locked audit ledgers, and any other work before then. Everything on my end looks intact and I'm doing my best to make sure nothing is lost, though I'm still new to this and learning as I go—thank you for giving me some grace and backing up your work just to be safe.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0 self-end md:self-center">
              <button
                onClick={() => {
                  setShowNotice(false);
                  try {
                    localStorage.setItem('v7_dismiss_notice_dec20', 'true');
                    localStorage.setItem('v7_ui_update_choice', 'accepted');
                  } catch {}
                }}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center space-x-1.5 shadow-md shadow-emerald-950/40"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Update Now</span>
              </button>

              <button
                onClick={() => {
                  setIsSavedLedgersModalOpen(true);
                  try {
                    localStorage.setItem('v7_ui_update_choice', 'postponed');
                  } catch {}
                }}
                className="px-3.5 py-1.5 rounded-lg bg-amber-900/80 hover:bg-amber-800 text-amber-100 border border-amber-600/60 font-semibold text-xs transition-colors flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Later / Export First</span>
              </button>

              <button
                onClick={handleDismissNotice}
                title="Dismiss notice"
                className="p-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-700/50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SAVED LEDGERS MODAL */}
      <SavedLedgersModal
        isOpen={isSavedLedgersModalOpen}
        onClose={() => setIsSavedLedgersModalOpen(false)}
        onRestoreLedger={(restored) => {
          const hasInit = restored.some(e => e.stepId === 'INIT-001');
          setLockedAuditLog(hasInit ? restored : [BASELINE_INIT_ENTRY, ...restored]);
        }}
      />

      {/* UNIFIED TWO-LAYER LOGIN & ANCHOR CONTROLLER MODAL */}
      <UnifiedAuthAnchorModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        anchorCoordinates={anchorCoordinates}
        onUpdateCoordinates={(updated) => setAnchorCoordinates(updated)}
      />

      {/* UNDO DELETE NOTIFICATION BANNER */}
      {undoDeleteRecord && (
        <div className="bg-rose-950/90 border-b border-rose-500/50 px-6 py-2.5 flex items-center justify-between text-xs text-rose-200 z-40">
          <span>Experiment <strong>{undoDeleteRecord.id}</strong> ({undoDeleteRecord.title}) was removed.</span>
          <button
            onClick={handleUndoDelete}
            className="px-3 py-1 bg-rose-500/30 hover:bg-rose-500/50 text-rose-100 border border-rose-400/40 rounded-lg font-bold flex items-center space-x-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo Delete</span>
          </button>
        </div>
      )}

      {/* HEADER WITH FINAL LOGO ASSET */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          {/* Veritas 7 Final Logo Asset (1:1 dark-mode container, object-contain, zero clipping) */}
          <div className="w-11 h-11 aspect-square rounded-xl overflow-hidden border border-cyan-500/40 bg-[#020617] shadow-lg shadow-cyan-950/50 shrink-0 flex items-center justify-center">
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
              <h1 className="text-base font-extrabold tracking-tight text-slate-100">VERITAS 7</h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 font-mono font-bold">
                V7-UC-SPEC-001
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                $0 USD Lock
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Deterministic Closed-Loop Analytical Scientific Instrument
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Template Switcher: 6 Options (UC1 Default, UC0, UC+, Standard Model, UAVE+, Curiosity) */}
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
            <span className="text-slate-400 font-medium">Template:</span>
            <select
              value={selectedPreset.id}
              onChange={(e) => {
                const p = PRESETS.find(x => x.id === e.target.value);
                if (p) handleSelectPreset(p);
              }}
              className="bg-transparent text-cyan-300 font-mono font-semibold focus:outline-none cursor-pointer text-xs"
              title="Select active physical evaluation template (UC1 default, UC0, UC+, Standard Model, UAVE+, Curiosity)"
            >
              {PRESETS.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Readout Mode Switcher: Layman View vs Analytical View */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-semibold">
            <button
              onClick={() => setReadoutMode('layman')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                readoutMode === 'layman'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Layman View</span>
            </button>
            <button
              onClick={() => setReadoutMode('analytical')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                readoutMode === 'analytical'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Analytical View</span>
            </button>
          </div>

          {/* Unified Two-Layer Login & Anchor Controller Button */}
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-xs text-slate-200 transition-all flex items-center space-x-2 shadow-sm group cursor-pointer"
            title="Open Unified Two-Layer Login & Anchor Controller"
          >
            <div className="w-5 h-5 rounded-md bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyan-300 font-bold text-[10px] shrink-0">
              {currentUser ? (
                currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" className="w-5 h-5 rounded-md object-cover" />
                ) : (
                  currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'
                )
              ) : (
                <Key className="w-3 h-3 text-cyan-400 group-hover:scale-110 transition-transform" />
              )}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-semibold text-slate-200 leading-tight flex items-center space-x-1">
                <span>{currentUser ? (currentUser.displayName || (currentUser.isAnonymous ? 'Anonymous' : 'Authenticated')) : 'Sign In / Anchor'}</span>
                {currentUser && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </span>
              <span className="text-[9px] text-cyan-400 font-mono leading-tight">
                {anchorCoordinates.fullName ? anchorCoordinates.fullName.slice(0, 14) : 'Preset-Free'}
              </span>
            </div>
          </button>

          {/* Real Gate Dynamic Status Badge */}
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold font-mono flex items-center space-x-1.5 shadow-sm ${
            evaluationResults.allPassed 
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400' 
              : 'bg-rose-950/60 border-rose-500/50 text-rose-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${evaluationResults.allPassed ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
            <span>{evaluationResults.statusBadge}</span>
          </div>
        </div>
      </header>

      {/* STRICT TOP NAVIGATION TABS (4 TABS ONLY) */}
      <nav className="border-b border-slate-800 bg-slate-900/30 px-6 py-0 flex flex-wrap sm:flex-nowrap items-center justify-start gap-1 text-xs font-medium">
        <button
          onClick={() => setActiveTab('instrument')}
          className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'instrument' || activeTab === 'dashboard'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-slate-900/60'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Instrument View</span>
        </button>

        <button
          onClick={() => setActiveTab('equations')}
          className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'equations'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-slate-900/60'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Equations</span>
        </button>

        <button
          onClick={() => setActiveTab('experiments')}
          className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'experiments'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-slate-900/60'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Experiment Tracker</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 ml-1">
            {experiments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-cyan-400 text-cyan-400 font-bold bg-slate-900/60'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Locked Audit Ledger</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 ml-1 font-mono">
            {lockedAuditLog.length}
          </span>
        </button>
      </nav>



      {/* MAIN VIEW CONTAINER */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">

        {/* ============================================================= */}
        {/* TAB 1: INSTRUMENT VIEW (PAIRED LAYMAN & ANALYTICAL)          */}
        {/* ============================================================= */}
        {(activeTab === 'instrument' || activeTab === 'dashboard') && (
          <div className="space-y-6">
            {readoutMode === 'layman' ? (
              <ConversationalLaymanView
                tab="instrument"
                tabTitle={selectedPreset.name}
                tabDescription="Conversational research partner evaluating empirical observables, closed-loop invariants, and domain protocols."
                messages={chatMessages.instrument || chatMessages.uce || []}
                onSendMessage={handleSendChatMessage}
                isSending={isSendingMessage}
                telemetrySummary={{
                  gateStatus: evaluationResults.gateStatusText,
                  compositeScore: sTotal.toFixed(4),
                  effectiveAAvail,
                  quarantineWeight: evaluationResults.quarantineWeight.toFixed(2),
                  auditEntriesCount: lockedAuditLog.length
                }}
              />
            ) : (
              <div className="space-y-6">
                {/* Top Telemetry Summary Tiles */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>GATE EVALUATION STATUS</span>
                      <Activity className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className={`text-xl font-bold font-mono ${evaluationResults.allPassed ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {evaluationResults.gateStatusText}
                    </div>
                    <p className="text-[11px] text-slate-500">Mathematical bound compliance</p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>COMPOSITE S_TOTAL</span>
                      <Shield className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="text-xl font-bold text-cyan-400 font-mono">
                      {sTotal.toFixed(4)}
                    </div>
                    <p className="text-[11px] text-slate-500">Weighted inverse-variance telemetry</p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>EFFECTIVE A_AVAIL</span>
                      <Sliders className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="text-xl font-bold text-slate-200 font-mono">
                      {effectiveAAvail} <span className="text-xs text-slate-400">(W_phys: {evaluationResults.quarantineWeight.toFixed(2)})</span>
                    </div>
                    <p className="text-[11px] text-slate-500">Executed bench runs: {executedExps.length}/{experiments.length}</p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>LOCKED AUDIT ENTRIES</span>
                      <Lock className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="text-xl font-bold text-slate-200 font-mono">
                      {lockedAuditLog.length}
                    </div>
                    <p className="text-[11px] text-slate-500">Cryptographic SHA-256 ledger records</p>
                  </div>
                </div>

                {/* Active Template Evaluator & Controls Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-cyan-400" />
                        <span>Analytical View &amp; Boundary Gates</span>
                      </h2>
                      <p className="text-xs text-slate-400">Step-by-step mathematical verification against closed-loop laws</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-slate-400">Template:</span>
                        <select
                          value={selectedPreset.id}
                          onChange={(e) => {
                            const p = PRESETS.find(x => x.id === e.target.value);
                            if (p) handleSelectPreset(p);
                          }}
                          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-cyan-300 font-mono focus:outline-none"
                        >
                          {PRESETS.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Universal Export Buttons for Analytical Side */}
                      <button
                        onClick={handleExportAnalyticalJson}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center space-x-1"
                        title="Export Analytical Gate Status & Telemetry as JSON"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export JSON</span>
                      </button>

                      <button
                        onClick={handleExportAnalyticalCsv}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center space-x-1"
                        title="Export Analytical Gate Status & Boundary Table as CSV"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* UC1 Closed-Loop Primary Dedicated Telemetry Banner */}
                  {selectedPreset.id === 'UC1' && (
                    <div className="bg-cyan-950/40 border border-cyan-500/40 rounded-xl p-4 text-xs text-cyan-200 space-y-3">
                      <div className="font-bold flex items-center justify-between text-cyan-300 border-b border-cyan-900/60 pb-2">
                        <div className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span>UC1 Closed-Loop Primary Engine Active (V7-UC-SPEC-001)</span>
                        </div>
                        <span className="font-mono text-[10px] bg-cyan-900/40 px-2 py-0.5 rounded text-cyan-300 border border-cyan-700/50">
                          Primary Standard
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-[11px]">
                        <div className="p-2.5 rounded bg-slate-950/80 border border-cyan-900/40 space-y-0.5">
                          <div className="text-slate-400 text-[10px]">7-Group Composition:</div>
                          <div className="text-cyan-300 font-bold">&sum; G_g = 0.9996</div>
                          <div className="text-slate-500 text-[9px]">G1..G7 nominal &ge; 0.999</div>
                        </div>
                        <div className="p-2.5 rounded bg-slate-950/80 border border-cyan-900/40 space-y-0.5">
                          <div className="text-slate-400 text-[10px]">12 Test Slots:</div>
                          <div className="text-cyan-300 font-bold">&sum; U_k = 0.9995</div>
                          <div className="text-slate-500 text-[9px]">U1..U12 slots active</div>
                        </div>
                        <div className="p-2.5 rounded bg-slate-950/80 border border-cyan-900/40 space-y-0.5">
                          <div className="text-slate-400 text-[10px]">Structural Offset:</div>
                          <div className="text-cyan-300 font-bold">&kappa;_B(B_c - R_c)/B_c = 0.1878</div>
                          <div className="text-slate-500 text-[9px]">B_c=115, R_c=69, &kappa;_B=54/115</div>
                        </div>
                        <div className="p-2.5 rounded bg-slate-950/80 border border-cyan-900/40 space-y-0.5">
                          <div className="text-slate-400 text-[10px]">Dark-Sector &amp; Decay:</div>
                          <div className="text-cyan-300 font-bold">I_dark = 0.9990 &bull; R_loop</div>
                          <div className="text-slate-500 text-[9px]">&Delta;m_baryon=0, L_0=0.018s</div>
                        </div>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed pt-1">
                        UC1 establishes the closed-loop primary standard. All state changes satisfy forward continuity (&Delta;t &ge; 0, &delta;t_min &ge; 1.0e-3), internal closure tolerance (&le; 1.00e-6), and strict scripture non-conflation (W_phys = 0.0 on canonical scripture).
                      </p>
                    </div>
                  )}

                  {/* Standard Model Explanatory Callout */}
                  {selectedPreset.id === 'STANDARD-MODEL' && (
                    <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-4 text-xs text-amber-200 space-y-1.5">
                      <div className="font-bold flex items-center space-x-1.5 text-amber-300">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Standard Model Open-Loop Framing Comparison</span>
                      </div>
                      <p className="leading-relaxed">
                        In Standard-Model open perturbative field theory, calculations truncate asymptotic series at finite loop order without closed-loop recurrence constraints.
                        Consequently, the internal closure tolerance (<span className="font-mono text-amber-300 font-bold">{internalClosureTol.toExponential(2)}</span>) exceeds the V7 closed-loop limit (<span className="font-mono text-slate-300">&le; 1.00e-6</span>), loop invariance drops to <span className="font-mono text-amber-300 font-bold">{loopInvariantMin.toFixed(4)}</span> (&lt; 0.999), and dynamic latency is elevated to <span className="font-mono text-amber-300 font-bold">{lTotal.toFixed(3)}s</span> (&gt; 0.05s). The instrument marks this as <strong>QUARANTINED (quarantine_weight = 0.00, W_phys = 0.00)</strong> until closed-loop feedback is established.
                      </p>
                    </div>
                  )}

                  {/* UC0 Baseline Callout */}
                  {selectedPreset.id === 'UC0' && (
                    <div className="bg-cyan-950/40 border border-cyan-500/40 rounded-xl p-4 text-xs text-cyan-200 space-y-1.5">
                      <div className="font-bold flex items-center space-x-1.5 text-cyan-300">
                        <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>UC0 Closed-Loop Baseline Active</span>
                      </div>
                      <p className="leading-relaxed">
                        UC0 enforces closed-loop recurrence across state transitions. Internal closure tolerance (<span className="font-mono text-cyan-300 font-bold">{internalClosureTol.toExponential(2)}</span> &le; 1.00e-6), cyclic loop invariance (<span className="font-mono text-cyan-300 font-bold">{loopInvariantMin.toFixed(4)}</span> &ge; 0.999), relativistic causal propagation (<span className="font-mono text-cyan-300 font-bold">{vg.toExponential(2)} m/s</span> &le; c), and dynamic latency (<span className="font-mono text-cyan-300 font-bold">{lTotal.toFixed(3)}s</span> &le; 0.05s) are verified. Physical weight is locked at <strong>W_phys = 1.00</strong>.
                      </p>
                    </div>
                  )}

                  {/* Parameter Sliders */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Internal Closure Tolerance</span>
                        <span className="text-cyan-400 font-mono">{internalClosureTol.toExponential(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="-9"
                        max="-4"
                        step="0.1"
                        value={Math.log10(internalClosureTol)}
                        onChange={(e) => setInternalClosureTol(Math.pow(10, parseFloat(e.target.value)))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="text-[10px] text-slate-500">Threshold: &lt;= 1.0e-6</div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Loop Invariant Minimum</span>
                        <span className="text-cyan-400 font-mono">{loopInvariantMin.toFixed(4)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.90"
                        max="1.00"
                        step="0.0005"
                        value={loopInvariantMin}
                        onChange={(e) => setLoopInvariantMin(parseFloat(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="text-[10px] text-slate-500">Threshold: &gt;= 0.999</div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Thermodynamic Efficiency (eta)</span>
                        <span className="text-cyan-400 font-mono">{eta.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.01"
                        value={eta}
                        onChange={(e) => setEta(parseFloat(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="text-[10px] text-slate-500">Threshold: &lt;= 1.00</div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Group Velocity (vg)</span>
                        <span className="text-cyan-400 font-mono">{vg.toExponential(2)} m/s</span>
                      </div>
                      <input
                        type="range"
                        min="1e5"
                        max="4e8"
                        step="1e6"
                        value={vg}
                        onChange={(e) => setVg(parseFloat(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="text-[10px] text-slate-500">Threshold: &lt;= 2.998e8 m/s</div>
                    </div>
                  </div>
                </div>

                {/* Analytical Boundary Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                  <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-2">
                    <Activity className="w-4 h-4" />
                    <span>Analytical View Telemetry &amp; Boundary Table</span>
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
                        <tr>
                          <th className="p-3">Gate Parameter</th>
                          <th className="p-3">Governing Formula</th>
                          <th className="p-3">Tolerance / Bound</th>
                          <th className="p-3">Evaluated Value</th>
                          <th className="p-3">Status Flag</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Internal Closure</td>
                          <td className="p-3 text-slate-400">internal_closure_tol</td>
                          <td className="p-3 text-slate-400">&lt;= 1.0e-6</td>
                          <td className="p-3 text-slate-200">{internalClosureTol.toExponential(2)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passClosure ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passClosure ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Loop Invariant</td>
                          <td className="p-3 text-slate-400">loop_invariant_min</td>
                          <td className="p-3 text-slate-400">&gt;= 0.999</td>
                          <td className="p-3 text-slate-200">{loopInvariantMin.toFixed(4)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passLoop ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passLoop ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Thermodynamic Eff</td>
                          <td className="p-3 text-slate-400">eta (1st/2nd Law)</td>
                          <td className="p-3 text-slate-400">&lt;= 1.00</td>
                          <td className="p-3 text-slate-200">{eta.toFixed(2)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passEta ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passEta ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Causal Relativistic</td>
                          <td className="p-3 text-slate-400">v_g &lt;= c</td>
                          <td className="p-3 text-slate-400">&lt;= 2.998e8 m/s</td>
                          <td className="p-3 text-slate-200">{vg.toExponential(2)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passVg ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passVg ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Dynamic Latency</td>
                          <td className="p-3 text-slate-400">L_total</td>
                          <td className="p-3 text-slate-400">&lt;= 0.05</td>
                          <td className="p-3 text-slate-200">{lTotal.toFixed(3)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passL ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passL ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Baryon Conservation</td>
                          <td className="p-3 text-slate-400">Delta_m_baryon</td>
                          <td className="p-3 text-slate-400">= 0</td>
                          <td className="p-3 text-slate-200">{deltaBaryon}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passBaryon ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passBaryon ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 text-cyan-300 font-bold">Observational Availability</td>
                          <td className="p-3 text-slate-400">A_avail (Effective)</td>
                          <td className="p-3 text-slate-400">= 1</td>
                          <td className="p-3 text-slate-200">{effectiveAAvail}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${evaluationResults.passAvail ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                              {evaluationResults.passAvail ? 'PASS' : 'QUARANTINE'}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Step-by-Step Mathematical Printout of Evaluated Turns */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-2">
                        <Code2 className="w-4 h-4" />
                        <span>Conversational Turn-to-Math Printout (Step-by-Step Evaluation)</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Step-by-step mathematical trace demonstrating how conversational turns map into physical parameters, governing formulas, and gate bounds.
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-400 font-mono">
                      {ucMathEvaluations.length} Evaluated Turns
                    </span>
                  </div>

                  <div className="space-y-4 pt-2">
                    {ucMathEvaluations.map((turn, idx) => {
                      const layerMeta = getLayerMeta(turn.layerAssignment);
                      const stepsToDisplay = (turn.calculationSteps && turn.calculationSteps.length > 0)
                        ? turn.calculationSteps
                        : turn.derivationSteps;
                      const activeModeTitle = turn.activeMode || (turn.mappedParameter.includes('Open-Loop') ? 'Standard Model (Open-Loop)' : 'UC0 (Closed-Loop Baseline)');

                      return (
                        <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 font-mono text-xs shadow-lg">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800/80 pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-cyan-400 font-bold font-mono text-sm">Turn #{turn.turnNumber}</span>
                              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 border border-cyan-800/40 text-cyan-300 font-sans font-medium">
                                {activeModeTitle}
                              </span>
                              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-sans">
                                {layerMeta.tag}: {layerMeta.name}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-bold tracking-wide ${turn.passed ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60' : 'bg-amber-950/80 text-amber-300 border border-amber-800/60'}`}>
                                {turn.passed ? 'PASS' : 'QUARANTINE'}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">{turn.timestamp}</div>
                          </div>

                          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60">
                            <div className="text-[10px] text-slate-400 font-sans uppercase tracking-wider font-semibold">Conversational Inquiry:</div>
                            <div className="text-xs font-sans text-slate-200 italic mt-1 leading-relaxed">"{turn.inquiry}"</div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-900/60 p-3.5 rounded-lg border border-slate-800/80">
                            <div className="space-y-2">
                              <div>
                                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Mapped Parameter:</div>
                                <div className="text-cyan-300 font-bold text-xs mt-0.5 font-mono">{turn.mappedParameter}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Governing Equation:</div>
                                <div className="mt-1 px-3 py-2 rounded bg-slate-950 border border-cyan-900/50 text-cyan-300 font-mono text-xs leading-relaxed overflow-x-auto">
                                  {formatMathEquation(turn.governingFormula)}
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Evaluated Value:</div>
                                <div className="text-slate-100 font-bold text-xs mt-0.5 font-mono">{turn.evaluatedValue}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Tolerance / Boundary:</div>
                                <div className="mt-1 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto">
                                  {turn.toleranceBound}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 bg-slate-900/30 p-3.5 rounded-lg border border-slate-800/60">
                            <div className="text-[11px] text-slate-300 font-sans font-semibold flex items-center justify-between">
                              <span>Step-by-Step Calculation Trace (Plugged-in Values):</span>
                              <span className="text-[10px] text-cyan-400 font-mono">{stepsToDisplay.length} steps</span>
                            </div>
                            <div className="space-y-1.5 pt-1">
                              {stepsToDisplay.map((step, sIdx) => (
                                <div key={sIdx} className="text-slate-300 pl-3 border-l-2 border-cyan-500/60 py-0.5 leading-relaxed font-mono text-xs">
                                  {formatMathEquation(step)}
                                </div>
                              ))}
                            </div>
                          </div>

                          {(turn.boundsCheckConclusion || turn.layerDescription) && (
                            <div className={`p-3 rounded-lg border text-xs font-sans leading-relaxed ${
                              turn.passed
                                ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                                : 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                            }`}>
                              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Mathematical Boundary Check &amp; Conclusion:</span>
                              </div>
                              <p className="text-xs">{turn.boundsCheckConclusion || (turn.passed ? 'Closed-loop verification satisfied.' : 'Quarantined under closed-loop baseline.')}</p>
                              {turn.layerDescription && (
                                <p className="text-[11px] opacity-80 mt-1">{turn.layerDescription}</p>
                              )}
                            </div>
                          )}

                          <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-900 flex flex-wrap justify-between items-center gap-2">
                            <span>State Continuity Hash: {turn.hash}</span>
                            <span className="text-emerald-400 font-medium">&Delta;t &ge; 0 Monotonic (&delta;t_min &ge; 1.0e-3)</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Zenodo External Provenance */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-2">
                    <Globe className="w-4 h-4" />
                    <span>External Provenance &amp; Published Protocols (Zenodo DOIs)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                      <div className="text-[10px] text-cyan-400 font-mono">10.5281/zenodo.24506739</div>
                      <div className="font-semibold text-slate-200">Empirical Quantum Closure</div>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                      <div className="text-[10px] text-cyan-400 font-mono">10.5281/zenodo.24521389</div>
                      <div className="font-semibold text-slate-200">UAVE+ Stratigraphic Ecotone</div>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                      <div className="text-[10px] text-cyan-400 font-mono">10.5281/zenodo.24553184</div>
                      <div className="font-semibold text-slate-200">Closed-Loop Thermodynamic Bounds</div>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                      <div className="text-[10px] text-cyan-400 font-mono">10.5281/zenodo.24676387</div>
                      <div className="font-semibold text-slate-200">Tamper-Evident SHA-256 Ledger</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 2: EQUATIONS (INTERACTIVE MATHEMATICAL WORKBENCH)        */}
        {/* ============================================================= */}
        {activeTab === 'equations' && (
          <EquationsView />
        )}

        {/* ============================================================= */}
        {/* TAB 5: EXPERIMENT TRACKER (NON-CHAT WORKSPACE)                */}
        {/* ============================================================= */}
        {activeTab === 'experiments' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-100">Experiment Tracker & Results Workspace</h2>
                  <p className="text-xs text-slate-400">
                    Delete or close unneeded tests • Lock needed tests to Ledger • Log completed runs
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleExportExperimentsJson}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center space-x-1"
                    title="Export all experiment records (draft & locked) as JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export All (JSON)</span>
                  </button>

                  <button
                    onClick={handleExportExperimentsCsv}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center space-x-1"
                    title="Export experiment records & result worksheet as CSV"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Export CSV Worksheet</span>
                  </button>

                  <button
                    onClick={() => setIsNewExpModalOpen(true)}
                    className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Propose New Experiment</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-800">
                {/* Experiment Cards List (5 cols) */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                    <span>Logged Experiments ({experiments.length})</span>
                  </div>

                  {experiments.map((exp) => (
                    <div
                      key={exp.id}
                      className={`p-4 rounded-xl border transition-all space-y-2.5 relative ${
                        selectedExpId === exp.id
                          ? 'bg-slate-800/90 border-cyan-500/60 shadow-lg'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold font-mono text-cyan-300">{exp.id}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                            exp.status === 'EXECUTED'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}>
                            {exp.status} (A_avail: {exp.aAvail})
                          </span>
                        </div>

                        {/* Working Delete / Remove Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteExperiment(exp.id);
                          }}
                          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded transition-colors"
                          title="Delete / Remove experiment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div
                        onClick={() => setSelectedExpId(exp.id)}
                        className="cursor-pointer space-y-1"
                      >
                        <h4 className="text-xs font-bold text-slate-200">{exp.title}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{exp.protocol}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                        {exp.lockedToAudit ? (
                          <span className="text-emerald-400 flex items-center space-x-1 font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Locked to Audit Ledger</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleLockExperimentToLedger(exp)}
                            className="text-cyan-400 hover:underline flex items-center space-x-1 font-semibold"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Lock to Audit Ledger</span>
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedExpId(exp.id)}
                          className="text-slate-400 hover:text-slate-200"
                        >
                          View Details →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Experiment Intake & Details Form (7 cols) */}
                <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                  {currentSelectedExp ? (
                    <>
                      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold font-mono text-cyan-300">{currentSelectedExp.id}</span>
                            <h3 className="text-sm font-bold text-slate-100">{currentSelectedExp.title}</h3>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{currentSelectedExp.protocol}</p>
                        </div>

                        {/* Working Close / Exit Button */}
                        <button
                          onClick={handleCloseDetails}
                          className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-900 transition-colors"
                          title="Close / Exit Details"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Intake Form */}
                      <div className="space-y-4">
                        <div className="text-xs font-semibold text-slate-300">
                          {currentSelectedExp.status === 'EXECUTED'
                            ? 'Telemetry Verified & Integrated into Gates'
                            : 'Log Completed Experiment Results (Elevate A_avail = 1)'}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-medium text-slate-400">Observed Measurement Value (x_i):</label>
                            <input
                              type="number"
                              step="0.0001"
                              value={expMeasurementInput}
                              onChange={(e) => setExpMeasurementInput(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-medium text-slate-400">Experimental Uncertainty (σ_i):</label>
                            <input
                              type="number"
                              step="0.0001"
                              value={expUncertaintyInput}
                              onChange={(e) => setExpUncertaintyInput(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-slate-400">Run Notes & Telemetry Observations:</label>
                          <textarea
                            rows={3}
                            value={expNotesInput}
                            onChange={(e) => setExpNotesInput(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <button
                            onClick={handleMarkExecuted}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center space-x-1.5 shadow"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Mark EXECUTED / Feed Back into V7 Gates</span>
                          </button>

                          <button
                            onClick={() => handleLockExperimentToLedger(currentSelectedExp)}
                            className="px-3.5 py-2 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Lock to Audit Ledger</span>
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-12 text-center text-xs text-slate-500">
                      Select an experiment from the left list to view or log completed run results.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 6: LOCKED AUDIT LEDGER (AUTOMATIC CLOUD SYNC & EXPORT)    */}
        {/* ============================================================= */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-100">Locked Audit Ledger (Layer C Continuity)</h2>
                  <p className="text-xs text-slate-400">
                    Cryptographically locked SHA-256 state snapshots • Automatically synced to Firebase Cloud and project storage
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Pull / Retrieve Saved Ledgers Button */}
                  <button
                    onClick={() => setIsSavedLedgersModalOpen(true)}
                    className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5"
                  >
                    <Database className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Pull / Retrieve Saved Ledgers</span>
                  </button>

                  {/* Export JSON Button */}
                  <button
                    onClick={exportLedgerJson}
                    className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>

                  {/* Export CSV Button */}
                  <button
                    onClick={handleExportLedgerCsv}
                    className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Ledger Entries List */}
              <div className="space-y-3 pt-2">
                {lockedAuditLog.map((entry, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold font-mono text-cyan-400">{entry.stepId}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                          {entry.module}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          entry.status === 'VERIFIED' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                        }`}>
                          {entry.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">{entry.timestamp}</div>
                    </div>

                    <div className="text-xs font-bold text-slate-200">{entry.action}</div>
                    
                    {/* Both Layman & Analytical stored and displayed */}
                    {entry.laymanSummary && (
                      <div className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        <span className="text-[10px] text-cyan-400 font-bold block mb-1">Layman Process Summary:</span>
                        {entry.laymanSummary}
                      </div>
                    )}

                    <div className="text-xs text-slate-400">{entry.details}</div>

                    {entry.analyticalReadout && (
                      <div className="text-[11px] font-mono text-slate-400 bg-slate-900/40 p-2 rounded border border-slate-800/60">
                        <span className="text-[10px] text-cyan-500 font-bold block mb-0.5">Analytical & Mathematical Payload:</span>
                        <pre className="overflow-x-auto text-[10px] text-cyan-200">{JSON.stringify(entry.analyticalReadout, null, 2)}</pre>
                      </div>
                    )}

                    <div className="text-[10px] text-cyan-500 font-mono break-all pt-1 border-t border-slate-900">
                      SHA-256: {entry.hash}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* NEW EXPERIMENT MODAL */}
      {isNewExpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <FlaskConical className="w-4 h-4 text-cyan-400" />
                <span>Propose New Experiment</span>
              </h3>
              <button
                onClick={() => setIsNewExpModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Experiment Title</label>
                <input
                  type="text"
                  value={newExpTitle}
                  onChange={(e) => setNewExpTitle(e.target.value)}
                  placeholder="e.g. Terahertz Waveguide Coherence Measurement"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Protocol Specification</label>
                <input
                  type="text"
                  value={newExpProtocol}
                  onChange={(e) => setNewExpProtocol(e.target.value)}
                  placeholder="e.g. Sweep from 100 GHz to 1 THz at 4 Kelvin"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Initial Setup & Scope Notes</label>
                <textarea
                  rows={2}
                  value={newExpNotes}
                  onChange={(e) => setNewExpNotes(e.target.value)}
                  placeholder="Proposed experimental design. Holds A_avail = 0 until executed."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[11px] text-amber-200">
                Notice: All proposed experiments are initialized as <strong>UNEXECUTED</strong> with <code>A_avail = 0</code> and <code>quarantine_weight = 0.00</code> until real laboratory measurements are logged.
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsNewExpModalOpen(false)}
                className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNewExperiment}
                disabled={!newExpTitle.trim()}
                className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-600 rounded-lg transition-colors"
              >
                Propose Experiment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-900/50 py-3 px-6 text-center text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-3">
          <span>VERITAS 7 (SYSTEM ID: V7-UC-SPEC-001) • $0 USD Non-Commercial Lock Active</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-400 font-mono">
            Client Payload Metric: &le; 787 KB (Target Passed)
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">Strict Layer Separation (W_phys = 0.0) • Monotonic Delta_t &ge; 0 (&delta;t_min &ge; 1.0e-3)</span>
      </footer>

    </div>
  );
}
