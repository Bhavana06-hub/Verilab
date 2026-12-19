// CTL Fixed-Point Model Checking & LTL Product-Automaton Verification Data & Engines

export const KRIPKE_SYSTEMS = [
  {
    id: 'mutex',
    name: 'Mutual Exclusion Protocol (2-Process)',
    description: 'Two processes competing for a critical section with atomic propositions: req, wait, cs1, cs2, safe.',
    states: [
      { id: 's0', label: 's0: Idle', ap: ['idle', 'safe'], isInitial: true, x: 100, y: 185 },
      { id: 's1', label: 's1: Req₁', ap: ['req', 'wait', 'safe'], isInitial: false, x: 290, y: 80 },
      { id: 's2', label: 's2: CS₁', ap: ['cs1', 'safe'], isInitial: false, x: 490, y: 80 },
      { id: 's3', label: 's3: Req₂', ap: ['req', 'wait', 'safe'], isInitial: false, x: 290, y: 290 },
      { id: 's4', label: 's4: CS₂', ap: ['cs2', 'safe'], isInitial: false, x: 490, y: 290 },
    ],
    edges: [
      { from: 's0', to: 's1' },
      { from: 's0', to: 's3' },
      { from: 's1', to: 's2' },
      { from: 's2', to: 's0' },
      { from: 's3', to: 's4' },
      { from: 's4', to: 's0' },
      { from: 's1', to: 's1' },
    ],
    sampleFormulas: [
      { formula: 'AG safe', desc: 'Invariant: system is always safe' },
      { formula: 'EF cs1', desc: 'Reachability: Process 1 can enter CS₁' },
      { formula: 'EG safe', desc: 'Exists an infinite path staying safe' },
      { formula: 'AF cs1', desc: 'Inevitability: fails because s0 can choose s3 forever' },
      { formula: 'EX cs1', desc: 'Next: s1 can directly step to CS₁' },
      { formula: 'AX safe', desc: 'All next states satisfy safe' },
    ],
  },
  {
    id: 'traffic',
    name: 'Smart Traffic Light Controller',
    description: 'Cyclic controller with states red, green, yellow, and fault recovery.',
    states: [
      { id: 's0', label: 's0: Red', ap: ['red', 'stop'], isInitial: true, x: 110, y: 175 },
      { id: 's1', label: 's1: Green', ap: ['green', 'go'], isInitial: false, x: 320, y: 95 },
      { id: 's2', label: 's2: Yellow', ap: ['yellow', 'warn'], isInitial: false, x: 520, y: 175 },
      { id: 's3', label: 's3: Fault', ap: ['fault', 'stop'], isInitial: false, x: 320, y: 280 },
    ],
    edges: [
      { from: 's0', to: 's1' },
      { from: 's1', to: 's2' },
      { from: 's2', to: 's0' },
      { from: 's1', to: 's3' },
      { from: 's3', to: 's0' },
    ],
    sampleFormulas: [
      { formula: 'EF green', desc: 'Green light is reachable from Red' },
      { formula: 'AG green', desc: 'False: traffic light does not stay Green forever' },
      { formula: 'AF stop', desc: 'Every path eventually reaches Red or Fault (stop)' },
      { formula: 'EG stop', desc: 'False: Red always transitions to Green' },
      { formula: 'EX go', desc: 'From Red, next state can be Green (go)' },
      { formula: 'AX go', desc: 'From Red, all next states are Green (go)' },
    ],
  },
];

