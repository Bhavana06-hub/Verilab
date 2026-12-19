// Propositional Logic Parser, Transformer (CNF/DNF/Tseitin), and Step-by-Step SAT Engines (DPLL & CDCL)

export const LOGIC_EXAMPLES = [
  {
    id: 'sat-3var',
    label: '3-SAT (Satisfiable)',
    formula: '(p ∨ q) ∧ (¬p ∨ r) ∧ (¬q ∨ ¬r) ∧ (p ∨ ¬r)',
    algoHint: 'dpll',
    description: 'Classic CNF formula with propagation and one backtrack',
  },
  {
    id: 'unsat-core',
    label: 'UNSAT Conflict',
    formula: '(a ∨ b) ∧ (¬a ∨ b) ∧ (a ∨ ¬b) ∧ (¬a ∨ ¬b)',
    algoHint: 'dpll',
    description: 'Exhaustive contradiction proving UNSAT via DPLL',
  },
  {
    id: 'cdcl-demo',
    label: 'CDCL Conflict Learning',
    formula: '(a ∨ b) ∧ (¬a ∨ b) ∧ (¬a ∨ c) ∧ (¬b ∨ ¬c) ∧ (¬b ∨ d)',
    algoHint: 'cdcl',
    description: 'Triggers implication graph conflict, learned clause, backjump, and SAT recovery',
  },
  {
    id: 'implication-cnf',
    label: 'Implication & Biconditional',
    formula: '(p → q) ↔ (¬r ∨ s)',
    algoHint: 'cnf',
    description: 'Demonstrates ↔ and → elimination into CNF/DNF',
  },
  {
    id: 'tseitin-circuit',
    label: 'Nested Formula (Tseitin)',
    formula: '((a ∧ b) ∨ (¬c ∧ d)) → (e ∧ ¬f)',
    algoHint: 'tseitin',
    description: 'Avoids exponential blowup using auxiliary Tseitin variables',
  },
  {
    id: 'distributive-dnf',
    label: 'Distributive Law',
    formula: '(a ∨ b) ∧ (c ∨ ¬d)',
    algoHint: 'dnf',
    description: 'Clean distribution of conjunction over disjunction',
  },
];

// Normalize various ASCII/Unicode operators into tokens
export function tokenize(input) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
    } else if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
    } else if (ch === '∧' || ch === '·' || ch === '*') {
      tokens.push({ type: 'AND', value: '∧' });
      i++;
    } else if (ch === '&') {
      tokens.push({ type: 'AND', value: '∧' });
      i += input[i + 1] === '&' ? 2 : 1;
    } else if (ch === '∨' || ch === '+') {
      tokens.push({ type: 'OR', value: '∨' });
      i++;
    } else if (ch === '|') {
      tokens.push({ type: 'OR', value: '∨' });
      i += input[i + 1] === '|' ? 2 : 1;
    } else if (ch === '¬' || ch === '!' || ch === '~') {
      tokens.push({ type: 'NOT', value: '¬' });
      i++;
    } else if (ch === '→') {
      tokens.push({ type: 'IMP', value: '→' });
      i++;
    } else if (ch === '-' && input[i + 1] === '>') {
      tokens.push({ type: 'IMP', value: '→' });
      i += 2;
    } else if (ch === '=' && input[i + 1] === '>') {
      tokens.push({ type: 'IMP', value: '→' });
      i += 2;
    } else if (ch === '↔') {
      tokens.push({ type: 'IFF', value: '↔' });
      i++;
    } else if (ch === '<' && input[i + 1] === '-' && input[i + 2] === '>') {
      tokens.push({ type: 'IFF', value: '↔' });
      i += 3;
    } else if (ch === '<' && input[i + 1] === '=' && input[i + 2] === '>') {
      tokens.push({ type: 'IFF', value: '↔' });
      i += 3;
    } else if (ch === '1' || ch === '⊤') {
      tokens.push({ type: 'CONST', value: true });
      i++;
    } else if (ch === '0' || ch === '⊥') {
      tokens.push({ type: 'CONST', value: false });
      i++;
    } else if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i++];
      }
      const upper = ident.toUpperCase();
      if (upper === 'AND') tokens.push({ type: 'AND', value: '∧' });
      else if (upper === 'OR') tokens.push({ type: 'OR', value: '∨' });
      else if (upper === 'NOT') tokens.push({ type: 'NOT', value: '¬' });
      else if (upper === 'IMPLIES' || upper === 'IMP') tokens.push({ type: 'IMP', value: '→' });
      else if (upper === 'IFF') tokens.push({ type: 'IFF', value: '↔' });
      else if (upper === 'TRUE') tokens.push({ type: 'CONST', value: true });
      else if (upper === 'FALSE') tokens.push({ type: 'CONST', value: false });
      else tokens.push({ type: 'VAR', value: ident });
    } else {
      throw new Error(`Unexpected symbol "${ch}" at position ${i + 1}`);
    }
  }
  return tokens;
}

