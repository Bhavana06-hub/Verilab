import { parseFormula, getVariables, evaluateAST } from './logicEngine.js';

export const BDD_EXAMPLES = [
  {
    id: 'majority',
    label: 'Majority of 3 (a, b, c)',
    formula: '(a ∧ b) ∨ (b ∧ c) ∨ (a ∧ c)',
    description: 'Classic ROBDD reduction from 15 tree nodes to 6 canonical nodes',
  },
  {
    id: 'mux',
    label: '2:1 Multiplexer',
    formula: '(¬s ∧ a) ∨ (s ∧ b)',
    description: 'Dramatically sensitive to variable ordering (s first vs s last)',
  },
  {
    id: 'xor3',
    label: '3-Input Parity (XOR)',
    formula: '(a ∧ ¬b ∧ ¬c) ∨ (¬a ∧ b ∧ ¬c) ∨ (¬a ∧ ¬b ∧ c) ∨ (a ∧ b ∧ c)',
    description: 'Symmetric function illustrating diamond-shaped ROBDD merging',
  },
  {
    id: 'redundant',
    label: 'Redundant Variable',
    formula: '(a ∧ b) ∨ (a ∧ ¬b) ∨ c',
    description: 'Shows redundant node elimination removing variable b completely',
  },
];

// Build full Shannon-expanded BDD and apply Reduction Stages 0..3
export function buildBDDSystem(formulaStr, customOrder = null) {
  const ast = parseFormula(formulaStr);
  const parsedVars = getVariables(ast).slice(0, 4); // Cap at 4 vars for crisp visualization
  const ordering =
    customOrder && customOrder.length === parsedVars.length
      ? customOrder
      : parsedVars;

  // Stage 0: Full binary decision tree via Shannon expansion
  let rawCounter = 0;
  const rawNodes = [];
  function expand(level, env) {
    if (level === ordering.length) {
      const val = evaluateAST(ast, env) ? 1 : 0;
      const id = `raw_${rawCounter++}`;
      rawNodes.push({ id, type: 'terminal', value: val, level, label: String(val) });
      return id;
    }
    const variable = ordering[level];
    const id = `raw_${rawCounter++}`;
    const low = expand(level + 1, { ...env, [variable]: false });
    const high = expand(level + 1, { ...env, [variable]: true });
    rawNodes.push({ id, type: 'internal', var: variable, level, low, high, label: variable });
    return id;
  }
  const rawRoot = expand(0, {});

  // Stage 1: Merge terminal nodes (all 0s -> T0, all 1s -> T1)
  const s1Nodes = [];
  const s1Map = new Map();
  const s1Remap = new Map();
  s1Nodes.push({ id: 'T0', type: 'terminal', value: 0, level: ordering.length, label: '0' });
  s1Nodes.push({ id: 'T1', type: 'terminal', value: 1, level: ordering.length, label: '1' });

  for (const n of rawNodes) {
    if (n.type === 'terminal') {
      s1Remap.set(n.id, n.value === 0 ? 'T0' : 'T1');
    } else {
      const copy = { ...n, id: `s1_${n.id}` };
      s1Remap.set(n.id, copy.id);
      s1Map.set(copy.id, copy);
    }
  }
  for (const copy of s1Map.values()) {
    copy.low = s1Remap.get(copy.low);
    copy.high = s1Remap.get(copy.high);
    s1Nodes.push(copy);
  }
  const s1Root = s1Remap.get(rawRoot);

  // Helper to apply Elimination + Isomorphic Merging cleanly bottom-up (Full ROBDD)
  function buildReduced(eliminateRedundant, mergeIsomorphic) {
    const nodes = [
      { id: 'T0', type: 'terminal', value: 0, level: ordering.length, label: '0' },
      { id: 'T1', type: 'terminal', value: 1, level: ordering.length, label: '1' },
    ];
    const uniqueTable = new Map();
    let count = 0;
    let eliminatedCount = 0;
    let mergedCount = 0;

    function buildRec(level, env) {
      if (level === ordering.length) {
        return evaluateAST(ast, env) ? 'T1' : 'T0';
      }
      const variable = ordering[level];
      const low = buildRec(level + 1, { ...env, [variable]: false });
      const high = buildRec(level + 1, { ...env, [variable]: true });

      if (eliminateRedundant && low === high) {
        eliminatedCount++;
        return low;
      }

      if (mergeIsomorphic) {
        const key = `${variable}|${low}|${high}`;
        if (uniqueTable.has(key)) {
          mergedCount++;
          return uniqueTable.get(key);
        }
        const id = `r_${count++}`;
        const node = { id, type: 'internal', var: variable, level, low, high, label: variable };
        nodes.push(node);
        uniqueTable.set(key, id);
        return id;
      }

      const id = `e_${count++}`;
      nodes.push({ id, type: 'internal', var: variable, level, low, high, label: variable });
      return id;
    }

    const root = buildRec(0, {});
    return { root, nodes, eliminatedCount, mergedCount };
  }

  const s2 = buildReduced(true, false);
  const s3 = buildReduced(true, true);

  // Compute Shannon expansion cofactors at root variable
  const topVar = ordering[0] || 'x';
  const lowCofactor = ordering.length > 0 ? cofactorSummary(ast, topVar, false) : '';
  const highCofactor = ordering.length > 0 ? cofactorSummary(ast, topVar, true) : '';

  const stages = [
    {
      id: 0,
      key: 'bdd',
      name: 'Full Shannon BDD',
      shortName: 'Full Tree',
      nodes: rawNodes,
      root: rawRoot,
      description: 'Complete binary decision tree produced by Shannon expansion along the chosen variable ordering.',
      stats: { total: rawNodes.length, internal: rawNodes.filter((n) => n.type === 'internal').length, terminals: rawNodes.filter((n) => n.type === 'terminal').length },
    },
    {
      id: 1,
      key: 'terminals',
      name: 'Rule 1: Merge Terminals',
      shortName: 'Merge 0/1',
      nodes: s1Nodes,
      root: s1Root,
      description: 'All duplicate 0-leaves are merged into a single terminal [0], and all 1-leaves into a single terminal [1].',
      stats: { total: s1Nodes.length, internal: s1Nodes.filter((n) => n.type === 'internal').length, terminals: 2 },
    },
    {
      id: 2,
      key: 'redundant',
      name: 'Rule 2: Eliminate Redundant',
      shortName: 'Elim. Redundant',
      nodes: s2.nodes,
      root: s2.root,
      description: `Removed ${s2.eliminatedCount} redundant decision node(s) where both low (0) and high (1) branches point to the exact same child.`,
      stats: { total: s2.nodes.length, internal: s2.nodes.filter((n) => n.type === 'internal').length, terminals: 2 },
    },
    {
      id: 3,
      key: 'robdd',
      name: 'Rule 3: Canonical ROBDD',
      shortName: 'ROBDD',
      nodes: s3.nodes,
      root: s3.root,
      description: `Merged ${s3.mergedCount} isomorphic subtree(s) sharing identical (variable, low, high) triples. Result is canonical for ordering [${ordering.join(', ')}].`,
      stats: { total: s3.nodes.length, internal: s3.nodes.filter((n) => n.type === 'internal').length, terminals: 2 },
    },
  ];

  // Filter out unreachable terminals if function is constant
  const chartData = stages.map((st) => ({
    stage: st.shortName,
    nodes: st.stats.total,
    internal: st.stats.internal,
  }));

  return {
    ordering,
    stages,
    chartData,
    reductionPct: rawNodes.length > 0 ? Math.round(((rawNodes.length - s3.nodes.length) / rawNodes.length) * 100) : 0,
    shannon: { topVar, lowCofactor, highCofactor },
    ast,
    evaluate: (env) => evaluateAST(ast, env),
  };
}