// Real CTL fixed-point evaluator for unary CTL operators (EX, AX, EF, AF, EG, AG) over atomic propositions
export function runCTLModelCheck(system, rawFormula) {
  const formula = rawFormula.trim();
  const match = formula.match(/^(EX|AX|EF|AF|EG|AG)\s+([a-zA-Z0-9_]+)$/i);
  if (!match) {
    return {
      valid: false,
      error: 'Enter a formula like "EF cs1", "AG safe", "AF stop", "EG safe", "EX go", or "AX safe".',
    };
  }

  const op = match[1].toUpperCase();
  const prop = match[2];
  const allIds = system.states.map((s) => s.id);
  const labelMap = new Map(system.states.map((s) => [s.id, s.ap]));
  const adj = new Map(allIds.map((id) => [id, []]));
  system.edges.forEach((e) => {
    if (adj.has(e.from)) adj.get(e.from).push(e.to);
  });

  const preExists = (targetSet) => {
    const res = new Set();
    allIds.forEach((s) => {
      if ((adj.get(s) || []).some((t) => targetSet.has(t))) res.add(s);
    });
    return res;
  };

  const preAll = (targetSet) => {
    const res = new Set();
    allIds.forEach((s) => {
      const nexts = adj.get(s) || [];
      if (nexts.length > 0 && nexts.every((t) => targetSet.has(t))) res.add(s);
    });
    return res;
  };

  const union = (a, b) => new Set([...a, ...b]);
  const intersect = (a, b) => new Set([...a].filter((x) => b.has(x)));
  const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

  const satP = new Set(allIds.filter((id) => (labelMap.get(id) || []).includes(prop)));
  const steps = [];

  steps.push({
    stepIndex: 0,
    iteration: 'Base',
    operator: op,
    satSet: Array.from(satP),
    addedSet: Array.from(satP),
    title: `Compute Sat(${prop})`,
    explanation: `Base atomic labeling: Sat(${prop}) = {${Array.from(satP).join(', ') || '∅'}}.`,
    formulaEq: `Sat(${prop}) = {${Array.from(satP).join(', ') || '∅'}}`,
    log: `Atomic proposition "${prop}" holds in {${Array.from(satP).join(', ') || '∅'}}.`,
  });

  let finalSet = new Set();

  if (op === 'EX') {
    finalSet = preExists(satP);
    steps.push({
      stepIndex: 1,
      iteration: '1-Step',
      operator: op,
      satSet: Array.from(finalSet),
      addedSet: Array.from(finalSet),
      title: `Compute Pre∃(Sat(${prop}))`,
      explanation: `Select every state that has at least one outgoing transition into {${Array.from(satP).join(', ') || '∅'}}.`,
      formulaEq: `Sat(EX ${prop}) = Pre∃(Sat(${prop})) = {${Array.from(finalSet).join(', ') || '∅'}}`,
      log: `EX ${prop} holds in {${Array.from(finalSet).join(', ') || '∅'}}.`,
    });
  } else if (op === 'AX') {
    finalSet = preAll(satP);
    steps.push({
      stepIndex: 1,
      iteration: '1-Step',
      operator: op,
      satSet: Array.from(finalSet),
      addedSet: Array.from(finalSet),
      title: `Compute Pre∀(Sat(${prop}))`,
      explanation: `Select every state whose ALL outgoing transitions land in {${Array.from(satP).join(', ') || '∅'}}.`,
      formulaEq: `Sat(AX ${prop}) = Pre∀(Sat(${prop})) = {${Array.from(finalSet).join(', ') || '∅'}}`,
      log: `AX ${prop} holds in {${Array.from(finalSet).join(', ') || '∅'}}.`,
    });
  } else if (op === 'EF') {
    let Z = new Set(satP);
    for (let k = 1; k <= 8; k++) {
      const next = union(Z, preExists(Z));
      const added = [...next].filter((x) => !Z.has(x));
      steps.push({
        stepIndex: steps.length,
        iteration: `μZ_${k}`,
        operator: op,
        satSet: Array.from(next),
        addedSet: added,
        title: sameSet(Z, next) ? `Fixed Point Reached (Z_${k} = Z_${k - 1})` : `Least Fixed-Point Iteration Z_${k}`,
        explanation: sameSet(Z, next)
          ? `No new predecessors found. Converged to Sat(EF ${prop}) = {${Array.from(next).join(', ') || '∅'}}.`
          : `Added predecessors {${added.join(', ')}} that can reach Z_${k - 1} in one step.`,
        formulaEq: `Z_${k} = Sat(${prop}) ∪ Pre∃(Z_${k - 1}) = {${Array.from(next).join(', ') || '∅'}}`,
        log: `μZ_${k}: {${Array.from(next).join(', ') || '∅'}}`,
      });
      if (sameSet(Z, next)) break;
      Z = next;
    }
    finalSet = Z;
  } else if (op === 'AF') {
    let Z = new Set(satP);
    for (let k = 1; k <= 8; k++) {
      const next = union(Z, preAll(Z));
      const added = [...next].filter((x) => !Z.has(x));
      steps.push({
        stepIndex: steps.length,
        iteration: `μZ_${k}`,
        operator: op,
        satSet: Array.from(next),
        addedSet: added,
        title: sameSet(Z, next) ? `Fixed Point Reached (Z_${k} = Z_${k - 1})` : `Least Fixed-Point Iteration Z_${k}`,
        explanation: sameSet(Z, next)
          ? `No more states force all paths into Z. Converged to Sat(AF ${prop}) = {${Array.from(next).join(', ') || '∅'}}.`
          : `Added states {${added.join(', ')}} whose every successor is already in Z_${k - 1}.`,
        formulaEq: `Z_${k} = Sat(${prop}) ∪ Pre∀(Z_${k - 1}) = {${Array.from(next).join(', ') || '∅'}}`,
        log: `μZ_${k}: {${Array.from(next).join(', ') || '∅'}}`,
      });
      if (sameSet(Z, next)) break;
      Z = next;
    }
    finalSet = Z;
  } else if (op === 'EG') {
    let Z = new Set(satP);
    for (let k = 1; k <= 8; k++) {
      const next = intersect(Z, preExists(Z));
      const removed = [...Z].filter((x) => !next.has(x));
      steps.push({
        stepIndex: steps.length,
        iteration: `νZ_${k}`,
        operator: op,
        satSet: Array.from(next),
        addedSet: [],
        removedSet: removed,
        title: sameSet(Z, next) ? `Greatest Fixed Point Reached (Z_${k} = Z_${k - 1})` : `Greatest Fixed-Point Iteration Z_${k}`,
        explanation: sameSet(Z, next)
          ? `Every remaining state has a successor inside Z. Converged to Sat(EG ${prop}) = {${Array.from(next).join(', ') || '∅'}}.`
          : `Removed {${removed.join(', ')}} because they lack any successor remaining inside Z_${k - 1}.`,
        formulaEq: `Z_${k} = Sat(${prop}) ∩ Pre∃(Z_${k - 1}) = {${Array.from(next).join(', ') || '∅'}}`,
        log: `νZ_${k}: {${Array.from(next).join(', ') || '∅'}}`,
      });
      if (sameSet(Z, next)) break;
      Z = next;
    }
    finalSet = Z;
  } else if (op === 'AG') {
    let Z = new Set(satP);
    for (let k = 1; k <= 8; k++) {
      const next = intersect(Z, preAll(Z));
      const removed = [...Z].filter((x) => !next.has(x));
      steps.push({
        stepIndex: steps.length,
        iteration: `νZ_${k}`,
        operator: op,
        satSet: Array.from(next),
        addedSet: [],
        removedSet: removed,
        title: sameSet(Z, next) ? `Greatest Fixed Point Reached (Z_${k} = Z_${k - 1})` : `Greatest Fixed-Point Iteration Z_${k}`,
        explanation: sameSet(Z, next)
          ? `Converged to Sat(AG ${prop}) = {${Array.from(next).join(', ') || '∅'}}.`
          : `Removed {${removed.join(', ')}} because at least one outgoing transition leaves Z_${k - 1}.`,
        formulaEq: `Z_${k} = Sat(${prop}) ∩ Pre∀(Z_${k - 1}) = {${Array.from(next).join(', ') || '∅'}}`,
        log: `νZ_${k}: {${Array.from(next).join(', ') || '∅'}}`,
      });
      if (sameSet(Z, next)) break;
      Z = next;
    }
    finalSet = Z;
  }

  const initialStates = system.states.filter((s) => s.isInitial).map((s) => s.id);
  const holds = initialStates.every((id) => finalSet.has(id));

  return {
    valid: true,
    formula: `${op} ${prop}`,
    operator: op,
    prop,
    satSet: Array.from(finalSet),
    initialStates,
    holds,
    steps,
  };
}

