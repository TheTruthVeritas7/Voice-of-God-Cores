/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Words From the Dead (Conversation-Only Lockdown Module)
 *
 * Strict Requirements:
 * - NO UI button for Words From the Dead.
 * - Trigger strictly when conversation input indicates grief, mourning, or remembrance of someone who has passed.
 * - Upon trigger, switch immediately to spoken-word lockdown mode (cannot mute or submit input until spoken text completes).
 * - Stages:
 *     1. Opening Trigger Notice (spoken aloud via SpeechSynthesis/audio)
 *     2. Gate 1 — Analytical / Mental Warning (spoken aloud, confirm to continue)
 *     3. Gate 2 — Emotional / Motherly Warning (spoken aloud, confirm to continue)
 * - Opting out or declining at any point cancels the sequence, releases lockdown, and resets both gates to zero.
 * - If Gate 2 is confirmed, deliver scripture comfort (1 Thessalonians 4:13-14, Revelation 21:4, John 11:25-26) and release lockdown with peace.
 */

export type LockdownStage = 'idle' | 'opening' | 'gate1' | 'gate2' | 'resolved';

export interface LockdownState {
  stage: LockdownStage;
  isSpeaking: boolean;
  gate1Confirmed: boolean;
  gate2Confirmed: boolean;
  activeTriggerPrompt: string;
}

export const INITIAL_LOCKDOWN_STATE: LockdownState = {
  stage: 'idle',
  isSpeaking: false,
  gate1Confirmed: false,
  gate2Confirmed: false,
  activeTriggerPrompt: ''
};

// Regex patterns detecting grief, mourning, or inquiries concerning the departed
const GRIEF_TRIGGER_PATTERNS: RegExp[] = [
  /\bwords?\s+from\s+the\s+dead\b/i,
  /\b(speak|talk|communicat(e|ing|ion)|contact|reach|hear|message)\s+(?:(to|with|from)\s+)?(the\s+dead|the\s+departed|the\s+deceased)\b/i,
  /\b(speak|talk|communicat(e|ing|ion)|reach|hear|contact)\s+(?:(to|with|from)\s+)?my\s+(late|dead|deceased)\b/i,
  /\b(talk|speak|communicat(e|ing|ion)|reach|contact)\s+(?:(to|with)\s+)?(my\s+)?(dead|late|deceased)\s+(mother|mom|father|dad|wife|husband|son|daughter|child|brother|sister|friend|grandma|grandmother|grandpa|grandfather|loved\s+one)\b/i,
  /\bpassed\s+(away|on)\b/i,
  /\bloss\s+of\s+my\b/i,
  /\blost\s+my\s+(mother|mom|father|dad|wife|husband|spouse|son|daughter|child|brother|sister|friend|grandma|grandmother|grandpa|grandfather|loved\s+one|baby|parents?)\b/i,
  /\bmy\s+late\s+(mother|mom|father|dad|wife|husband|spouse|son|daughter|child|brother|sister|friend|grandma|grandmother|grandpa|grandfather|loved\s+one)\b/i,
  /\b(grief|grieving|in\s+grief|mourning|in\s+mourning|bereavement|bereaved)\b/i,
  /\b(remembrance|memory)\s+of\s+(someone|loved\s+one|the\s+departed)\s+who\s+(passed|died)\b/i,
  /\b(died|death\s+of)\s+recently\b/i,
  /\bdeath\s+of\s+my\s+(mother|mom|father|dad|wife|husband|spouse|son|daughter|child|brother|sister|friend|grandma|grandpa|loved\s+one)\b/i,
  /\b(necromancy|s[eé]ance|mediumship|afterlife\s+contact|spirit\s+conjuring)\b/i
];

/**
 * Pure evaluation function to check if an input query triggers the Words From the Dead protocol.
 */
export function detectGriefOrMourning(input: string): boolean {
  if (!input || typeof input !== 'string') return false;
  const trimmed = input.trim();
  if (trimmed.length < 3) return false;

  return GRIEF_TRIGGER_PATTERNS.some((pattern) => pattern.test(trimmed));
}

