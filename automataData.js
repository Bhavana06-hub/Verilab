// Predefined DFA, NFA, Büchi, and Generalized Büchi Automata (GNBA) models & simulation engines

export const AUTOMATA_PRESETS = {
  dfa: [
    {
      id: 'ends-01',
      name: 'Binary Strings Ending in 01',
      alphabet: ['0', '1'],
      defaultInput: '11001',
      description: 'Accepts every binary string whose last two symbols are "01".',
      states: [
        { id: 'q0', label: 'q0', x: 100, y: 180, isInitial: true, isAccepting: false, fairness: [] },
        { id: 'q1', label: 'q1', x: 310, y: 180, isInitial: false, isAccepting: false, fairness: [] },
        { id: 'q2', label: 'q2', x: 520, y: 180, isInitial: false, isAccepting: true, fairness: [] },
      ],
      transitions: [
        { id: 't1', from: 'q0', to: 'q0', symbol: '1' },
        { id: 't2', from: 'q0', to: 'q1', symbol: '0' },
        { id: 't3', from: 'q1', to: 'q1', symbol: '0' },
        { id: 't4', from: 'q1', to: 'q2', symbol: '1' },
        { id: 't5', from: 'q2', to: 'q1', symbol: '0' },
        { id: 't6', from: 'q2', to: 'q0', symbol: '1' },
      ],
    },
    {
      id: 'even-ones',
      name: 'Even Number of 1s',
      alphabet: ['0', '1'],
      defaultInput: '101101',
      description: 'Parity checker accepting strings with an even count of "1" symbols.',
      states: [
        { id: 'q0', label: 'q_even', x: 160, y: 180, isInitial: true, isAccepting: true, fairness: [] },
        { id: 'q1', label: 'q_odd', x: 440, y: 180, isInitial: false, isAccepting: false, fairness: [] },
      ],
      transitions: [
        { id: 'e1', from: 'q0', to: 'q0', symbol: '0' },
        { id: 'e2', from: 'q0', to: 'q1', symbol: '1' },
        { id: 'e3', from: 'q1', to: 'q1', symbol: '0' },
        { id: 'e4', from: 'q1', to: 'q0', symbol: '1' },
      ],
    },
  ],
  nfa: [
    {
      id: 'contains-101',
      name: 'NFA: Contains Substring 101',
      alphabet: ['0', '1'],
      defaultInput: '011010',
      description: 'Non-deterministic automaton that guesses when substring "101" starts.',
      states: [
        { id: 'q0', label: 'q0', x: 80, y: 180, isInitial: true, isAccepting: false, fairness: [] },
        { id: 'q1', label: 'q1', x: 250, y: 180, isInitial: false, isAccepting: false, fairness: [] },
        { id: 'q2', label: 'q2', x: 420, y: 180, isInitial: false, isAccepting: false, fairness: [] },
        { id: 'q3', label: 'q3', x: 590, y: 180, isInitial: false, isAccepting: true, fairness: [] },
      ],
      transitions: [
        { id: 'n1', from: 'q0', to: 'q0', symbol: '0' },
        { id: 'n2', from: 'q0', to: 'q0', symbol: '1' },
        { id: 'n3', from: 'q0', to: 'q1', symbol: '1' },
        { id: 'n4', from: 'q1', to: 'q2', symbol: '0' },
        { id: 'n5', from: 'q2', to: 'q3', symbol: '1' },
        { id: 'n6', from: 'q3', to: 'q3', symbol: '0' },
        { id: 'n7', from: 'q3', to: 'q3', symbol: '1' },
      ],
    },
  ],
  buchi: [
    {
      id: 'buchi-gf-a',
      name: 'Büchi: Infinitely Often "1" (GF 1)',
      alphabet: ['0', '1'],
      defaultInput: '0010101',
      description: 'ω-automaton accepting infinite words that visit accepting state q_acc infinitely often.',
      acceptanceNote: 'Accepting set F = {q_acc}. Highlighted periodic suffix shows if F is revisited.',
      states: [
        { id: 'q0', label: 'q0', x: 160, y: 180, isInitial: true, isAccepting: false, fairness: [] },
        { id: 'q1', label: 'q_acc', x: 450, y: 180, isInitial: false, isAccepting: true, fairness: ['F1'] },
      ],
      transitions: [
        { id: 'b1', from: 'q0', to: 'q0', symbol: '0' },
        { id: 'b2', from: 'q0', to: 'q1', symbol: '1' },
        { id: 'b3', from: 'q1', to: 'q1', symbol: '1' },
        { id: 'b4', from: 'q1', to: 'q0', symbol: '0' },
      ],
    },
  ],
  gnba: [
    {
      id: 'gnba-fair',
      name: 'GNBA: Fair Request & Grant (GF r ∧ GF g)',
      alphabet: ['r', 'g', 'i'],
      defaultInput: 'irgirg',
      description: 'Generalized Büchi automaton with two acceptance sets: F₁ (Request) and F₂ (Grant).',
      acceptanceNote: 'Requires visiting F₁ = {q_req} AND F₂ = {q_gnt} infinitely often.',
      states: [
        { id: 'q0', label: 'q_idle', x: 100, y: 180, isInitial: true, isAccepting: false, fairness: [] },
        { id: 'q1', label: 'q_req', x: 330, y: 95, isInitial: false, isAccepting: true, fairness: ['F1'] },
        { id: 'q2', label: 'q_gnt', x: 330, y: 270, isInitial: false, isAccepting: true, fairness: ['F2'] },
      ],
      transitions: [
        { id: 'g1', from: 'q0', to: 'q0', symbol: 'i' },
        { id: 'g2', from: 'q0', to: 'q1', symbol: 'r' },
        { id: 'g3', from: 'q1', to: 'q2', symbol: 'g' },
        { id: 'g4', from: 'q1', to: 'q1', symbol: 'r' },
        { id: 'g5', from: 'q2', to: 'q0', symbol: 'i' },
        { id: 'g6', from: 'q2', to: 'q1', symbol: 'r' },
        { id: 'g7', from: 'q2', to: 'q2', symbol: 'g' },
      ],
    },
  ],
};

