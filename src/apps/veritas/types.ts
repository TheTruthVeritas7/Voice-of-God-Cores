export type ViewTab = 'instrument' | 'equations' | 'experiments' | 'audit' | 'dashboard' | 'uce' | 'uave' | 'curiosity';
export type ReadoutMode = 'layman' | 'analytical';
export type TemplateId = 'UC1' | 'UC0' | 'UC_PLUS' | 'STANDARD_MODEL' | 'UAVE_PLUS' | 'CURIOSITY';

export interface ChatAttachment {
  name: string;
  type: string;
  dataUrl?: string;
  size?: number;
}

export interface MathTurnEvaluation {
  turnNumber: number;
  timestamp: string;
  inquiry: string;
  activeMode?: string;
  mappedParameter: string;
  governingFormula: string;
  evaluatedValue: number | string;
  toleranceBound: string;
  calculationSteps?: string[];
  derivationSteps: string[];
  boundsCheckConclusion?: string;
  passed: boolean;
  layerAssignment: 'LAYER_A_EMPIRICAL' | 'LAYER_B_CLOSED_LOOP' | 'LAYER_C_CONTINUITY';
  layerDescription?: string;
  hash: string;
}

export interface ProtocolEvaluation {
  topicId: string;
  topicName: string;
  nonCommercialUsd: 0;
  presetFreeDefault: boolean;
  layerA: {
    empiricalObservables: string[];
    siUnits: string[];
    uncertainties: string[];
    rivalNullBaselines: string[];
  };
  layerB: {
    conceptualScripturalSynthesis: string[];
    wPhys: 0.0;
    nonConflationConfirmed: boolean;
    canonicalNotes: string[];
  };
  layerC: {
    forwardContinuityDeltaT: number;
    sequenceDeltaTMin: number;
    monotonicContinuity: boolean;
  };
  coupledTwoSideDynamics: {
    leftSidePhysicalInvariance: number;
    rightSideContinuityIndex: number;
    couplingResonance: string;
  };
  stageGates: {
    stage1MathClosure: {
      name: string;
      tolerance: string;
      evaluatedValue: number;
      passed: boolean;
    };
    stage2FieldTelemetry: {
      name: string;
      datasetsCount: number;
      minDatasetsRequired: number;
      passed: boolean;
    };
    stage3GatedDeployment: {
      name: string;
      status: 'QUARANTINED' | 'CONVERGENT_ACTIVE';
      quarantineWeight: number;
      passed: boolean;
    };
  };
  routingDestination: 'UCE_UCP_EVALUATOR' | 'UAVE_EARTH_ARCHAEOLOGY' | 'EXPERIMENT_REGISTRY' | 'PRIESTHOOD_SERMONS';
  overallStatus: 'VERIFIED' | 'QUARANTINED' | 'NON_CONVERGENT';
  sha256StateHash: string;
  zenodoProvenance: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: string;
  text: string;
  tab: ViewTab;
  attachment?: ChatAttachment;
  groundingSources?: any[];
  protocolData?: ProtocolEvaluation;
  mathEvaluation?: MathTurnEvaluation;
  isWwjdRouting?: boolean;
}

export interface ExperimentRecord {
  id: string;
  title: string;
  protocol: string;
  status: 'UNEXECUTED' | 'EXECUTED';
  lock_status?: 'draft' | 'locked';
  sourceView?: string;
  hash?: string;
  aAvail: number;
  measuredValue: number | null;
  uncertainty: number | null;
  notes: string;
  createdAt?: string;
  laymanSummary?: string;
  analyticalSummary?: any;
  lockedToAudit?: boolean;
  lockedAuditId?: string;
  attachments?: ChatAttachment[];
}

export interface AuditEntry {
  timestamp: string;
  stepId: string;
  module: string;
  action: string;
  status: 'VERIFIED' | 'FALSIFIED' | 'NULL_TIED' | 'UNDER_DETERMINED' | 'QUARANTINED' | 'NON_CONVERGENT';
  hash: string;
  details: string;
  groundingSources?: any[];
  laymanSummary?: string;
  analyticalReadout?: any;
  lockedFromExperimentId?: string;
}

export interface SavedLedgerItem {
  id: string;
  savedAt: string;
  entriesCount: number;
  nonCommercialUsd: 0;
  fileName: string;
}

export interface PresetClaim {
  id: string;
  name: string;
  type: 'physical' | 'archaeological' | 'pseudophysical';
  internalClosureTol: number;
  loopInvariantMin: number;
  eta: number;
  vg: number;
  lTotal: number;
  deltaBaryon: number;
  aAvail: number;
  iFals: number;
  sources: { value: number; sigma: number; source: string }[];
  sNull: number;
  // UC1 Specific Parameters
  isUC1Primary?: boolean;
  bc?: number;
  rc?: number;
  kappaB?: number;
  cR?: number;
  eBit?: number;
  iMax?: number;
  etaCap?: number;
  deltaSNull?: number;
  lambdaDecay?: number;
}

export interface UC1ComputationResult {
  sTotal: number;
  sevenGroupsSum: number;
  twelveSlotsSum: number;
  structuralOffset: number;
  iDark: number;
  rLoop: number;
  lDecay: number;
  passedClosure: boolean;
  passedLoopInvariant: boolean;
  passedCausality: boolean;
  passedContinuity: boolean;
  overallPassed: boolean;
  deltaT: number;
  timestamp: string;
  hash: string;
}

export interface SubSlotAnchor {
  name: string;
  dob: string;
}

export type SubSlotEntry = SubSlotAnchor | string;

export interface UserAnchorCoordinates {
  fullName: string;
  dob: string;
  subSlots: (SubSlotAnchor | string)[];
  seedSlots?: (SubSlotAnchor | string)[];
  unitSystem: 'imperial' | 'si' | 'IMPERIAL' | 'SI';
  lastSyncedAt?: string;
  uid?: string;
}

export const DEFAULT_ANCHOR_COORDINATES: UserAnchorCoordinates = {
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
  unitSystem: 'imperial'
};