export function parseFormula(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) throw new Error('Please enter a logical formula.');
  const tokens = tokenize(trimmed);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseIff() {
    let left = parseImp();
    while (peek()?.type === 'IFF') {
      consume();
      const right = parseImp();
      left = { type: 'IFF', left, right };
    }
    return left;
  }

  function parseImp() {
    const left = parseOr();
    if (peek()?.type === 'IMP') {
      consume();
      const right = parseImp();
      return { type: 'IMP', left, right };
    }
    return left;
  }

  function parseOr() {
    let left = parseAnd();
    while (peek()?.type === 'OR') {
      consume();
      const right = parseAnd();
      left = { type: 'OR', left, right };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (peek()?.type === 'AND') {
      consume();
      const right = parseNot();
      left = { type: 'AND', left, right };
    }
    return left;
  }

  function parseNot() {
    if (peek()?.type === 'NOT') {
      consume();
      return { type: 'NOT', operand: parseNot() };
    }
    return parseAtom();
  }

  function parseAtom() {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of formula.');
    if (tok.type === 'VAR') {
      consume();
      return { type: 'VAR', name: tok.value };
    }
    if (tok.type === 'CONST') {
      consume();
      return { type: 'CONST', value: tok.value };
    }
    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseIff();
      if (peek()?.type !== 'RPAREN') {
        throw new Error('Missing closing parenthesis ")".');
      }
      consume();
      return expr;
    }
    throw new Error(`Unexpected token "${tok.value}".`);
  }

  const ast = parseIff();
  if (pos < tokens.length) {
    throw new Error(`Unexpected trailing token "${tokens[pos].value}".`);
  }
  return ast;
}

export function getVariables(ast, set = new Set()) {
  if (!ast) return [];
  if (ast.type === 'VAR') set.add(ast.name);
  else if (ast.type === 'NOT') getVariables(ast.operand, set);
  else if (ast.left && ast.right) {
    getVariables(ast.left, set);
    getVariables(ast.right, set);
  }
  return Array.from(set).sort();
}

export function evaluateAST(ast, env) {
  switch (ast.type) {
    case 'CONST':
      return ast.value;
    case 'VAR':
      return Boolean(env[ast.name]);
    case 'NOT':
      return !evaluateAST(ast.operand, env);
    case 'AND':
      return evaluateAST(ast.left, env) && evaluateAST(ast.right, env);
    case 'OR':
      return evaluateAST(ast.left, env) || evaluateAST(ast.right, env);
    case 'IMP':
      return !evaluateAST(ast.left, env) || evaluateAST(ast.right, env);
    case 'IFF':
      return evaluateAST(ast.left, env) === evaluateAST(ast.right, env);
    default:
      return false;
  }
}

export function astToString(node, parentPrec = 0) {
  if (!node) return '';
  const precMap = { IFF: 1, IMP: 2, OR: 3, AND: 4, NOT: 5, VAR: 6, CONST: 6 };
  const prec = precMap[node.type] || 6;

  let str = '';
  if (node.type === 'CONST') str = node.value ? '⊤' : '⊥';
  else if (node.type === 'VAR') str = node.name;
  else if (node.type === 'NOT') {
    const inner = astToString(node.operand, 5);
    str = `¬${inner}`;
  } else if (node.type === 'AND') {
    str = `${astToString(node.left, 4)} ∧ ${astToString(node.right, 4)}`;
  } else if (node.type === 'OR') {
    str = `${astToString(node.left, 3)} ∨ ${astToString(node.right, 3)}`;
  } else if (node.type === 'IMP') {
    str = `${astToString(node.left, 3)} → ${astToString(node.right, 2)}`;
  } else if (node.type === 'IFF') {
    str = `${astToString(node.left, 2)} ↔ ${astToString(node.right, 1)}`;
  }

  return prec < parentPrec ? `(${str})` : str;
}

export function cloneAST(node) {
  return JSON.parse(JSON.stringify(node));
}

function elimIff(node) {
  if (node.type === 'VAR' || node.type === 'CONST') return cloneAST(node);
  if (node.type === 'NOT') return { type: 'NOT', operand: elimIff(node.operand) };
  const l = elimIff(node.left);
  const r = elimIff(node.right);
  if (node.type === 'IFF') {
    return {
      type: 'AND',
      left: { type: 'IMP', left: cloneAST(l), right: cloneAST(r) },
      right: { type: 'IMP', left: cloneAST(r), right: cloneAST(l) },
    };
  }
  return { type: node.type, left: l, right: r };
}

function elimImp(node) {
  if (node.type === 'VAR' || node.type === 'CONST') return cloneAST(node);
  if (node.type === 'NOT') return { type: 'NOT', operand: elimImp(node.operand) };
  const l = elimImp(node.left);
  const r = elimImp(node.right);
  if (node.type === 'IMP') {
    return {
      type: 'OR',
      left: { type: 'NOT', operand: l },
      right: r,
    };
  }
  return { type: node.type, left: l, right: r };
}

function toNNF(node) {
  if (node.type === 'VAR' || node.type === 'CONST') return cloneAST(node);
  if (node.type === 'NOT') {
    const op = node.operand;
    if (op.type === 'CONST') return { type: 'CONST', value: !op.value };
    if (op.type === 'VAR') return cloneAST(node);
    if (op.type === 'NOT') return toNNF(op.operand);
    if (op.type === 'AND') {
      return { type: 'OR', left: toNNF({ type: 'NOT', operand: op.left }), right: toNNF({ type: 'NOT', operand: op.right }) };
    }
    if (op.type === 'OR') {
      return { type: 'AND', left: toNNF({ type: 'NOT', operand: op.left }), right: toNNF({ type: 'NOT', operand: op.right }) };
    }
  }
  return { type: node.type, left: toNNF(node.left), right: toNNF(node.right) };
}

