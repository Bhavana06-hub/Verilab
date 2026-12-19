export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', group: 'overview' },
  { id: 'logic', label: 'Propositional Logic', icon: 'Binary', group: 'logic' },
  { id: 'sat', label: 'SAT Solver', icon: 'Cpu', group: 'logic' },
  { id: 'bdd', label: 'BDD / ROBDD', icon: 'GitBranch', group: 'diagrams' },
  { id: 'automata', label: 'Automata Theory', icon: 'Workflow', group: 'automata' },
  { id: 'ctl', label: 'CTL Model Checking', icon: 'Network', group: 'temporal' },
  { id: 'ltl', label: 'LTL Model Checking', icon: 'RefreshCw', group: 'temporal' },
  { id: 'hardware', label: 'Hardware Verification', icon: 'CircuitBoard', group: 'hardware' },
  { id: 'resources', label: 'Learning Resources', icon: 'BookOpen', group: 'meta' },
  { id: 'about', label: 'About Project', icon: 'Info', group: 'meta' },
];

export const DASHBOARD_MODULES = [
  {
    id: 'sat',
    altId: 'logic',
    title: 'Propositional Logic & SAT Solving',
    description:
      'Parse formulas, transform them to CNF/DNF/Tseitin clauses, and step through DPLL & CDCL search trees with unit propagation and backtracking.',
    count: '5 Algorithms',
    icon: 'Cpu',
    accent: 'text-cyan-400',
    badgeBg: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-300',
    tags: ['CNF / DNF', 'Tseitin', 'DPLL', 'CDCL'],
  },
  {
    id: 'bdd',
    title: 'Boolean Decision Diagrams',
    description:
      'Build Shannon-expanded BDDs for any Boolean expression, change variable ordering, and visualize ROBDD reduction rules with active path tracing.',
    count: '4 Reduction Stages',
    icon: 'GitBranch',
    accent: 'text-blue-400',
    badgeBg: 'bg-blue-500/10 border-blue-500/25 text-blue-300',
    tags: ['Shannon', 'ROBDD', 'Node Merging'],
  },
  {
    id: 'automata',
    title: 'Automata Theory',
    description:
      'Design and simulate DFA, NFA, Büchi, and Generalized Büchi automata with editable states, transitions, and step-by-step string evaluation.',
    count: '4 Automaton Models',
    icon: 'Workflow',
    accent: 'text-indigo-400',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300',
    tags: ['DFA / NFA', 'Büchi', 'GNBA'],
  },
  {
    id: 'ctl',
    altId: 'ltl',
    title: 'Temporal Logic & Model Checking',
    description:
      'Verify branching-time CTL properties via fixed-point labeling and linear-time LTL specs via product-automaton accepting-cycle detection.',
    count: '6 CTL & 4 LTL Ops',
    icon: 'Network',
    accent: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 border-sky-500/25 text-sky-300',
    tags: ['CTL Fixed-Point', 'LTL', 'Counterexamples'],
  },
  {
    id: 'hardware',
    title: 'Hardware Verification',
    description:
      'Explore Bounded Model Checking, Symbolic Verification, miter-based Equivalence Checking, and Logic Locking on interactive digital circuits.',
    count: '4 Circuit Demos',
    icon: 'CircuitBoard',
    accent: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300',
    tags: ['BMC', 'Equivalence', 'Logic Locking'],
  },
];

export const QUICK_STARTS = [
  {
    label: 'Run CDCL Conflict & Backjump',
    moduleId: 'sat',
    preset: { algo: 'cdcl', formula: '(a ∨ b) ∧ (¬a ∨ b) ∧ (¬a ∨ c) ∧ (¬b ∨ ¬c) ∧ (¬b ∨ d)' },
    description: 'Watch unit propagation trigger conflicts, clause learning & backjumping',
  },
  {
    label: 'Reduce Majority BDD to ROBDD',
    moduleId: 'bdd',
    preset: { formula: '(a ∧ b) ∨ (b ∧ c) ∨ (a ∧ c)' },
    description: 'Compare 15-node decision tree against 6-node canonical ROBDD',
  },
  {
    label: 'Simulate Binary Strings Ending in 01',
    moduleId: 'automata',
    preset: { type: 'dfa', input: '11001' },
    description: 'Step through DFA state transitions on an accepted input',
  },
  {
    label: 'Check AG(req → AF grant) in LTL',
    moduleId: 'ltl',
    preset: { exampleId: 'arbiter-liveness' },
    description: 'Inspect accepting-cycle lasso counterexample in product system',
  },
];