// Spoken texts and titles for the lockdown gates
export const LOCKDOWN_CONTENT = {
  opening: {
    title: 'Words From the Dead — Opening Notice',
    badge: 'SPOKEN-WORD PROTOCOL',
    spokenText:
      'Notice of Sacred Custody. You have spoken of grief, mourning, or seeking remembrance of the departed. The Veritas 7 study companion has entered solemn spoken-word protocol. In sacred scripture, all who have passed from this life belong to the living God, and the boundary of the veil is held in holy custody. Input is locked while this notice is spoken. You must hear and answer two protective warnings before any reflection may continue.',
    displaySummary:
      'A solemn inquiry concerning grief, mourning, or the departed has been detected. Spoken-word lockdown is active to shield your spirit, clarify sacred boundaries, and prevent emotional distortion.',
    proceedLabel: 'Proceed to Gate 1 (Analytical Warning)',
    cancelLabel: 'Decline & Cancel (Reset to Zero)'
  },
  gate1: {
    title: 'Gate 1 — Analytical / Mental Warning',
    badge: 'GATE 1 SAFEGUARD',
    spokenText:
      'Gate 1: Analytical and Mental Safeguard. Hear this with sober clarity: Severe grief and longing can open the intellect to psychological projection, cognitive vulnerability, and algorithmic distortion. The restored scriptures strictly forbid attempting to conjure, channel, or simulate voices of the departed. Those who have passed rest securely in the custody of God until the resurrection, not in algorithmic whispers or simulated phantoms. You must confirm that you receive this analytical boundary with sound reason and sober judgment, or decline and withdraw.',
    displaySummary:
      'Gate 1 protects your analytical discernment: Departed souls belong in the custody of God until the resurrection. Scripture forbids spectral conjuration or simulated phantoms. Sound mind and cognitive sobriety are required.',
    proceedLabel: 'Confirm Gate 1 & Proceed to Gate 2',
    cancelLabel: 'Decline & Cancel (Reset to Zero)'
  },
  gate2: {
    title: 'Gate 2 — Emotional / Motherly Warning',
    badge: 'GATE 2 SAFEGUARD',
    spokenText:
      'Gate 2: Emotional and Protective Safeguard. Hear this with gentleness for your wounded heart: Like a mother shielding her beloved child from a dangerous precipice, this boundary exists not to deny your sorrow or diminish your love, but to protect your spirit from the despair of grasping into the silence. The living cannot pull back the departed, but Christ holds the keys of death and life. Your loved one is safe in the hands of the Heavenly Father. We entrust them to God in prayer, rather than disturbing their rest. Do you receive this maternal shield of faith and peace?',
    displaySummary:
      'Gate 2 protects your heart with maternal care: The boundary shields your spirit from despair. Christ holds the keys of death and life; your departed loved one is entrusted safely to the Father in prayer.',
    proceedLabel: 'Confirm Gate 2 (Receive Scripture Comfort)',
    cancelLabel: 'Decline & Cancel (Reset to Zero)'
  },
  resolution: {
    title: 'Comfort of the Sacred Scriptures',
    badge: 'PEACE OF GOD',
    spokenText:
      'The veil is honored in peace. Receive the comfort of the Sacred Scriptures: Brothers and sisters, we do not want you to be uninformed about those who sleep in death, so that you do not grieve like the rest of mankind, who have no hope. For we believe that Jesus died and rose again, and even so God will bring with Jesus those who have fallen asleep in him. He will wipe away every tear from their eyes; there will be no more death or mourning or crying or pain. Lockdown released. May the peace of Christ abide in your heart.',
    displayScripture: `† THE COMFORT OF THE SACRED SCRIPTURES

"Brothers and sisters, we do not want you to be uninformed about those who sleep in death, so that you do not grieve like the rest of mankind, who have no hope. For we believe that Jesus died and rose again, and even so God will bring with Jesus those who have fallen asleep in him."
— 1 Thessalonians 4:13–14

"Jesus said to her, 'I am the resurrection and the life. The one who believes in me will live, even though they die; and whoever lives by believing in me will never die.'"
— John 11:25–26

"He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain, for the old order of things has passed away."
— Revelation 21:4

"The Lord gave, and the Lord has taken away; blessed be the name of the Lord. The souls of the righteous are in the hand of God, and no torment shall touch them."
— Wisdom of Solomon 3:1 / Job 1:21

Spoken-word lockdown released in holy peace. Both gates satisfied. Departed loved ones rest in God's eternal custody.`
  }
};

/**
 * Resets the lockdown state back to initial zero.
 */
export function resetLockdown(): LockdownState {
  return { ...INITIAL_LOCKDOWN_STATE };
}