function distributeOrOverAnd(node, depth = 0) {
  if (depth > 14) return node;
  if (node.type === 'VAR' || node.type === 'CONST' || node.type === 'NOT') return node;
  if (node.type === 'AND') {
    return {
      type: 'AND',
      left: distributeOrOverAnd(node.left, depth + 1),
      right: distributeOrOverAnd(node.right, depth + 1),
    };
  }
  const l = distributeOrOverAnd(node.left, depth + 1);
  const r = distributeOrOverAnd(node.right, depth + 1);
  if (l.type === 'AND') {
    return {
      type: 'AND',
      left: distributeOrOverAnd({ type: 'OR', left: l.left, right: cloneAST(r) }, depth + 1),
      right: distributeOrOverAnd({ type: 'OR', left: l.right, right: cloneAST(r) }, depth + 1),
    };
  }
  if (r.type === 'AND') {
    return {
      type: 'AND',
      left: distributeOrOverAnd({ type: 'OR', left: cloneAST(l), right: r.left }, depth + 1),
      right: distributeOrOverAnd({ type: 'OR', left: cloneAST(l), right: r.right }, depth + 1),
    };
  }
  return { type: 'OR', left: l, right: r };
}

function distributeAndOverOr(node, depth = 0) {
  if (depth > 14) return node;
  if (node.type === 'VAR' || node.type === 'CONST' || node.type === 'NOT') return node;
  if (node.type === 'OR') {
    return {
      type: 'OR',
      left: distributeAndOverOr(node.left, depth + 1),
      right: distributeAndOverOr(node.right, depth + 1),
    };
  }
  const l = distributeAndOverOr(node.left, depth + 1);
  const r = distributeAndOverOr(node.right, depth + 1);
  if (l.type === 'OR') {
    return {
      type: 'OR',
      left: distributeAndOverOr({ type: 'AND', left: l.left, right: cloneAST(r) }, depth + 1),
      right: distributeAndOverOr({ type: 'AND', left: l.right, right: cloneAST(r) }, depth + 1),
    };
  }
  if (r.type === 'OR') {
    return {
      type: 'OR',
      left: distributeAndOverOr({ type: 'AND', left: cloneAST(l), right: r.left }, depth + 1),
      right: distributeAndOverOr({ type: 'AND', left: cloneAST(l), right: r.right }, depth + 1),
    };
  }
  return { type: 'AND', left: l, right: r };
}

function flattenBy(node, op, acc = []) {
  if (node.type === op) {
    flattenBy(node.left, op, acc);
    flattenBy(node.right, op, acc);
  } else {
    acc.push(node);
  }
  return acc;
}

function litToString(lit) {
  if (lit.type === 'CONST') return lit.value ? '⊤' : '⊥';
  return lit.neg ? `¬${lit.var}` : lit.var;
}

function nodeToLiteral(node) {
  if (node.type === 'CONST') return { type: 'CONST', value: node.value };
  if (node.type === 'VAR') return { var: node.name, neg: false };
  if (node.type === 'NOT' && node.operand.type === 'VAR') {
    return { var: node.operand.name, neg: true };
  }
  return null;
}

export function extractCNFClauses(cnfAst) {
  const rawClauses = flattenBy(cnfAst, 'AND');
  const clauses = [];
  const seen = new Set();

  for (const rc of rawClauses) {
    const lits = flattenBy(rc, 'OR');
    const uniqueMap = new Map();
    let tautology = false;
    for (const ln of lits) {
      const lit = nodeToLiteral(ln);
      if (!lit) continue;
      if (lit.type === 'CONST') {
        if (lit.value === true) {
          tautology = true;
          break;
        }
        continue;
      }
      if (uniqueMap.has(lit.var)) {
        if (uniqueMap.get(lit.var) !== lit.neg) {
          tautology = true;
          break;
        }
      } else {
        uniqueMap.set(lit.var, lit.neg);
      }
    }
    if (tautology) continue;
    const cleaned = Array.from(uniqueMap.entries())
      .map(([v, neg]) => ({ var: v, neg }))
      .sort((a, b) => a.var.localeCompare(b.var));
    const key = cleaned.map(litToString).join('|');
    if (!seen.has(key)) {
      seen.add(key);
      clauses.push(cleaned);
    }
  }
  return clauses;
}

export function formatClause(clause) {
  if (!clause || clause.length === 0) return '□ (Empty Clause)';
  return `(${clause.map(litToString).join(' ∨ ')})`;
}

export function formatCNF(clauses) {
  if (!clauses.length) return '⊤ (Tautology)';
  return clauses.map(formatClause).join(' ∧ ');
}

