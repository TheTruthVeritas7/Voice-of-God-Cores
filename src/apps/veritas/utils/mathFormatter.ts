// Utility functions for rendering mathematical expressions and cleaning Layman view text

/**
 * Converts raw LaTeX expressions and delimiters ($...$, $$...$$, \command) into
 * clean, readable plain-English mathematical typography for the Layman View.
 */
export function formatLaymanText(text: string): string {
  if (!text) return '';

  let cleaned = text;

  // 1. Remove $$...$$ and $...$ block/inline math delimiters
  cleaned = cleaned.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  cleaned = cleaned.replace(/\$([^\$\n]+?)\$/g, '$1');

  // 2. Common LaTeX fraction: \frac{a}{b} -> (a) / (b)
  cleaned = cleaned.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');

  // 3. Common superscripts and scientific exponents
  cleaned = cleaned.replace(/10\^\{-?(\d+)\}/g, (_, exp) => `10⁻${toSuperScript(exp)}`);
  cleaned = cleaned.replace(/10\^(\d+)/g, (_, exp) => `10${toSuperScript(exp)}`);
  cleaned = cleaned.replace(/\^2/g, '²');
  cleaned = cleaned.replace(/\^3/g, '³');
  cleaned = cleaned.replace(/\^([0-9a-zA-Z+-]+)/g, (_, exp) => toSuperScript(exp));

  // 4. Common mathematical and physical symbol commands
  const symbolMap: Record<string, string> = {
    '\\le': '≤',
    '\\leq': '≤',
    '\\ge': '≥',
    '\\geq': '≥',
    '\\approx': '≈',
    '\\ne': '≠',
    '\\neq': '≠',
    '\\times': '×',
    '\\cdot': '·',
    '\\pm': '±',
    '\\epsilon': 'ε',
    '\\alpha_s': 'α_s',
    '\\alpha': 'α',
    '\\beta': 'β',
    '\\gamma': 'γ',
    '\\omega': 'ω',
    '\\sigma': 'σ',
    '\\Delta_t': 'Δt',
    '\\Delta': 'Δ',
    '\\nabla': '∇',
    '\\partial': '∂',
    '\\oint': '∮',
    '\\sum': 'Σ',
    '\\mathbf{J}': 'J',
    '\\mathcal{I}': 'I',
    '\\mathcal{O}': 'O',
    '\\in': '∈',
    '\\forall': '∀',
    '\\rightarrow': '→',
    '\\quad': '  ',
    '\\;': ' ',
    '\\,': ' ',
    '\\text': '',
    '\\mathcal': ''
  };

  for (const [cmd, sym] of Object.entries(symbolMap)) {
    // Replace with global regex
    const escaped = cmd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(escaped, 'g'), sym);
  }

  // 5. Clean up any leftover LaTeX braces around single tokens: {word} -> word (if preceded by stripped command)
  cleaned = cleaned.replace(/\{([^{}\n]{1,30})\}/g, '$1');

  // 6. Clean double backslashes
  cleaned = cleaned.replace(/\\\\/g, '\n');

  return cleaned;
}

/**
 * Formats governing formulas for the Analytical View so they render with
 * clean mathematical typography instead of raw LaTeX strings.
 */
export function formatMathEquation(formula: string): string {
  if (!formula) return '';
  return formatLaymanText(formula).trim();
}

/**
 * Helper to convert numbers or characters to unicode superscripts
 */
function toSuperScript(str: string): string {
  const map: Record<string, string> = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'n': 'ⁿ', 'i': 'ⁱ', 'L': 'ᴸ'
  };
  return str.split('').map(char => map[char] || char).join('');
}

/**
 * Clean layer description for Analytical View
 */
export function getLayerMeta(layer: 'LAYER_A_EMPIRICAL' | 'LAYER_B_CLOSED_LOOP' | 'LAYER_C_CONTINUITY' | string) {
  switch (layer) {
    case 'LAYER_A_EMPIRICAL':
      return {
        tag: 'Layer A',
        name: 'Empirical Observables',
        description: 'Testable measurements in SI or [1] units, uncertainty bounds, and null baselines.'
      };
    case 'LAYER_B_CLOSED_LOOP':
      return {
        tag: 'Layer B',
        name: 'Canonical Scripture & Covenant Non-Conflation',
        description: 'Pastoral / spiritual synthesis strictly isolated with zero physical weight (W_phys = 0.0).'
      };
    case 'LAYER_C_CONTINUITY':
      return {
        tag: 'Layer C',
        name: 'Forward Chronological Continuity',
        description: 'Monotonically advancing sequence (Δt ≥ 0, δt_min ≥ 1.0e-3), preventing retroactive leakage.'
      };
    default:
      return {
        tag: 'Layer A/B',
        name: 'Coupled State Boundary',
        description: 'Integrated verification against physical closure and causal continuity.'
      };
  }
}
