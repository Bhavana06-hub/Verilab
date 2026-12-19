// Hardware Verification Predefined Circuits, Traces, Truth Tables & Logic Locking Data

export const BMC_DATA = {
  title: '2-Bit Safety Counter (Bounded Model Checking)',
  property: 'AG (count ≠ 11₂)',
  bugCycle: 3,
  description: 'Unrolls a 2-bit synchronous counter for k clock cycles and asks a SAT solver whether the forbidden overflow state (count = 3 / 11₂) is reachable.',
  timeframes: [
    { cycle: 0, state: '00₂ (0)', input: 'en=1', output: '0', safe: true, note: 'Reset state S₀. Initial constraint holds.' },
    { cycle: 1, state: '01₂ (1)', input: 'en=1', output: '0', safe: true, note: 'Transition T(S₀, S₁): count increments 0 → 1.' },
    { cycle: 2, state: '10₂ (2)', input: 'en=1', output: '0', safe: true, note: 'Transition T(S₁, S₂): count increments 1 → 2.' },
    { cycle: 3, state: '11₂ (3)', input: 'en=1', output: '1 (BUG!)', safe: false, note: 'SAT! Forbidden state reached at depth k=3. Counterexample trace extracted.' },
    { cycle: 4, state: '00₂ (0)', input: 'en=1', output: '0', safe: true, note: 'Wrap-around after fault state (beyond first violation).' },
  ],
};

export const SYMBOLIC_DATA = {
  title: '3-State FSM Symbolic Reachability',
  description: 'Computes the set of reachable states using Boolean characteristic functions (BDD image computation) instead of explicit state-by-state enumeration.',
  iterations: [
    {
      step: 0,
      label: 'Init: R₀',
      formula: '¬x₁ ∧ ¬x₀',
      states: ['00 (IDLE)'],
      bddNodes: 3,
      note: 'Initial state encoded as single cube ¬x₁ ∧ ¬x₀.',
    },
    {
      step: 1,
      label: 'Image 1: R₁ = R₀ ∪ Img(R₀)',
      formula: '¬x₁',
      states: ['00 (IDLE)', '01 (BUSY)'],
      bddNodes: 2,
      note: 'BDD shrinks from 3 to 2 nodes while representing twice as many states!',
    },
    {
      step: 2,
      label: 'Image 2: R₂ = R₁ ∪ Img(R₁)',
      formula: '¬(x₁ ∧ x₀)',
      states: ['00 (IDLE)', '01 (BUSY)', '10 (DONE)'],
      bddNodes: 4,
      note: 'State 11 (ERROR) is NOT in R₂.',
    },
    {
      step: 3,
      label: 'Fixed Point: R₃ = R₂',
      formula: '¬(x₁ ∧ x₀)',
      states: ['00 (IDLE)', '01 (BUSY)', '10 (DONE)'],
      bddNodes: 4,
      note: 'Reachability converged. Intersection with bad set (x₁ ∧ x₀) is EMPTY ⇒ SAFE.',
    },
  ],
};

export function evaluateEquivalence(injectBug) {
  const rows = [];
  for (let i = 0; i < 8; i++) {
    const a = (i >> 2) & 1;
    const b = (i >> 1) & 1;
    const c = i & 1;
    // Golden: (a AND b) OR c
    const golden = (a & b) | c;
    // Revised (De Morgan optimized): NOT( NOT(a AND b) AND NOT c )
    // If bug injected, flip one gate: (a AND b) OR (c AND NOT a)
    const revised = injectBug ? (a & b) | (c & (a ^ 1)) : (~((~(a & b) & 1) & (~c & 1)) & 1);
    const miter = golden ^ revised;
    rows.push({ a, b, c, golden, revised, miter });
  }
  const counterexample = rows.find((r) => r.miter === 1) || null;
  return { rows, equivalent: !counterexample, counterexample };
}

export const LOGIC_LOCKING_DATA = {
  title: 'XOR/XNOR Key-Gate Logic Locking',
  correctKey: '10',
  description: 'Inserts two key-controlled gates (K₀ = XOR, K₁ = XNOR) into combinational logic. Only the secret key (K₀K₁ = 10) recovers exact golden functionality.',
  keyOptions: [
    { key: '10', label: 'K = 10 (Authentic Key)' },
    { key: '00', label: 'K = 00 (Wrong Key)' },
    { key: '01', label: 'K = 01 (Wrong Key)' },
    { key: '11', label: 'K = 11 (Wrong Key)' },
  ],
  satEliminationTrace: [
    { iter: 1, dip: 'a=1, b=0, c=0', goldOut: 1, remainingKeys: 2, pruned: ['00', '01'] },
    { iter: 2, dip: 'a=0, b=1, c=1', goldOut: 1, remainingKeys: 1, pruned: ['11'] },
  ],
};

export function evaluateLogicLock(keyBits) {
  const k0 = Number(keyBits[0] || 0);
  const k1 = Number(keyBits[1] || 0);
  const rows = [];
  let mismatchCount = 0;

  for (let i = 0; i < 8; i++) {
    const a = (i >> 2) & 1;
    const b = (i >> 1) & 1;
    const c = i & 1;
    // Golden function: F = (a AND b) OR c
    const golden = (a & b) | c;
    // Locked function with authentic key k0=1 (XNOR buffer), k1=0 (XOR buffer)
    const g1 = (a & b) ^ (k0 ^ 1);
    const locked = (g1 | c) ^ k1;
    const match = golden === locked;
    if (!match) mismatchCount++;
    rows.push({ a, b, c, golden, locked, match });
  }

  return {
    rows,
    mismatchCount,
    totalRows: rows.length,
    isCorrectKey: mismatchCount === 0,
    corruptRate: Math.round((mismatchCount / rows.length) * 100),
  };
}