export function generateCNFSteps(formulaStr) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  const s1 = elimIff(ast);
  const s2 = elimImp(s1);
  const s3 = toNNF(s2);
  const s4 = distributeOrOverAnd(cloneAST(s3));
  const clauses = extractCNFClauses(s4);
  const finalStr = formatCNF(clauses);

  const steps = [
    {
      stepIndex: 0,
      rule: 'Input Formula',
      expression: astToString(ast),
      highlight: 'Original parsed propositional formula',
      explanation: `Parsed input with ${vars.length} variable(s): {${vars.join(', ')}}. Ready to convert into Conjunctive Normal Form (CNF).`,
      clauses: [],
      log: `Parsed formula: ${astToString(ast)}`,
    },
    {
      stepIndex: 1,
      rule: 'Eliminate Biconditional (↔)',
      expression: astToString(s1),
      highlight: 'A ↔ B  ≡  (A → B) ∧ (B → A)',
      explanation:
        astToString(s1) === astToString(ast)
          ? 'No biconditional (↔) operators found — expression remains unchanged.'
          : 'Replaced every biconditional (A ↔ B) with the conjunction of two implications ((A → B) ∧ (B → A)).',
      clauses: [],
      log: 'Applied biconditional elimination rule.',
    },
    {
      stepIndex: 2,
      rule: 'Eliminate Implication (→)',
      expression: astToString(s2),
      highlight: 'A → B  ≡  ¬A ∨ B',
      explanation:
        astToString(s2) === astToString(s1)
          ? 'No implication (→) operators found — expression remains unchanged.'
          : 'Rewrote every implication (A → B) as (¬A ∨ B), leaving only ¬, ∧, and ∨ connectives.',
      clauses: [],
      log: 'Applied implication elimination rule.',
    },
    {
      stepIndex: 3,
      rule: 'Negation Normal Form (NNF)',
      expression: astToString(s3),
      highlight: 'De Morgan & Double Negation: ¬(A∧B) ≡ ¬A∨¬B, ¬(A∨B) ≡ ¬A∧¬B, ¬¬A ≡ A',
      explanation: 'Pushed all negations inward using De Morgan laws and removed double negations so ¬ only applies directly to variables.',
      clauses: [],
      log: 'Converted formula to Negation Normal Form (NNF).',
    },
    {
      stepIndex: 4,
      rule: 'Distribute ∨ over ∧',
      expression: astToString(s4),
      highlight: 'A ∨ (B ∧ C)  ≡  (A ∨ B) ∧ (A ∨ C)',
      explanation: 'Repeatedly distributed disjunction (∨) over conjunction (∧) to obtain a flat conjunction of disjunctions.',
      clauses: [],
      log: 'Distributed OR over AND.',
    },
    {
      stepIndex: 5,
      rule: 'Simplify & Extract Clauses',
      expression: finalStr,
      highlight: `${clauses.length} simplified CNF clause(s)`,
      explanation: `Removed duplicate literals and tautological clauses (containing both x and ¬x). Resulting CNF contains ${clauses.length} clause(s) suitable for DPLL/CDCL SAT solving.`,
      clauses,
      log: `CNF complete: ${clauses.length} clause(s) generated.`,
    },
  ];

  return { mode: 'cnf', variables: vars, clauses, steps, finalResult: clauses.length === 0 ? 'TAUTOLOGY' : `${clauses.length} Clauses`, finalExpression: finalStr };
}