// LTL Automata-Based Model Checking Predefined Scenarios
export const LTL_SCENARIOS = [
  {
    id: 'arbiter-liveness',
    name: 'Request → Eventually Grant (Violation)',
    formula: 'G (req → F grant)',
    negatedFormula: 'F (req ∧ G ¬grant)',
    operatorFocus: 'G, F',
    systemName: 'Faulty Bus Arbiter',
    holds: false,
    description: 'Checks whether every request is eventually granted. A starvation loop creates an accepting cycle in the product automaton.',
    buchiNodes: [
      { id: 'b0', label: 'b0: monitor', isInitial: true, isAccepting: false, x: 90, y: 120 },
      { id: 'b1', label: 'b1: ¬grant loop', isInitial: false, isAccepting: true, x: 300, y: 120 },
    ],
    buchiEdges: [
      { from: 'b0', to: 'b0', label: 'true' },
      { from: 'b0', to: 'b1', label: 'req ∧ ¬grant' },
      { from: 'b1', to: 'b1', label: '¬grant' },
    ],
    productNodes: [
      { id: 'p0', label: '(Idle, b0)', isInitial: true, isAccepting: false, inCycle: false, x: 85, y: 165 },
      { id: 'p1', label: '(Req, b0)', isInitial: false, isAccepting: false, inCycle: false, x: 255, y: 90 },
      { id: 'p2', label: '(Grant, b0)', isInitial: false, isAccepting: false, inCycle: false, x: 255, y: 245 },
      { id: 'p3', label: '(Req, b1) ★', isInitial: false, isAccepting: true, inCycle: true, x: 455, y: 90 },
      { id: 'p4', label: '(Wait, b1) ★', isInitial: false, isAccepting: true, inCycle: true, x: 615, y: 185 },
    ],
    productEdges: [
      { from: 'p0', to: 'p1', inStem: true, inCycle: false },
      { from: 'p1', to: 'p2', inStem: false, inCycle: false },
      { from: 'p2', to: 'p0', inStem: false, inCycle: false },
      { from: 'p1', to: 'p3', inStem: true, inCycle: false },
      { from: 'p3', to: 'p4', inStem: false, inCycle: true },
      { from: 'p4', to: 'p3', inStem: false, inCycle: true },
    ],
    lasso: {
      stem: ['(Idle, b0)', '(Req, b0)', '(Req, b1) ★'],
      cycle: ['(Req, b1) ★', '(Wait, b1) ★', '(Req, b1) ★'],
      text: 'Idle → Req → (Req → Wait)^ω',
    },
    steps: [
      {
        title: '1. Negate LTL Specification',
        explanation: 'To search for counterexamples, negate φ = G(req → F grant) into ¬φ = F(req ∧ G ¬grant): "a request occurs and is never granted."',
        highlight: 'negate',
        log: 'Derived ¬φ = F(req ∧ G ¬grant).',
      },
      {
        title: '2. Construct Büchi Automaton A_¬φ',
        explanation: 'Build monitor A_¬φ with accepting state b1 that loops forever when ¬grant persists after seeing req.',
        highlight: 'buchi',
        log: 'Built 2-state Büchi automaton A_¬φ with F = {b1}.',
      },
      {
        title: '3. Build Synchronous Product M × A_¬φ',
        explanation: 'Pair each arbiter state with A_¬φ states. Reachable pairs involving b1 become accepting states in the product graph.',
        highlight: 'product',
        log: 'Constructed 5 reachable product states in M × A_¬φ.',
      },
      {
        title: '4. Nested DFS Accepting-Cycle Check',
        explanation: 'Found reachable accepting cycle: (Req, b1) ★ → (Wait, b1) ★ → (Req, b1) ★. Since the language intersection is non-empty, the property FAILS.',
        highlight: 'cycle',
        log: 'COUNTEREXAMPLE FOUND: Idle → Req → (Req → Wait)^ω.',
      },
    ],
  },
  {
    id: 'mutex-safety',
    name: 'Mutual Exclusion Safety (Satisfied)',
    formula: 'G ¬(cs1 ∧ cs2)',
    negatedFormula: 'F (cs1 ∧ cs2)',
    operatorFocus: 'G',
    systemName: 'Safe 2-Process Mutex',
    holds: true,
    description: 'Verifies that processes 1 and 2 can never simultaneously enter the critical section.',
    buchiNodes: [
      { id: 'b0', label: 'b0: monitor', isInitial: true, isAccepting: false, x: 90, y: 120 },
      { id: 'b1', label: 'b1: both CS', isInitial: false, isAccepting: true, x: 300, y: 120 },
    ],
    buchiEdges: [
      { from: 'b0', to: 'b0', label: 'true' },
      { from: 'b0', to: 'b1', label: 'cs1 ∧ cs2' },
      { from: 'b1', to: 'b1', label: 'true' },
    ],
    productNodes: [
      { id: 'p0', label: '(Idle, b0)', isInitial: true, isAccepting: false, inCycle: false, x: 90, y: 165 },
      { id: 'p1', label: '(CS1, b0)', isInitial: false, isAccepting: false, inCycle: false, x: 295, y: 90 },
      { id: 'p2', label: '(CS2, b0)', isInitial: false, isAccepting: false, inCycle: false, x: 295, y: 245 },
      { id: 'p3', label: '(BothCS, b1) [Unreach]', isInitial: false, isAccepting: true, inCycle: false, x: 525, y: 165 },
    ],
    productEdges: [
      { from: 'p0', to: 'p1', inStem: false, inCycle: false },
      { from: 'p1', to: 'p0', inStem: false, inCycle: false },
      { from: 'p0', to: 'p2', inStem: false, inCycle: false },
      { from: 'p2', to: 'p0', inStem: false, inCycle: false },
    ],
    lasso: null,
    steps: [
      {
        title: '1. Negate LTL Specification',
        explanation: 'Negate safety formula φ = G ¬(cs1 ∧ cs2) to obtain ¬φ = F(cs1 ∧ cs2).',
        highlight: 'negate',
        log: 'Derived ¬φ = F(cs1 ∧ cs2).',
      },
      {
        title: '2. Construct Büchi Automaton A_¬φ',
        explanation: 'Monitor waits in b0 until both cs1 and cs2 are simultaneously TRUE, then moves to accepting trap state b1.',
        highlight: 'buchi',
        log: 'Built A_¬φ with accepting condition F = {b1}.',
      },
      {
        title: '3. Build Synchronous Product M × A_¬φ',
        explanation: 'No state in the mutex system satisfies cs1 ∧ cs2, so (BothCS, b1) has zero incoming transitions.',
        highlight: 'product',
        log: 'Built product automaton; accepting state unreachable.',
      },
      {
        title: '4. Emptiness Check Passes (HOLDS)',
        explanation: 'No accepting cycle is reachable from (Idle, b0). Therefore L(M) ∩ L(A_¬φ) = ∅ and M ⊨ G ¬(cs1 ∧ cs2)!',
        highlight: 'pass',
        log: 'VERIFIED: Property holds across all infinite executions.',
      },
    ],
  },
  {
    id: 'until-protocol',
    name: 'Release Until Acknowledge (Satisfied)',
    formula: '(!release U ack)',
    negatedFormula: '¬(!release U ack)',
    operatorFocus: 'U, X',
    systemName: 'Handshake Controller',
    holds: true,
    description: 'Verifies that the bus is not released before an acknowledgment signal arrives.',
    buchiNodes: [
      { id: 'b0', label: 'b0: wait ack', isInitial: true, isAccepting: true, x: 90, y: 120 },
      { id: 'b1', label: 'b1: bad rel', isInitial: false, isAccepting: true, x: 300, y: 120 },
    ],
    buchiEdges: [
      { from: 'b0', to: 'b0', label: '¬ack' },
      { from: 'b0', to: 'b1', label: 'release ∧ ¬ack' },
      { from: 'b1', to: 'b1', label: 'true' },
    ],
    productNodes: [
      { id: 'p0', label: '(Send, b0)', isInitial: true, isAccepting: false, inCycle: false, x: 90, y: 165 },
      { id: 'p1', label: '(Ack, ok)', isInitial: false, isAccepting: false, inCycle: false, x: 300, y: 165 },
      { id: 'p2', label: '(Rel, ok)', isInitial: false, isAccepting: false, inCycle: false, x: 510, y: 165 },
    ],
    productEdges: [
      { from: 'p0', to: 'p1', inStem: false, inCycle: false },
      { from: 'p1', to: 'p2', inStem: false, inCycle: false },
      { from: 'p2', to: 'p0', inStem: false, inCycle: false },
    ],
    lasso: null,
    steps: [
      {
        title: '1. Negate LTL Until Formula',
        explanation: 'Negating (!release U ack) detects executions where release asserts before ack, or ack never arrives.',
        highlight: 'negate',
        log: 'Negated until obligation (!release U ack).',
      },
      {
        title: '2. Build Büchi Monitor A_¬φ',
        explanation: 'Accepts either an infinite ¬ack run or any early release before ack.',
        highlight: 'buchi',
        log: 'Constructed A_¬φ for Until operator.',
      },
      {
        title: '3. Product Exploration',
        explanation: 'Handshake strictly enforces Send → Ack → Release in every transition path.',
        highlight: 'product',
        log: 'Explored 3 product states; zero violating edges.',
      },
      {
        title: '4. Verified (No Counterexample)',
        explanation: 'L(M) ∩ L(A_¬φ) = ∅. System satisfies (!release U ack).',
        highlight: 'pass',
        log: 'VERIFIED: Handshake protocol satisfies property.',
      },
    ],
  },
];