// Simulate DFA / NFA / Büchi / GNBA step-by-step on an input string
export function simulateAutomaton(type, states, transitions, inputStr) {
  const initialStates = states.filter((s) => s.isInitial).map((s) => s.id);
  const chars = inputStr.split('');
  const visitedAccepting = new Set();
  const visitedFairness = new Set();

  if (initialStates.length === 0) {
    return {
      valid: false,
      error: 'Please mark at least one initial state before running.',
      steps: [],
      accepted: false,
    };
  }

  let current = new Set(initialStates);
  const stateMap = new Map(states.map((s) => [s.id, s]));

  // Record initial accepting / fairness visits
  current.forEach((id) => {
    const st = stateMap.get(id);
    if (st?.isAccepting) visitedAccepting.add(id);
    (st?.fairness || []).forEach((f) => visitedFairness.add(f));
  });

  const steps = [
    {
      stepIndex: 0,
      charIndex: -1,
      symbol: null,
      activeStates: Array.from(current),
      activeEdges: [],
      visitedFairness: Array.from(visitedFairness),
      title: 'Initial State',
      explanation: `Execution begins at initial state(s): {${Array.from(current).map((id) => stateMap.get(id)?.label || id).join(', ')}}. Input length: ${chars.length}.`,
      log: `INIT → {${Array.from(current).map((id) => stateMap.get(id)?.label || id).join(', ')}}`,
    },
  ];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const nextStates = new Set();
    const usedEdges = [];

    for (const sId of current) {
      const matching = transitions.filter((t) => t.from === sId && t.symbol === ch);
      for (const tr of matching) {
        nextStates.add(tr.to);
        usedEdges.push(tr.id);
      }
    }

    if (nextStates.size === 0) {
      steps.push({
        stepIndex: steps.length,
        charIndex: i,
        symbol: ch,
        activeStates: [],
        activeEdges: [],
        visitedFairness: Array.from(visitedFairness),
        title: `Dead / Trap on "${ch}"`,
        explanation: `No outgoing transition labeled "${ch}" from {${Array.from(current).map((id) => stateMap.get(id)?.label || id).join(', ')}}. Run halts and rejects.`,
        log: `Step ${i + 1}: δ(..., '${ch}') = ∅ (Stuck)`,
      });
      current = nextStates;
      break;
    }

    nextStates.forEach((id) => {
      const st = stateMap.get(id);
      if (st?.isAccepting) visitedAccepting.add(id);
      (st?.fairness || []).forEach((f) => visitedFairness.add(f));
    });

    const fromLabels = Array.from(current).map((id) => stateMap.get(id)?.label || id).join(', ');
    const toLabels = Array.from(nextStates).map((id) => stateMap.get(id)?.label || id).join(', ');

    steps.push({
      stepIndex: steps.length,
      charIndex: i,
      symbol: ch,
      activeStates: Array.from(nextStates),
      activeEdges: usedEdges,
      visitedFairness: Array.from(visitedFairness),
      title: `Read "${ch}" → {${toLabels}}`,
      explanation: `Transition on symbol "${ch}" moved automaton from {${fromLabels}} to {${toLabels}}${
        type === 'nfa' && nextStates.size > 1 ? ' (non-deterministic branching tracked as subset).' : '.'
      }`,
      log: `Step ${i + 1}: δ({${fromLabels}}, '${ch}') → {${toLabels}}`,
    });

    current = nextStates;
  }

  let accepted = false;
  let verdictDetail = '';

  if (type === 'dfa' || type === 'nfa') {
    accepted = Array.from(current).some((id) => stateMap.get(id)?.isAccepting);
    verdictDetail = accepted
      ? `Ended in accepting state {${Array.from(current).filter((id) => stateMap.get(id)?.isAccepting).map((id) => stateMap.get(id)?.label).join(', ')}}.`
      : current.size === 0
      ? 'Run reached an empty state set (no valid transition).'
      : `Ended in non-accepting state {${Array.from(current).map((id) => stateMap.get(id)?.label).join(', ')}}.`;
  } else if (type === 'buchi') {
    const accHit = visitedAccepting.size > 0;
    const endsWithCycle = current.size > 0 && Array.from(current).some((id) => stateMap.get(id)?.isAccepting);
    accepted = accHit && (endsWithCycle || visitedAccepting.size > 0) && current.size > 0;
    verdictDetail = accepted
      ? `Finite prefix preview visited accepting set F = {${Array.from(visitedAccepting).map((id) => stateMap.get(id)?.label).join(', ')}}. Assuming periodic repetition of the accepting loop, ω-word satisfies Büchi condition GF(F).`
      : 'No accepting state in F was visited during this run prefix, so the ω-word cannot satisfy GF(F).';
  } else if (type === 'gnba') {
    const requiredSets = new Set();
    states.forEach((s) => (s.fairness || []).forEach((f) => requiredSets.add(f)));
    const allHit = Array.from(requiredSets).every((f) => visitedFairness.has(f));
    accepted = allHit && current.size > 0;
    verdictDetail = accepted
      ? `Prefix visited every fairness set (${Array.from(requiredSets).join(', ')}). Under periodic repetition, satisfies GNBA condition ∧ᵢ GF(Fᵢ).`
      : `Missing fairness set(s): ${Array.from(requiredSets).filter((f) => !visitedFairness.has(f)).join(', ') || 'none'}.`;
  }

  return {
    valid: true,
    steps,
    accepted,
    verdictDetail,
  };
}