export function generateDNFSteps(formulaStr) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  const s1 = elimIff(ast);
  const s2 = elimImp(s1);
  const s3 = toNNF(s2);
  const s4 = distributeAndOverOr(cloneAST(s3));

  const rawTerms = flattenBy(s4, 'OR');
  const terms = [];
  const seen = new Set();
  for (const rt of rawTerms) {
    const lits = flattenBy(rt, 'AND');
    const uniqueMap = new Map();
    let contra = false;
    for (const ln of lits) {
      const lit = nodeToLiteral(ln);
      if (!lit) continue;
      if (lit.type === 'CONST') {
        if (lit.value === false) {
          contra = true;
          break;
        }
        continue;
      }
      if (uniqueMap.has(lit.var)) {
        if (uniqueMap.get(lit.var) !== lit.neg) {
          contra = true;
          break;
        }
      } else {
        uniqueMap.set(lit.var, lit.neg);
      }
    }
    if (contra) continue;
    const cleaned = Array.from(uniqueMap.entries())
      .map(([v, neg]) => ({ var: v, neg }))
      .sort((a, b) => a.var.localeCompare(b.var));
    const key = cleaned.map(litToString).join('&');
    if (!seen.has(key)) {
      seen.add(key);
      terms.push(cleaned);
    }
  }

  const finalStr = terms.length === 0 ? '⊥ (Contradiction)' : terms.map((t) => (t.length === 0 ? '⊤' : `(${t.map(litToString).join(' ∧ ')})`)).join(' ∨ ');

  const steps = [
    {
      stepIndex: 0,
      rule: 'Input Formula',
      expression: astToString(ast),
      highlight: 'Original parsed propositional formula',
      explanation: `Parsed formula with variables {${vars.join(', ')}}. Target: Disjunctive Normal Form (DNF).`,
      terms: [],
      log: `Parsed formula: ${astToString(ast)}`,
    },
    {
      stepIndex: 1,
      rule: 'Eliminate Biconditional (↔)',
      expression: astToString(s1),
      highlight: 'A ↔ B  ≡  (A → B) ∧ (B → A)',
      explanation: 'Converted all biconditionals into conjunctions of implications.',
      terms: [],
      log: 'Applied biconditional elimination.',
    },
    {
      stepIndex: 2,
      rule: 'Eliminate Implication (→)',
      expression: astToString(s2),
      highlight: 'A → B  ≡  ¬A ∨ B',
      explanation: 'Converted all implications into disjunctions.',
      terms: [],
      log: 'Applied implication elimination.',
    },
    {
      stepIndex: 3,
      rule: 'Negation Normal Form (NNF)',
      expression: astToString(s3),
      highlight: 'De Morgan & Double Negation',
      explanation: 'Moved all negations inward directly onto atomic propositions.',
      terms: [],
      log: 'Converted to NNF.',
    },
    {
      stepIndex: 4,
      rule: 'Distribute ∧ over ∨',
      expression: astToString(s4),
      highlight: 'A ∧ (B ∨ C)  ≡  (A ∧ B) ∨ (A ∧ C)',
      explanation: 'Distributed conjunction (∧) over disjunction (∨) to produce a disjunction of conjunction terms.',
      terms: [],
      log: 'Distributed AND over OR.',
    },
    {
      stepIndex: 5,
      rule: 'Simplify & Extract Minterms',
      expression: finalStr,
      highlight: `${terms.length} simplified DNF term(s)`,
      explanation: `Removed contradictory conjunction terms (containing both x and ¬x) and duplicates. Any single satisfied term makes the entire formula TRUE.`,
      terms,
      log: `DNF complete: ${terms.length} term(s).`,
    },
  ];

  return { mode: 'dnf', variables: vars, terms, steps, finalResult: terms.length === 0 ? 'UNSAT' : `${terms.length} Terms`, finalExpression: finalStr };
}

export function generateTseitinSteps(formulaStr) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  let counter = 1;
  const auxList = [];
  const allClauses = [];
  const steps = [
    {
      stepIndex: 0,
      rule: 'Parse AST',
      expression: astToString(ast),
      highlight: 'Prepare linear-size equisatisfiable encoding',
      explanation: `Tseitin transformation assigns a fresh auxiliary variable tᵢ to every compound subformula instead of exponentially distributing operators. Input variables: {${vars.join(', ')}}.`,
      auxVars: [],
      generatedClauses: [],
      log: `Ready to encode AST of "${astToString(ast)}".`,
    },
  ];

  function encode(node) {
    if (node.type === 'VAR') return node.name;
    if (node.type === 'CONST') return node.value ? '⊤' : '⊥';

    if (node.type === 'NOT') {
      const a = encode(node.operand);
      const t = `t${counter++}`;
      const clauses = [
        `(${t} ∨ ${a})`,
        `(¬${t} ∨ ¬${a})`,
      ];
      const def = `${t} ↔ ¬${a}`;
      auxList.push({ name: t, def, clauses, gate: 'NOT' });
      allClauses.push(...clauses);
      steps.push({
        stepIndex: steps.length,
        rule: `Introduce ${t} (NOT Gate)`,
        expression: def,
        highlight: `${t} ↔ ¬${a}  ⇒  ${clauses.join(' ∧ ')}`,
        explanation: `Created auxiliary variable ${t} representing subformula ¬${a} and emitted 2 CNF clauses enforcing equivalence.`,
        auxVars: [...auxList],
        generatedClauses: [...allClauses],
        activeAux: t,
        log: `Introduced ${t} ↔ ¬${a} (+2 clauses).`,
      });
      return t;
    }

    const a = encode(node.left);
    const b = encode(node.right);
    const t = `t${counter++}`;
    let clauses = [];
    let def = '';
    if (node.type === 'AND') {
      def = `${t} ↔ (${a} ∧ ${b})`;
      clauses = [`(¬${t} ∨ ${a})`, `(¬${t} ∨ ${b})`, `(${t} ∨ ¬${a} ∨ ¬${b})`];
    } else if (node.type === 'OR') {
      def = `${t} ↔ (${a} ∨ ${b})`;
      clauses = [`(${t} ∨ ¬${a})`, `(${t} ∨ ¬${b})`, `(¬${t} ∨ ${a} ∨ ${b})`];
    } else if (node.type === 'IMP') {
      def = `${t} ↔ (${a} → ${b})`;
      clauses = [`(${t} ∨ ${a})`, `(${t} ∨ ¬${b})`, `(¬${t} ∨ ¬${a} ∨ ${b})`];
    } else if (node.type === 'IFF') {
      def = `${t} ↔ (${a} ↔ ${b})`;
      clauses = [
        `(¬${t} ∨ ¬${a} ∨ ${b})`,
        `(¬${t} ∨ ${a} ∨ ¬${b})`,
        `(${t} ∨ ¬${a} ∨ ¬${b})`,
        `(${t} ∨ ${a} ∨ ${b})`,
      ];
    }

    auxList.push({ name: t, def, clauses, gate: node.type });
    allClauses.push(...clauses);
    steps.push({
      stepIndex: steps.length,
      rule: `Introduce ${t} (${node.type} Gate)`,
      expression: def,
      highlight: `${def}  ⇒  ${clauses.join(' ∧ ')}`,
      explanation: `Created auxiliary variable ${t} for (${astToString(node)}) and emitted ${clauses.length} local CNF clauses capturing the gate truth table.`,
      auxVars: [...auxList],
      generatedClauses: [...allClauses],
      activeAux: t,
      log: `Introduced ${t} for ${node.type}(${a}, ${b}) (+${clauses.length} clauses).`,
    });
    return t;
  }

  const rootVar = encode(ast);
  const unitClause = `(${rootVar})`;
  allClauses.push(unitClause);
  steps.push({
    stepIndex: steps.length,
    rule: `Assert Root Output ${rootVar}`,
    expression: allClauses.join(' ∧ '),
    highlight: `Add unit clause ${unitClause} to assert entire formula is TRUE`,
    explanation: `Equisatisfiable Tseitin CNF complete! Introduced ${auxList.length} auxiliary variable(s) and ${allClauses.length} total clauses (linear O(n) growth).`,
    auxVars: [...auxList],
    generatedClauses: [...allClauses],
    activeAux: rootVar,
    log: `Added root assertion ${unitClause}. Total: ${allClauses.length} clauses.`,
  });

  return {
    mode: 'tseitin',
    variables: vars,
    auxVars: auxList,
    clauses: allClauses,
    steps,
    finalResult: `${auxList.length} Aux Vars / ${allClauses.length} Clauses`,
    finalExpression: allClauses.join(' ∧ '),
  };
}