export const LEARNING_TOPICS = [
  {
    id: 'fundamentals',
    title: 'Formal Methods Fundamentals',
    moduleId: 'dashboard',
    icon: 'ShieldCheck',
    summary:
      'Formal methods use rigorous mathematical models and logic to specify, analyze, and prove the correctness of hardware and software systems before deployment.',
    terms: ['Specification', 'Model', 'Safety Property', 'Liveness Property', 'Soundness', 'Completeness'],
    exampleTitle: 'Safety vs. Liveness',
    example:
      'Safety ("nothing bad ever happens"): G ¬(mutex1 ∧ mutex2). Liveness ("something good eventually happens"): G (request → F grant).',
    keyPoints: [
      'Exhaustively verifies all reachable states rather than sampling test cases.',
      'Produces concrete counterexample traces whenever a property fails.',
      'Widely used in microprocessor verification, avionics, cryptography, and distributed protocols.',
    ],
    diagram: 'pipeline',
  },
  {
    id: 'prop-logic',
    title: 'Propositional Logic & Normal Forms',
    moduleId: 'logic',
    icon: 'Binary',
    summary:
      'Propositional logic combines Boolean variables using connectives (¬, ∧, ∨, →, ↔). Normal forms like CNF, DNF, and Tseitin transform formulas into solver-ready structures.',
    terms: ['Literal', 'Clause', 'CNF', 'DNF', 'NNF', 'Equisatisfiability', 'Tseitin Variable'],
    exampleTitle: 'Implication Elimination & CNF',
    example: '(p → q) ∧ r  ≡  (¬p ∨ q) ∧ r  (2 clauses in Conjunctive Normal Form)',
    keyPoints: [
      'CNF is a conjunction (AND) of disjunctions (OR) of literals — the standard input for SAT solvers.',
      'Direct distribution into CNF can blow up exponentially; Tseitin transformation stays linear by adding fresh auxiliary variables.',
      'DNF is a disjunction of conjunctions, directly matching true rows of a truth table.',
    ],
    diagram: 'cnf',
  },
  {
    id: 'sat-solving',
    title: 'SAT Solving (DPLL & CDCL)',
    moduleId: 'sat',
    icon: 'Cpu',
    summary:
      'The Boolean Satisfiability Problem asks whether there exists an assignment that makes a CNF formula true. Modern solvers combine backtracking search with propagation and conflict learning.',
    terms: ['Unit Propagation (BCP)', 'Decision Level', 'Conflict Clause', 'Backtracking', '1-UIP', 'Backjumping'],
    exampleTitle: 'Unit Clause Rule',
    example: 'Given (¬a ∨ b) and current assignment a = TRUE, literal ¬a is FALSE, forcing b = TRUE immediately via BCP.',
    keyPoints: [
      'DPLL extends backtracking search with Unit Propagation (BCP) and Pure Literal Elimination.',
      'CDCL builds an implication graph to derive learned clauses via 1-UIP cut analysis and non-chronological backjumping.',
      'Learned clauses prune vast regions of the search tree, enabling million-variable industrial problems.',
    ],
    diagram: 'sat',
  },
  {
    id: 'bdd-robdd',
    title: 'BDD & ROBDD',
    moduleId: 'bdd',
    icon: 'GitBranch',
    summary:
      'Binary Decision Diagrams represent Boolean functions as directed acyclic graphs via repeated Shannon expansion. Reduced Ordered BDDs (ROBDDs) are canonical for a fixed variable ordering.',
    terms: ['Shannon Expansion', 'Variable Ordering', 'Isomorphism', 'Redundant Node', 'Canonical Form'],
    exampleTitle: 'Shannon Expansion',
    example: 'f(x, y, z) = (¬x ∧ f|x=0) ∨ (x ∧ f|x=1). Low edge (dashed/red) = 0, High edge (solid/green) = 1.',
    keyPoints: [
      'Terminal merging unifies all 0-leaves and all 1-leaves.',
      'Eliminating redundant nodes removes any node whose low and high children point to the same node.',
      'Two Boolean functions are equivalent iff their ROBDDs under the same variable ordering are identical.',
    ],
    diagram: 'bdd',
  },
  {
    id: 'automata',
    title: 'Automata Theory (DFA, NFA, Büchi, GNBA)',
    moduleId: 'automata',
    icon: 'Workflow',
    summary:
      'Automata recognize formal languages over finite or infinite words. Finite automata accept strings ending in an accepting state, while ω-automata (Büchi/GNBA) reason about non-terminating reactive systems.',
    terms: ['Alphabet Σ', 'Transition Function δ', 'Accepting State', 'Non-determinism', 'Büchi Condition', 'Fairness Sets'],
    exampleTitle: 'Büchi Acceptance (ω-words)',
    example: 'An infinite run is accepted by a Büchi automaton iff it visits some state in F infinitely often (GF F).',
    keyPoints: [
      'DFAs have exactly one transition per (state, symbol) pair; NFAs may branch or use ε-transitions.',
      'GNBAs generalize Büchi automata with multiple acceptance sets F₁, …, Fₖ, each visited infinitely often.',
      'LTL model checking converts negated properties into Büchi or GNBA monitors.',
    ],
    diagram: 'automata',
  },
  {
    id: 'temporal-logic',
    title: 'CTL & LTL Model Checking',
    moduleId: 'ctl',
    icon: 'Network',
    summary:
      'Temporal logics specify how system states evolve over time. CTL reasons over branching computation trees via fixed-point iteration; LTL reasons over linear execution paths via automata intersection.',
    terms: ['Kripke Structure', 'EX / AX / EF / AF / EG / AG', 'Fixed Point', 'Product Automaton', 'Lasso Counterexample'],
    exampleTitle: 'EF Least Fixed Point',
    example: 'Sat(EF p) = μZ. (Sat(p) ∪ Pre∃(Z)). Expand backward until no new states are added.',
    keyPoints: [
      'CTL evaluates properties bottom-up on the state graph in polynomial time relative to model size.',
      'LTL checks M ⊨ φ by verifying emptiness of L(M) ∩ L(A_¬φ).',
      'An accepting cycle reachable from an initial state forms a stem + cycle "lasso" counterexample.',
    ],
    diagram: 'temporal',
  },
  {
    id: 'hardware',
    title: 'Hardware Verification',
    moduleId: 'hardware',
    icon: 'CircuitBoard',
    summary:
      'Electronic design automation (EDA) relies on formal techniques to prove RTL correctness, detect sequential bugs, confirm equivalence after synthesis, and protect IP via logic locking.',
    terms: ['Bounded Model Checking', 'Unrolling Depth k', 'Symbolic State Set', 'Miter Circuit', 'Logic Locking', 'Key Gate'],
    exampleTitle: 'Equivalence Checking Miter',
    example: 'Connect identical inputs to Golden (G) and Revised (R) designs and XOR their outputs. Equivalent iff SAT(G ⊕ R) = UNSAT.',
    keyPoints: [
      'BMC unrolls a sequential circuit k clock cycles and asks a SAT solver if a bad state is reachable.',
      'Symbolic verification computes reachable state sets via BDDs or SAT instead of enumerating single states.',
      'Logic locking inserts key-controlled XOR/XNOR gates so incorrect keys corrupt outputs and resist IP piracy.',
    ],
    diagram: 'hardware',
  },
];
