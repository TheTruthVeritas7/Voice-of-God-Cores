/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createProvenance, type Provenance } from '../../../core/provenance';

// Educational & Study Helper boundary declaration:
// Distinct from the Voice of God canonical work and app itself.
export const AI_ASSISTANT_DISCLAIMER =
  'This AI study assistant is an organizational and linguistic helper designed solely for educational comparison and translation assistance. It is distinct from the Voice of God canonical work and makes no spiritual or prophetic claims.';

/**
 * All Gemini calls now go through the Trinity server (/api/scriptures-ai) so the
 * API key never ships to the browser. Every result carries a provenance record:
 * model output is always marked unverified; offline and rule answers are verified.
 */
interface ServerAiResult {
  text: string;
  provenance: Provenance;
}

async function callServerAi(task: 'translate' | 'study', payload: Record<string, string>): Promise<ServerAiResult | null> {
  try {
    const res = await fetch('/api/scriptures-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, ...payload }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data.text !== 'string' || !data.text.trim()) return null;
    return { text: data.text.trim(), provenance: data.provenance };
  } catch {
    return null;
  }
}

/**
 * Translates a sacred text excerpt or study section into any of the 27 target languages
 * using Gemini (server-side) when online, with fallback to the original text if offline.
 */
export async function translateTextWithGemini(
  text: string,
  targetLanguageName: string
): Promise<string> {
  const result = await callServerAi('translate', { text, targetLanguageName });
  return result?.text || text;
}

export interface StudyAnswer {
  text: string;
  provenance: Provenance;
}

/**
 * Answers scriptural, historical, and literary study inquiries using Gemini
 * with automatic fallback to local knowledge if offline or without API key.
 */
export async function askStudyAssistantWithProvenance(
  query: string,
  context?: string
): Promise<StudyAnswer> {
  const offline = (text: string, why: string): StudyAnswer => ({
    text,
    provenance: createProvenance('scriptures', 'offline_fallback', why, { confidence: 1 }),
  });
  const normalized = query.trim().toLowerCase();

  // Route WWJD queries strictly to Priesthood Sermons
  if (normalized.includes('wwjd') || normalized.includes('what would jesus do')) {
    return {
      text: 'In accordance with Voice of God governance, all WWJD inquiries are routed strictly to the Priesthood Sermons of Christ. You can examine Christ’s direct words in the Sermon on the Mount, Sermon on the Plain, and the Upper Room Discourse via Function 5 (Priesthood / WWJD).',
      provenance: createProvenance('scriptures', 'rule_routing', 'WWJD rule fired: routed to Priesthood Sermons.'),
    };
  }

  const online = await callServerAi('study', { query, context: context || '' });
  if (online) return online;

  // High-fidelity offline local fallback
  if (normalized.includes('115') || normalized.includes('canon') || normalized.includes('books')) {
    return offline('The 115-Book Continuous Canon unifies the Hebrew Scriptures (Tanakh), the Deuterocanonical books, the Ethiopian Extended Canon (including 1 Enoch, Jubilees, Meqabyan), and the Apostolic Writings into an unbroken prose narrative of redemption and divine brotherhood.', 'Built-in offline concordance entry.');
  }

  if (normalized.includes('epoch') || normalized.includes('9')) {
    return offline('The narrative is structured across 9 continuous epochs: from Epoch 1 (The Primordial Dawn & Patriarchs) through Epoch 5 (The Incarnation & Ministry of Christ) to Epoch 9 (Consummation & The Universal Shelter of God).', 'Built-in offline concordance entry.');
  }

  if (normalized.includes('veritas') || normalized.includes('emblem') || normalized.includes('crop')) {
    return offline('The Veritas 7 emblem features concentric crop-circle rings (representing divine macrocosm and microcosm), a central cross denoting Christ representing man before God, and the V7 mark denoting the 7 foundational pillars of eternal truth under $0 non-commercial grace.', 'Built-in offline concordance entry.');
  }

  if (normalized.includes('book 116') || normalized.includes('116')) {
    return offline('Book 116 ("The Testament of the Bridegroom") is an optional capstone testament. It is toggleable (defaulted OFF for pure 115-book reading) and provides the author\'s five foundational tenets of love, faith, brotherhood, and non-commercial grace.', 'Built-in offline concordance entry.');
  }

  return offline(`Study Guidance for "${query}":\n\nThe 115-Book Canon emphasizes that Christ represents man before God, and that God’s sovereign will is righteous brotherhood and selfless love. You can navigate through the 9 Epochs in Function 2 (Continuous Story) or consult the Priesthood Sermons in Function 5 for ethical guidance.`, 'General offline study guidance.');
}


/** Backwards-compatible plain-text API used by the reader panels. */
export async function askStudyAssistant(query: string, context?: string): Promise<string> {
  return (await askStudyAssistantWithProvenance(query, context)).text;
}