function cofactorSummary(ast, variable, val) {
  const vars = getVariables(ast).filter((v) => v !== variable);
  if (vars.length === 0) return evaluateAST(ast, { [variable]: val }) ? '1' : '0';
  let trueCount = 0;
  const total = 1 << vars.length;
  for (let m = 0; m < total; m++) {
    const env = { [variable]: val };
    vars.forEach((v, i) => (env[v] = Boolean((m >> i) & 1)));
    if (evaluateAST(ast, env)) trueCount++;
  }
  if (trueCount === 0) return '0 (Const FALSE)';
  if (trueCount === total) return '1 (Const TRUE)';
  return `True on ${trueCount}/${total} assignments`;
}

// Compute active path & active edges under a variable assignment
export function traceBDDPath(stage, assignment) {
  const nodeMap = new Map(stage.nodes.map((n) => [n.id, n]));
  const activeNodes = new Set();
  const activeEdges = new Set();
  let cur = stage.root;
  const trace = [];

  while (cur) {
    activeNodes.add(cur);
    const node = nodeMap.get(cur);
    if (!node || node.type === 'terminal') {
      trace.push({ node: cur, label: `Terminal ${node?.label ?? '?'}`, value: node?.value });
      break;
    }
    const chosen = Boolean(assignment[node.var]);
    const next = chosen ? node.high : node.low;
    activeEdges.add(`${cur}->${next}:${chosen ? '1' : '0'}`);
    trace.push({ node: cur, var: node.var, branch: chosen ? 1 : 0, next });
    cur = next;
  }

  return { activeNodes, activeEdges, trace, result: nodeMap.get(cur)?.value ?? 0 };
}

