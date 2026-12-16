/**
 * Text that newer TypeScript modules already wrote in the player's language.
 * The legacy tr() looks here first, so such text is shown as it is and never reported as "missing English".
 */
export const TRD = new Set<string>();
/** Mark a string as already translated and return it. */
export const done = <T extends string>(s: T): T => { if (typeof s === 'string' && TRD.size < 5000) TRD.add(s); return s; };