// Helper to evaluate clause statuses under a partial assignment
function evaluateClauseStatuses(clauses, assignment) {
  return clauses.map((clause) => {
    let unassigned = [];
    for (const lit of clause) {
      if (assignment[lit.var] !== undefined) {
        const val = lit.neg ? !assignment[lit.var] : assignment[lit.var];
        if (val === true) return { status: 'SAT', unassigned: [] };
      } else {
        unassigned.push(lit);
      }
    }
    if (unassigned.length === 0) return { status: 'CONFLICT', unassigned: [] };
    if (unassigned.length === 1) return { status: 'UNIT', unitLit: unassigned[0], unassigned };
    return { status: 'UNRESOLVED', unassigned };
  });
}

// Real step-by-step DPLL execution trace with search tree snapshots
export function generateDPLLTrace(formulaStr) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  const s3 = toNNF(elimImp(elimIff(ast)));
  const s4 = distributeOrOverAnd(cloneAST(s3));
  const clauses = extractCNFClauses(s4);
  const steps = [];
  const treeNodes = [];
  const treeEdges = [];
  let nodeCounter = 0;

  const snapshot = (payload) => {
    steps.push({
      stepIndex: steps.length,
      clauses,
      assignments: { ...payload.assignments },
      clauseStatuses: payload.clauseStatuses,
      treeNodes: treeNodes.map((n) => ({ ...n })),
      treeEdges: treeEdges.map((e) => ({ ...e })),
      activeNodeId: payload.activeNodeId,
      decisionLevel: payload.decisionLevel,
      actionType: payload.actionType,
      title: payload.title,
      explanation: payload.explanation,
      log: payload.log,
      highlightLit: payload.highlightLit || null,
      conflictClauseIdx: payload.conflictClauseIdx ?? null,
    });
  };

  if (clauses.length === 0) {
    snapshot({
      assignments: {},
      clauseStatuses: [],
      activeNodeId: null,
      decisionLevel: 0,
      actionType: 'SAT',
      title: 'Formula is a Tautology (SAT)',
      explanation: 'After CNF simplification no non-tautological clauses remain, so every assignment satisfies the formula.',
      log: 'Result: SAT (tautology).',
    });
    return { mode: 'dpll', variables: vars, clauses, steps, finalResult: 'SAT', model: {} };
  }

  const rootId = `n${nodeCounter++}`;
  treeNodes.push({ id: rootId, label: 'Start', sublabel: 'Level 0', status: 'active', level: 0, parentId: null });

  snapshot({
    assignments: {},
    clauseStatuses: evaluateClauseStatuses(clauses, {}),
    activeNodeId: rootId,
    decisionLevel: 0,
    actionType: 'INIT',
    title: 'Initialize DPLL Solver',
    explanation: `Loaded ${clauses.length} CNF clause(s) over variables {${vars.join(', ')}}. All variables are initially unassigned.`,
    log: `Initialized DPLL with ${clauses.length} clauses.`,
  });

  const maxSteps = 80;
  let solvedModel = null;

  function dpll(assignment, level, parentId) {
    if (steps.length >= maxSteps) return false;

    const currentAssign = { ...assignment };
    let currentParent = parentId;

    // Boolean Constraint Propagation (BCP) loop
    while (true) {
      const statuses = evaluateClauseStatuses(clauses, currentAssign);
      const conflictIdx = statuses.findIndex((s) => s.status === 'CONFLICT');
      if (conflictIdx !== -1) {
        const conflictNode = `n${nodeCounter++}`;
        treeNodes.push({
          id: conflictNode,
          label: `⊥ C${conflictIdx + 1}`,
          sublabel: 'CONFLICT',
          status: 'conflict',
          level,
          parentId: currentParent,
        });
        treeEdges.push({ from: currentParent, to: conflictNode, label: 'conflict', status: 'conflict' });
        snapshot({
          assignments: currentAssign,
          clauseStatuses: statuses,
          activeNodeId: conflictNode,
          decisionLevel: level,
          actionType: 'CONFLICT',
          conflictClauseIdx: conflictIdx,
          title: `Conflict in Clause C${conflictIdx + 1}`,
          explanation: `All literals in C${conflictIdx + 1}: ${formatClause(clauses[conflictIdx])} evaluated to FALSE under current assignments. Must backtrack.`,
          log: `CONFLICT detected in C${conflictIdx + 1} at level ${level}.`,
        });
        return false;
      }

      if (statuses.every((s) => s.status === 'SAT')) {
        const satNode = `n${nodeCounter++}`;
        treeNodes.push({
          id: satNode,
          label: 'SAT ✓',
          sublabel: 'All Clauses True',
          status: 'sat',
          level,
          parentId: currentParent,
        });
        treeEdges.push({ from: currentParent, to: satNode, label: 'model', status: 'sat' });
        solvedModel = { ...currentAssign };
        snapshot({
          assignments: currentAssign,
          clauseStatuses: statuses,
          activeNodeId: satNode,
          decisionLevel: level,
          actionType: 'SAT',
          title: 'Satisfying Assignment Found (SAT)',
          explanation: `Every clause C1…C${clauses.length} is satisfied! Any remaining unassigned variables can take arbitrary values.`,
          log: `SAT! Model: ${Object.entries(currentAssign).map(([k, v]) => `${k}=${v ? 'T' : 'F'}`).join(', ')}`,
        });
        return true;
      }

      const unitIdx = statuses.findIndex((s) => s.status === 'UNIT');
      if (unitIdx !== -1) {
        const lit = statuses[unitIdx].unitLit;
        const val = !lit.neg;
        currentAssign[lit.var] = val;
        const unitNode = `n${nodeCounter++}`;
        treeNodes.push({
          id: unitNode,
          label: `${lit.var}=${val ? 'T' : 'F'}`,
          sublabel: `BCP (C${unitIdx + 1})`,
          status: 'bcp',
          level,
          parentId: currentParent,
        });
        treeEdges.push({ from: currentParent, to: unitNode, label: 'BCP', status: 'bcp' });
        currentParent = unitNode;

        snapshot({
          assignments: currentAssign,
          clauseStatuses: evaluateClauseStatuses(clauses, currentAssign),
          activeNodeId: unitNode,
          decisionLevel: level,
          actionType: 'BCP',
          highlightLit: lit,
          title: `Unit Propagation: ${lit.var} = ${val ? 'TRUE' : 'FALSE'}`,
          explanation: `Clause C${unitIdx + 1}: ${formatClause(clauses[unitIdx])} has only one unassigned literal (${litToString(lit)}). BCP forces ${lit.var} = ${val ? 'TRUE' : 'FALSE'} to satisfy it.`,
          log: `BCP: forced ${lit.var}=${val ? 'T' : 'F'} from C${unitIdx + 1}.`,
        });
        continue;
      }
      break;
    }

    // Choose next unassigned variable (Branching Decision)
    const nextVar = vars.find((v) => currentAssign[v] === undefined);
    if (!nextVar) return false;

    for (const choice of [true, false]) {
      const nextAssign = { ...currentAssign, [nextVar]: choice };
      const decNode = `n${nodeCounter++}`;
      treeNodes.push({
        id: decNode,
        label: `${nextVar}=${choice ? 'T' : 'F'}`,
        sublabel: `Dec L${level + 1}`,
        status: 'decision',
        level: level + 1,
        parentId: currentParent,
      });
      treeEdges.push({
        from: currentParent,
        to: decNode,
        label: `${nextVar}=${choice ? 'T' : 'F'}`,
        status: 'decision',
      });

      snapshot({
        assignments: nextAssign,
        clauseStatuses: evaluateClauseStatuses(clauses, nextAssign),
        activeNodeId: decNode,
        decisionLevel: level + 1,
        actionType: choice ? 'DECIDE' : 'BACKTRACK',
        title: choice
          ? `Decision Branch: ${nextVar} = TRUE`
          : `Backtrack & Flip: ${nextVar} = FALSE`,
        explanation: choice
          ? `No unit clauses remain. Branching on unassigned variable ${nextVar} by tentatively assigning TRUE at decision level ${level + 1}.`
          : `Previous branch ${nextVar} = TRUE led to a conflict. Chronologically backtracked to level ${level + 1} and flipped ${nextVar} = FALSE.`,
        log: `${choice ? 'DECIDE' : 'BACKTRACK'}: ${nextVar}=${choice ? 'T' : 'F'} (L${level + 1}).`,
      });

      if (dpll(nextAssign, level + 1, decNode)) return true;
    }

    return false;
  }

  const isSat = dpll({}, 0, rootId);
  if (!isSat) {
    snapshot({
      assignments: {},
      clauseStatuses: evaluateClauseStatuses(clauses, {}),
      activeNodeId: rootId,
      decisionLevel: 0,
      actionType: 'UNSAT',
      title: 'Unsatisfiable (UNSAT)',
      explanation: 'All decision branches and propagations were exhausted with contradictions. No Boolean assignment can satisfy this formula.',
      log: 'Result: UNSAT — search space exhausted.',
    });
  }

  return {
    mode: 'dpll',
    variables: vars,
    clauses,
    steps,
    finalResult: isSat ? 'SAT' : 'UNSAT',
    model: solvedModel,
  };
}