// Convert a stage into neatly layered React Flow nodes & edges
export function layoutBDDForFlow(stage, activeInfo, ordering) {
  const levels = new Map();
  for (const n of stage.nodes) {
    if (!levels.has(n.level)) levels.set(n.level, []);
    levels.get(n.level).push(n);
  }

  const xSpacing = 120;
  const ySpacing = 98;
  const flowNodes = [];
  const flowEdges = [];

  // Keep levels sorted
  const sortedLevels = Array.from(levels.keys()).sort((a, b) => a - b);
  const maxCols = Math.max(...Array.from(levels.values()).map((arr) => arr.length), 1);
  const centerWidth = Math.max(maxCols * xSpacing, 420);

  for (const lvl of sortedLevels) {
    const row = levels.get(lvl);
    const step = row.length === 1 ? 0 : Math.min(xSpacing, (centerWidth - 60) / Math.max(row.length - 1, 1));
    const startX = row.length === 1 ? centerWidth / 2 : (centerWidth - step * (row.length - 1)) / 2;

    row.forEach((n, idx) => {
      const isActive = activeInfo.activeNodes.has(n.id);
      flowNodes.push({
        id: n.id,
        type: n.type === 'terminal' ? 'bddTerminal' : 'bddDecision',
        position: { x: startX + idx * step, y: 24 + lvl * ySpacing },
        data: {
          label: n.label,
          value: n.value,
          isActive,
          isRoot: n.id === stage.root,
          levelName: n.type === 'terminal' ? 'Output' : ordering[n.level] || n.var,
        },
        draggable: true,
      });

      if (n.type === 'internal') {
        const lowKey = `${n.id}->${n.low}:0`;
        const highKey = `${n.id}->${n.high}:1`;
        const lowActive = activeInfo.activeEdges.has(lowKey);
        const highActive = activeInfo.activeEdges.has(highKey);

        flowEdges.push({
          id: `${n.id}-low-${n.low}`,
          source: n.id,
          target: n.low,
          type: 'smoothstep',
          animated: lowActive,
          label: '0',
          labelStyle: { fill: lowActive ? '#4ade80' : '#f87171', fontSize: 10, fontWeight: 700 },
          labelBgStyle: { fill: '#0b111e', fillOpacity: 0.9 },
          style: {
            stroke: lowActive ? '#22c55e' : '#ef4444',
            strokeWidth: lowActive ? 2.6 : 1.4,
            strokeDasharray: '5 4',
            opacity: lowActive ? 1 : 0.6,
          },
        });

        flowEdges.push({
          id: `${n.id}-high-${n.high}`,
          source: n.id,
          target: n.high,
          type: 'smoothstep',
          animated: highActive,
          label: '1',
          labelStyle: { fill: highActive ? '#4ade80' : '#94a3b8', fontSize: 10, fontWeight: 700 },
          labelBgStyle: { fill: '#0b111e', fillOpacity: 0.9 },
          style: {
            stroke: highActive ? '#22c55e' : '#64748b',
            strokeWidth: highActive ? 2.6 : 1.5,
            opacity: highActive ? 1 : 0.72,
          },
        });
      }
    });
  }

  return { flowNodes, flowEdges };
}
