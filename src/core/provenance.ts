/**
 * Voice of God — Provenance ("black-boxless") layer
 *
 * Every answer the assistant gives carries a provenance record that says
 * where it came from, how confident it is, and whether a deterministic
 * rule has verified it. Generative-model output is never marked verified
 * on its own; it is a hypothesis until a rule or source confirms it.
 */
import type { TrinityModuleId } from './governance';

export type ProvenanceSource =
  | 'deterministic_engine' // Veritas math / rule engines — fully reproducible
  | 'canon_text'           // Direct text from the 115-book corpus or a data file
  | 'rule_routing'         // A governance rule fired (e.g. WWJD -> Priesthood Sermons)
  | 'generative_model'     // Gemini or any other language model — unverified by default
  | 'offline_fallback'     // Built-in fallback when the model is unavailable
  | 'user_input';          // Something the user entered

export interface Provenance {
  module: TrinityModuleId;
  source: ProvenanceSource;
  /** 0..1 — deterministic and canon sources are 1; model output is capped below 1. */
  confidence: number;
  /** True only when a deterministic rule or canon source backs the content. */
  verified: boolean;
  /** Human-readable explanation of how the answer was produced. */
  reasoning: string;
  /** Model name when source is generative_model. */
  model?: string;
  timestamp: string;
}

export const MODEL_CONFIDENCE_CAP = 0.6;

const VERIFIED_SOURCES: ReadonlySet<ProvenanceSource> = new Set([
  'deterministic_engine',
  'canon_text',
  'rule_routing',
  'user_input',
]);

export function createProvenance(
  module: TrinityModuleId,
  source: ProvenanceSource,
  reasoning: string,
  options: { confidence?: number; model?: string; now?: Date } = {}
): Provenance {
  const verified = VERIFIED_SOURCES.has(source);
  const requested = options.confidence ?? (verified ? 1 : source === 'generative_model' ? MODEL_CONFIDENCE_CAP : 0.5);
  const cap = source === 'generative_model' ? MODEL_CONFIDENCE_CAP : 1;
  const confidence = Math.max(0, Math.min(cap, requested));
  return {
    module,
    source,
    confidence,
    verified,
    reasoning,
    model: options.model,
    timestamp: (options.now ?? new Date()).toISOString(),
  };
}

/** Short label suitable for showing under an answer in any of the three apps. */
export function describeProvenance(p: Provenance): string {
  const status = p.verified ? 'Verified' : 'Unverified';
  const src = p.source.replace(/_/g, ' ');
  return `${status} · ${src}${p.model ? ` (${p.model})` : ''} · confidence ${p.confidence.toFixed(2)}`;
}
