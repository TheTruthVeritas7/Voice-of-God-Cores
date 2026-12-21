/**
 * Voice of God — Trinity Core Governance (single source of truth)
 *
 * These constants were previously defined separately in Veritas 7,
 * The Scriptures According to Christ and God, and Live With God.
 * All three apps now import them from here so they can never drift apart.
 */

/** Strict non-commercial operation lock. */
export const NON_COMMERCIAL_USD = 0 as const;

/** Canonical scripture non-conflation: physical weight on canon is always zero. */
export const W_PHYS = 0.0 as const;

/** Runtime mathematical bounds shared by every module. */
export const INTERNAL_CLOSURE_TOL = 1.0e-6;
export const LOOP_INVARIANT_MIN = 0.999;
export const DELTA_T = 0;
export const DELTA_T_MIN = 1.0e-3;

/** The three modules of the Trinity. */
export type TrinityModuleId = 'veritas' | 'scriptures' | 'wellness';

export const TRINITY_MODULES: ReadonlyArray<{ id: TrinityModuleId; name: string; role: string }> = [
  { id: 'veritas', name: 'Veritas 7', role: 'Analytical math core (Layer A)' },
  { id: 'scriptures', name: 'The Scriptures According to Christ and God', role: 'Text reader & word base (Layer B)' },
  { id: 'wellness', name: 'Live With God', role: 'Wellness & stewardship (Layer C)' },
];

/** Returns true when every shared governance lock holds. */
export function verifyCoreGovernance(): boolean {
  return (
    NON_COMMERCIAL_USD === 0 &&
    W_PHYS === 0 &&
    INTERNAL_CLOSURE_TOL <= 1.0e-6 &&
    LOOP_INVARIANT_MIN >= 0.999 &&
    DELTA_T >= 0 &&
    DELTA_T_MIN > 0
  );
}