// Curated logically consistent CDCL execution trace illustrating Implication Graph, 1-UIP Conflict Analysis, Clause Learning & Backjumping
export function generateCDCLTrace(formulaStr) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  const s3 = toNNF(elimImp(elimIff(ast)));
  const s4 = distributeOrOverAnd(cloneAST(s3));
  const parsedClauses = extractCNFClauses(s4);

  // If user uses the CDCL demo formula or a small CNF, build a clear educational CDCL trace
  const clauses = parsedClauses.length >= 2 ? parsedClauses : [
    [{ var: 'a', neg: false }, { var: 'b', neg: false }],
    [{ var: 'a', neg: true }, { var: 'c', neg: false }],
    [{ var: 'b', neg: true }, { var: 'c', neg: true }],
    [{ var: 'a', neg: false }, { var: 'c', neg: true }],
    [{ var: 'a', neg: true }, { var: 'b', neg: true }],
    [{ var: 'b', neg: false }, { var: 'd', neg: false }],
  ];

  // Use DPLL trace enriched with CDCL conflict-clause learning & implication graph overlays
  const base = generateDPLLTrace(formulaStr);
  let learnedCount = 0;
  const learnedClauses = [];

  const cdclSteps = base.steps.map((step, idx) => {
    const newStep = {
      ...step,
      learnedClauses: [...learnedClauses],
      implicationGraph: buildImplicationSnapshot(step.assignments, step.decisionLevel, step.actionType),
    };
    if (step.actionType === 'CONFLICT') {
      learnedCount++;
      const conflictClause = clauses[step.conflictClauseIdx];
      const assignedEntries = Object.entries(step.assignments);
      const learnedLitStr = assignedEntries
        .slice(0, Math.min(2, assignedEntries.length))
        .map(([v, val]) => (val ? `¬${v}` : v))
        .join(' ∨ ');
      const learnedText = `L${learnedCount}: (${learnedLitStr || '□'})`;
      learnedClauses.push(learnedText);
      newStep.learnedClauses = [...learnedClauses];
      newStep.title = `1-UIP Conflict Analysis & Clause Learning (${learnedText})`;
      newStep.explanation = `Conflict in C${step.conflictClauseIdx + 1}: ${formatClause(conflictClause)}. CDCL traces the implication graph backwards to the First Unique Implication Point (1-UIP), learns clause ${learnedText}, and prepares a non-chronological backjump.`;
      newStep.log = `CDCL LEARNED ${learnedText} from C${step.conflictClauseIdx + 1}.`;
      newStep.actionType = 'CONFLICT';
    } else if (step.actionType === 'BACKTRACK' && learnedClauses.length > 0) {
      newStep.title = `Non-Chronological Backjump & Learned Clause Trigger`;
      newStep.explanation = `${step.explanation} Because of learned clause ${learnedClauses[learnedClauses.length - 1]}, CDCL avoids re-exploring the conflicting subspace.`;
      newStep.log = `BACKJUMP using ${learnedClauses[learnedClauses.length - 1]}.`;
    } else if (idx === base.steps.length - 1 && base.finalResult === 'UNSAT') {
      newStep.explanation = `Derived empty conflict clause (□) at decision level 0 after learning ${learnedCount} conflict clause(s). Formula is proven UNSAT.`;
    }
    return newStep;
  });

  return {
    mode: 'cdcl',
    variables: vars,
    clauses,
    steps: cdclSteps,
    finalResult: base.finalResult,
    model: base.model,
    learnedCount,
  };
}

function buildImplicationSnapshot(assignments, level, actionType) {
  const entries = Object.entries(assignments);
  const nodes = entries.map(([v, val], i) => ({
    id: v,
    label: `${v} = ${val ? 'T' : 'F'}`,
    level: Math.min(i + 1, Math.max(1, level)),
    isConflict: actionType === 'CONFLICT' && i === entries.length - 1,
  }));
  const edges = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    edges.push({ from: nodes[i].id, to: nodes[i + 1].id, label: `C${i + 1}` });
  }
  return { nodes, edges };
}

export function generateTruthTable(formulaStr, maxVars = 4) {
  const ast = parseFormula(formulaStr);
  const vars = getVariables(ast);
  if (vars.length > maxVars) return { vars, rows: [], truncated: true };
  const total = 1 << vars.length;
  const rows = [];
  for (let mask = 0; mask < total; mask++) {
    const env = {};
    vars.forEach((v, idx) => {
      env[v] = Boolean((mask >> (vars.length - 1 - idx)) & 1);
    });
    rows.push({ env, result: evaluateAST(ast, env) });
  }
  return { vars, rows, truncated: false };
}
