import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Table2,
  GitMerge,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import ExecutionControls from '../components/ExecutionControls.jsx';
import ResultBanner from '../components/ResultBanner.jsx';
import {
  LOGIC_EXAMPLES,
  parseFormula,
  getVariables,
  generateCNFSteps,
  generateDNFSteps,
  generateTseitinSteps,
  generateDPLLTrace,
  generateCDCLTrace,
  generateTruthTable,
  formatClause,
} from '../engine/logicEngine.js';

const ALGO_OPTIONS = [
  { id: 'cnf', label: 'CNF Conversion', group: 'Normal Forms', badge: 'Exact' },
  { id: 'dnf', label: 'DNF Conversion', group: 'Normal Forms', badge: 'Exact' },
  { id: 'tseitin', label: 'Tseitin Transformation', group: 'Normal Forms', badge: 'Exact' },
  { id: 'dpll', label: 'DPLL SAT Solver', group: 'SAT Solvers', badge: 'Exact' },
  { id: 'cdcl', label: 'CDCL SAT Solver', group: 'SAT Solvers', badge: 'Guided Sim' },
];

const SYMBOLS = ['∧', '∨', '¬', '→', '↔', '(', ')'];

function SearchTreeSVG({ nodes, edges, activeNodeId }) {
  if (!nodes || nodes.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs vl-text-muted">
        Click Run Algorithm to generate the DPLL/CDCL search tree.
      </div>
    );
  }

  // Compute tidy layered tree positions
  const byLevel = new Map();
  nodes.forEach((n) => {
    const lvl = n.level || 0;
    if (!byLevel.has(lvl)) byLevel.set(lvl, []);
    byLevel.get(lvl).push(n);
  });

  const maxLvl = Math.max(...Array.from(byLevel.keys()), 0);
  const maxWidthCount = Math.max(...Array.from(byLevel.values()).map((a) => a.length), 1);
  const width = Math.max(540, maxWidthCount * 112);
  const height = Math.max(250, (maxLvl + 1) * 76 + 44);

  const pos = new Map();
  Array.from(byLevel.entries()).forEach(([lvl, arr]) => {
    const gap = width / (arr.length + 1);
    arr.forEach((node, i) => {
      pos.set(node.id, { x: gap * (i + 1), y: 38 + lvl * 74 });
    });
  });

  const getNodeColor = (status, isActive) => {
    if (status === 'conflict') return { fill: '#45121d', stroke: '#f43f5e', text: '#fda4af' };
    if (status === 'sat') return { fill: '#0d3326', stroke: '#10b981', text: '#6ee7b7' };
    if (status === 'bcp') return { fill: '#0f2847', stroke: '#38bdf8', text: '#bae6fd' };
    if (status === 'decision') return { fill: '#1e1b4b', stroke: '#818cf8', text: '#c7d2fe' };
    return { fill: '#172033', stroke: isActive ? '#22d3ee' : '#475569', text: '#e2e8f0' };
  };

  // Highlight path from activeNodeId up to root
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const activePath = new Set();
  let cur = activeNodeId;
  while (cur && nodeMap.has(cur)) {
    activePath.add(cur);
    cur = nodeMap.get(cur).parentId;
  }

  return (
    <div className="w-full overflow-x-auto vl-grid-bg rounded-xl border vl-border">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[460px] h-auto max-h-[340px]">
        <defs>
          <marker id="tree-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
          <marker id="tree-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
          </marker>
        </defs>

        {edges.map((e, idx) => {
          const p1 = pos.get(e.from);
          const p2 = pos.get(e.to);
          if (!p1 || !p2) return null;
          const onPath = activePath.has(e.from) && activePath.has(e.to);
          const stroke =
            e.status === 'conflict'
              ? '#f43f5e'
              : e.status === 'sat'
              ? '#10b981'
              : onPath
              ? '#22d3ee'
              : '#334155';
          return (
            <g key={idx}>
              <line
                x1={p1.x}
                y1={p1.y + 18}
                x2={p2.x}
                y2={p2.y - 18}
                stroke={stroke}
                strokeWidth={onPath || e.status === 'conflict' || e.status === 'sat' ? 2.4 : 1.4}
                markerEnd={onPath ? 'url(#tree-arrow-active)' : 'url(#tree-arrow)'}
              />
              {e.label && (
                <text
                  x={(p1.x + p2.x) / 2 + (p1.x > p2.x ? -16 : 16)}
                  y={(p1.y + p2.y) / 2}
                  textAnchor="middle"
                  fill={onPath ? '#67e8f9' : '#64748b'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {e.label}
                </text>
              )}
            </g>
          );
        })}

        {nodes.map((n) => {
          const p = pos.get(n.id);
          if (!p) return null;
          const isActive = n.id === activeNodeId;
          const colors = getNodeColor(n.status, isActive);
          return (
            <g key={n.id} transform={`translate(${p.x}, ${p.y})`}>
              {isActive && (
                <rect
                  x="-46"
                  y="-22"
                  width="92"
                  height="44"
                  rx="11"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2"
                  opacity="0.7"
                />
              )}
              <rect
                x="-42"
                y="-18"
                width="84"
                height="36"
                rx="8"
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={isActive ? 2.2 : 1.5}
              />
              <text
                y="-2"
                textAnchor="middle"
                fill={colors.text}
                fontSize="10.5"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {n.label}
              </text>
              <text
                y="11"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="8.5"
                fontFamily="Inter, sans-serif"
              >
                {n.sublabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function LogicSatModule({
  defaultAlgo = 'dpll',
  preset = null,
  onClearPreset,
  defaultSpeed = 900,
  showHints = true,
  onRecordRun,
  onNotify,
}) {
  const initialFormula =
    preset?.formula ||
    (defaultAlgo === 'cnf'
      ? '(p → q) ↔ (¬r ∨ s)'
      : defaultAlgo === 'dnf'
      ? '(a ∨ b) ∧ (c ∨ ¬d)'
      : defaultAlgo === 'tseitin'
      ? '((a ∧ b) ∨ (¬c ∧ d)) → (e ∧ ¬f)'
      : '(p ∨ q) ∧ (¬p ∨ r) ∧ (¬q ∨ ¬r) ∧ (p ∨ ¬r)');

  const [formula, setFormula] = useState(initialFormula);
  const [algo, setAlgo] = useState(preset?.algo || defaultAlgo);
  const [trace, setTrace] = useState(null);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [showTruthTable, setShowTruthTable] = useState(false);
  const [logExpanded, setLogExpanded] = useState(true);
  const inputRef = useRef(null);

  // Sync when navigating between Propositional Logic & SAT Solver sidebar items or Quick Start
  useEffect(() => {
    if (preset?.formula) {
      setFormula(preset.formula);
      const nextAlgo = preset.algo || defaultAlgo;
      setAlgo(nextAlgo);
      executeAlgorithm(preset.formula, nextAlgo, false);
      onClearPreset?.();
    } else if (defaultAlgo && !['cnf', 'dnf', 'tseitin', 'dpll', 'cdcl'].includes(algo)) {
      setAlgo(defaultAlgo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  // Run automatically on initial mount so the workspace opens populated & lively
  useEffect(() => {
    executeAlgorithm(initialFormula, preset?.algo || defaultAlgo, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || !trace) return;
    if (currentStep >= trace.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStep((prev) => Math.min(prev + 1, trace.steps.length - 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, trace, speed]);

  // Live syntax check + variables
  const parsePreview = useMemo(() => {
    try {
      const ast = parseFormula(formula);
      const vars = getVariables(ast);
      return { valid: true, vars, error: '' };
    } catch (e) {
      return { valid: false, vars: [], error: e.message };
    }
  }, [formula]);

  const truthTable = useMemo(() => {
    if (!showTruthTable || !parsePreview.valid) return null;
    try {
      return generateTruthTable(formula, 4);
    } catch {
      return null;
    }
  }, [showTruthTable, formula, parsePreview.valid]);

  function executeAlgorithm(targetFormula = formula, targetAlgo = algo, silent = false) {
    setError('');
    setIsPlaying(false);
    try {
      let result;
      if (targetAlgo === 'cnf') result = generateCNFSteps(targetFormula);
      else if (targetAlgo === 'dnf') result = generateDNFSteps(targetFormula);
      else if (targetAlgo === 'tseitin') result = generateTseitinSteps(targetFormula);
      else if (targetAlgo === 'cdcl') result = generateCDCLTrace(targetFormula);
      else result = generateDPLLTrace(targetFormula);

      setTrace(result);
      setCurrentStep(0);

      if (!silent) {
        const algoLabel = ALGO_OPTIONS.find((a) => a.id === targetAlgo)?.label || targetAlgo;
        onRecordRun?.({
          moduleId: ['cnf', 'dnf', 'tseitin'].includes(targetAlgo) ? 'logic' : 'sat',
          name: algoLabel,
          detail: result.finalResult,
        });
        onNotify?.({
          type: result.finalResult === 'UNSAT' ? 'error' : 'success',
          title: `${algoLabel} Ready`,
          message: `Generated ${result.steps.length} interactive execution step(s) — Result: ${result.finalResult}.`,
        });
      }
    } catch (err) {
      setError(err.message);
      setTrace(null);
      if (!silent) {
        onNotify?.({ type: 'error', title: 'Parse Error', message: err.message });
      }
    }
  }

  function insertSymbol(sym) {
    const el = inputRef.current;
    if (!el) {
      setFormula((f) => f + sym);
      return;
    }
    const start = el.selectionStart ?? formula.length;
    const end = el.selectionEnd ?? formula.length;
    const spaced = ['∧', '∨', '→', '↔'].includes(sym) ? ` ${sym} ` : sym;
    const next = formula.slice(0, start) + spaced + formula.slice(end);
    setFormula(next);
    setTimeout(() => {
      el.focus();
      const pos = start + spaced.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  }

  const activeStep = trace?.steps?.[currentStep] || null;
  const isSATMode = algo === 'dpll' || algo === 'cdcl';
  const algoMeta = ALGO_OPTIONS.find((a) => a.id === algo);

  const satBannerStatus =
    trace?.finalResult === 'SAT'
      ? 'success'
      : trace?.finalResult === 'UNSAT'
      ? 'error'
      : 'info';

  return (
    <div className="space-y-4 pb-8">
      {/* Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">
              {isSATMode ? 'SAT Solver Workbench' : 'Propositional Logic Workbench'}
            </h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
              {algoMeta?.label}
            </span>
            <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-slate-500/15 vl-text-secondary border vl-border">
              {algoMeta?.badge}
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Parse formulas, transform to CNF / DNF / Tseitin clauses, and step through DPLL &amp; CDCL decision search trees.
          </p>
        </div>

        {/* Quick Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 vl-card rounded-lg p-1">
          {ALGO_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setAlgo(opt.id);
                executeAlgorithm(formula, opt.id, true);
              }}
              className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                algo === opt.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'vl-text-secondary hover:bg-slate-500/10 hover:text-slate-100'
              }`}
            >
              {opt.id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Execution Controls */}
      <ExecutionControls
        currentStep={currentStep}
        totalSteps={trace?.steps?.length || 0}
        isPlaying={isPlaying}
        speed={speed}
        onPlayToggle={() => {
          if (trace && currentStep >= trace.steps.length - 1) setCurrentStep(0);
          setIsPlaying((p) => !p);
        }}
        onPrev={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.max(0, p - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.min((trace?.steps?.length || 1) - 1, p + 1));
        }}
        onReset={() => {
          setIsPlaying(false);
          setCurrentStep(0);
        }}
        onSeek={(idx) => {
          setIsPlaying(false);
          setCurrentStep(idx);
        }}
        onSpeedChange={setSpeed}
      />

      {/* THREE-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL – Formula Input */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                1. Formula Input
              </h2>
              <span
                className={`text-[10px] font-mono-code px-1.5 py-0.5 rounded border ${
                  parsePreview.valid
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                    : 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                }`}
              >
                {parsePreview.valid ? 'Valid' : 'Syntax Err'}
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-medium vl-text-secondary block">
                Logical Expression
              </label>
              <textarea
                ref={inputRef}
                rows={3}
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="e.g. (p ∨ q) ∧ (¬p ∨ r)"
                className="w-full vl-input rounded-lg px-3 py-2 text-xs font-mono-code leading-relaxed resize-none"
              />
              {/* Symbol Toolbar */}
              <div className="flex flex-wrap gap-1">
                {SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => insertSymbol(sym)}
                    className="px-2 py-1 rounded-md vl-card-elevated border vl-border text-xs font-mono-code hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
                    title={`Insert ${sym}`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
              {showHints && (
                <p className="text-[10.5px] vl-text-muted leading-snug">
                  Also accepts ASCII: <code className="text-cyan-400">&amp;</code>, <code className="text-cyan-400">|</code>, <code className="text-cyan-400">!</code>, <code className="text-cyan-400">-&gt;</code>, <code className="text-cyan-400">&lt;-&gt;</code>
                </p>
              )}
              {(error || !parsePreview.valid) && (
                <div className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
                  {error || parsePreview.error}
                </div>
              )}
            </div>

            {/* Algorithm Select */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium vl-text-secondary block">
                Algorithm
              </label>
              <select
                value={algo}
                onChange={(e) => {
                  const next = e.target.value;
                  setAlgo(next);
                  executeAlgorithm(formula, next, true);
                }}
                className="w-full vl-input rounded-lg px-2.5 py-2 text-xs cursor-pointer"
              >
                {ALGO_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.badge})
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => executeAlgorithm(formula, algo, false)}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                Run Algorithm
              </button>
              <button
                onClick={() => {
                  setFormula(initialFormula);
                  setIsPlaying(false);
                  executeAlgorithm(initialFormula, algo, true);
                }}
                className="px-3 py-2 rounded-lg border vl-border text-xs font-medium vl-text-secondary hover:text-cyan-300 hover:bg-slate-500/10 transition-colors"
                title="Reset formula"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Variable Information */}
            <div className="pt-3 border-t vl-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium vl-text-secondary">
                  Detected Variables ({parsePreview.vars.length})
                </span>
                {parsePreview.vars.length > 0 && parsePreview.vars.length <= 4 && (
                  <button
                    onClick={() => setShowTruthTable((v) => !v)}
                    className="flex items-center gap-1 text-[10.5px] text-cyan-400 hover:underline"
                  >
                    <Table2 className="w-3 h-3" />
                    {showTruthTable ? 'Hide' : 'Truth Table'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {parsePreview.vars.length === 0 ? (
                  <span className="text-[11px] vl-text-muted">None detected</span>
                ) : (
                  parsePreview.vars.map((v) => (
                    <span
                      key={v}
                      className="text-xs font-mono-code px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/25"
                    >
                      {v}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Optional Truth Table */}
            {showTruthTable && truthTable && !truthTable.truncated && (
              <div className="max-h-48 overflow-y-auto rounded-lg border vl-border">
                <table className="w-full text-[10.5px] font-mono-code">
                  <thead className="vl-card-elevated sticky top-0">
                    <tr>
                      {truthTable.vars.map((v) => (
                        <th key={v} className="py-1 px-1.5 text-center border-b vl-border">
                          {v}
                        </th>
                      ))}
                      <th className="py-1 px-1.5 text-center border-b vl-border text-cyan-400">
                        Out
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {truthTable.rows.map((r, i) => (
                      <tr key={i} className="border-b vl-border last:border-b-0">
                        {truthTable.vars.map((v) => (
                          <td key={v} className="py-0.5 px-1.5 text-center vl-text-secondary">
                            {r.env[v] ? '1' : '0'}
                          </td>
                        ))}
                        <td
                          className={`py-0.5 px-1.5 text-center font-semibold ${
                            r.result ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {r.result ? '1' : '0'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Example Formulas */}
            <div className="pt-3 border-t vl-border space-y-2">
              <div className="text-[11px] font-medium vl-text-secondary flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Example Formulas
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                {LOGIC_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => {
                      setFormula(ex.formula);
                      const nextAlgo = ex.algoHint || algo;
                      setAlgo(nextAlgo);
                      executeAlgorithm(ex.formula, nextAlgo, false);
                    }}
                    className="w-full text-left p-2 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold">{ex.label}</span>
                      <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-slate-500/15 vl-text-muted uppercase">
                        {ex.algoHint}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-mono-code text-cyan-300/90 truncate mt-0.5">
                      {ex.formula}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CENTRE PANEL – Visualization */}
        <div className="xl:col-span-6 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4 min-h-[540px]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Interactive Visualization
              </h2>
              {activeStep && (
                <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/25">
                  {activeStep.actionType || activeStep.rule}
                </span>
              )}
            </div>

            {!trace || !activeStep ? (
              <div className="h-72 flex items-center justify-center text-xs vl-text-muted border border-dashed vl-border rounded-xl">
                Enter a formula and click Run Algorithm to begin.
              </div>
            ) : isSATMode ? (
              <div className="space-y-4">
                {/* Decision & Clause Status Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-2.5 rounded-lg vl-card-elevated border vl-border">
                    <div className="text-[10px] vl-text-muted uppercase">Decision Level</div>
                    <div className="text-sm font-mono-code font-bold text-cyan-400">
                      L{activeStep.decisionLevel ?? 0}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg vl-card-elevated border vl-border">
                    <div className="text-[10px] vl-text-muted uppercase">Clauses Sat</div>
                    <div className="text-sm font-mono-code font-bold text-emerald-400">
                      {(activeStep.clauseStatuses || []).filter((c) => c.status === 'SAT').length} / {trace.clauses.length}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg vl-card-elevated border vl-border">
                    <div className="text-[10px] vl-text-muted uppercase">
                      {algo === 'cdcl' ? 'Learned Clauses' : 'Conflicts Seen'}
                    </div>
                    <div className="text-sm font-mono-code font-bold text-amber-400">
                      {algo === 'cdcl'
                        ? (activeStep.learnedClauses || []).length
                        : (activeStep.treeNodes || []).filter((n) => n.status === 'conflict').length}
                    </div>
                  </div>
                </div>

                {/* Live Clauses View */}
                <div className="space-y-2">
                  <div className="text-[11px] font-medium vl-text-secondary flex items-center justify-between">
                    <span>CNF Clause Set</span>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-emerald-400">● SAT</span>
                      <span className="text-sky-400">● UNIT (BCP)</span>
                      <span className="text-rose-400">● CONFLICT</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {trace.clauses.map((clause, idx) => {
                      const st = activeStep.clauseStatuses?.[idx]?.status || 'UNRESOLVED';
                      const clsStyle =
                        st === 'SAT'
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : st === 'UNIT'
                          ? 'border-sky-500/50 bg-sky-500/15 ring-1 ring-sky-400/30'
                          : st === 'CONFLICT'
                          ? 'border-rose-500/60 bg-rose-500/15 ring-1 ring-rose-500/40'
                          : 'vl-card-elevated vl-border';
                      const badgeStyle =
                        st === 'SAT'
                          ? 'text-emerald-300 bg-emerald-500/20'
                          : st === 'UNIT'
                          ? 'text-sky-300 bg-sky-500/20'
                          : st === 'CONFLICT'
                          ? 'text-rose-300 bg-rose-500/25'
                          : 'vl-text-muted bg-slate-500/15';

                      return (
                        <div
                          key={idx}
                          className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-all ${clsStyle}`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0 font-mono-code text-xs">
                            <span className="text-[10px] vl-text-muted shrink-0">C{idx + 1}:</span>
                            <span className="truncate">
                              {clause.map((lit, lIdx) => {
                                const val = activeStep.assignments?.[lit.var];
                                const litTrue = val !== undefined ? (lit.neg ? !val : val) : null;
                                return (
                                  <span key={lIdx}>
                                    <span
                                      className={
                                        litTrue === true
                                          ? 'text-emerald-300 font-bold'
                                          : litTrue === false
                                          ? 'text-rose-400/80 line-through'
                                          : 'text-slate-100'
                                      }
                                    >
                                      {lit.neg ? `¬${lit.var}` : lit.var}
                                    </span>
                                    {lIdx < clause.length - 1 && (
                                      <span className="vl-text-muted"> ∨ </span>
                                    )}
                                  </span>
                                );
                              })}
                            </span>
                          </div>
                          <span className={`text-[9.5px] font-mono-code px-1.5 py-0.5 rounded shrink-0 ${badgeStyle}`}>
                            {st}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CDCL Learned Clauses */}
                {algo === 'cdcl' && (
                  <div className="p-3 rounded-lg vl-card-elevated border border-amber-500/25 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                      <GitMerge className="w-3.5 h-3.5" />
                      Learned Conflict Clauses (1-UIP Implication Cut)
                    </div>
                    {(activeStep.learnedClauses || []).length === 0 ? (
                      <div className="text-[11px] vl-text-muted">
                        No conflicts learned yet. Advance to a conflict step to observe clause learning.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {activeStep.learnedClauses.map((lc, i) => (
                          <span
                            key={i}
                            className="text-xs font-mono-code px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/35"
                          >
                            {lc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Decision Search Tree SVG */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium vl-text-secondary flex items-center justify-between">
                    <span>{algo === 'cdcl' ? 'CDCL Search & Backjump Tree' : 'DPLL Decision & BCP Tree'}</span>
                    <span className="text-[10px] vl-text-muted font-mono-code">
                      {activeStep.treeNodes?.length || 0} node(s)
                    </span>
                  </div>
                  <SearchTreeSVG
                    nodes={activeStep.treeNodes}
                    edges={activeStep.treeEdges}
                    activeNodeId={activeStep.activeNodeId}
                  />
                </div>

                {/* CDCL Implication Chain */}
                {algo === 'cdcl' && activeStep.implicationGraph?.nodes?.length > 0 && (
                  <div className="p-3 rounded-lg vl-card-elevated border vl-border space-y-2">
                    <div className="text-[11px] font-medium vl-text-secondary">
                      Implication Graph Trail (Decision Levels)
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeStep.implicationGraph.nodes.map((n, i) => (
                        <React.Fragment key={n.id}>
                          <span
                            className={`text-[11px] font-mono-code px-2 py-1 rounded-md border ${
                              n.isConflict
                                ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                                : 'bg-blue-500/15 border-blue-500/35 text-blue-200'
                            }`}
                          >
                            {n.label} <span className="text-[9.5px] opacity-70">@L{n.level}</span>
                          </span>
                          {i < activeStep.implicationGraph.nodes.length - 1 && (
                            <span className="text-cyan-400 text-xs">→</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : algo === 'tseitin' ? (
              /* TSEITIN VISUALIZATION */
              <div className="space-y-4">
                <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25">
                  <div className="text-[10px] uppercase tracking-wider vl-text-muted mb-1">
                    Original Formula
                  </div>
                  <div className="text-sm font-mono-code text-cyan-300">{formula}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-medium vl-text-secondary">
                    Introduced Auxiliary Variables ({activeStep.auxVars?.length || 0})
                  </div>
                  {(activeStep.auxVars || []).length === 0 ? (
                    <div className="text-xs vl-text-muted p-4 rounded-lg border border-dashed vl-border text-center">
                      Click Next Step to introduce Tseitin gate variables bottom-up.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeStep.auxVars.map((av) => {
                        const isCur = av.name === activeStep.activeAux;
                        return (
                          <div
                            key={av.name}
                            className={`p-3 rounded-lg border transition-all ${
                              isCur
                                ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/30'
                                : 'vl-card-elevated vl-border'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-mono-code font-bold text-cyan-300">
                                {av.def}
                              </span>
                              <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                                {av.gate}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {av.clauses.map((c, ci) => (
                                <span
                                  key={ci}
                                  className="text-[10.5px] font-mono-code px-1.5 py-0.5 rounded bg-slate-900/60 border vl-border text-slate-200"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg vl-card-elevated border vl-border space-y-2">
                  <div className="text-[11px] font-medium vl-text-secondary">
                    Accumulated Equisatisfiable CNF Clauses ({activeStep.generatedClauses?.length || 0})
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {(activeStep.generatedClauses || []).map((c, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-mono-code px-2 py-1 rounded bg-slate-500/10 border vl-border text-emerald-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* CNF / DNF STEP-BY-STEP VISUALIZATION */
              <div className="space-y-3">
                <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25">
                  <div className="text-[10px] uppercase tracking-wider vl-text-muted mb-1">
                    Original Formula
                  </div>
                  <div className="text-sm font-mono-code text-cyan-300">{trace.steps[0].expression}</div>
                </div>

                <div className="space-y-2">
                  {trace.steps.map((st, idx) => {
                    const isCur = idx === currentStep;
                    const isPast = idx < currentStep;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setIsPlaying(false);
                          setCurrentStep(idx);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          isCur
                            ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/25'
                            : isPast
                            ? 'border-emerald-500/25 bg-emerald-500/[0.04] opacity-90'
                            : 'vl-card-elevated vl-border opacity-55 hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold flex items-center gap-2">
                            <span
                              className={`w-5 h-5 rounded-full text-[10px] font-mono-code flex items-center justify-center ${
                                isCur
                                  ? 'bg-cyan-500 text-slate-950 font-bold'
                                  : isPast
                                  ? 'bg-emerald-500/25 text-emerald-300'
                                  : 'bg-slate-600/40 vl-text-muted'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            {st.rule}
                          </span>
                          {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <div className="pl-7">
                          <div className="text-[10.5px] text-blue-300/90 font-mono-code mb-1">
                            Rule: {st.highlight}
                          </div>
                          <div className="text-xs font-mono-code p-2 rounded-lg bg-slate-950/50 border vl-border break-words">
                            {st.expression}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL – Execution Details */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              3. Execution Details
            </h2>

            {activeStep && (
              <>
                {/* Current step explanation */}
                <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-mono-code text-cyan-400">
                      STEP {currentStep + 1} OF {trace.steps.length}
                    </span>
                    {activeStep.actionType === 'CONFLICT' && (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                    {activeStep.actionType === 'SAT' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                  <div className="text-xs font-semibold">{activeStep.title || activeStep.rule}</div>
                  <p className="text-[11.5px] vl-text-secondary leading-relaxed">
                    {activeStep.explanation}
                  </p>
                </div>

                {/* Variable Assignments (for SAT) */}
                {isSATMode && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium vl-text-secondary">
                      Variable Assignments
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {trace.variables.map((v) => {
                        const val = activeStep.assignments?.[v];
                        return (
                          <div
                            key={v}
                            className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between font-mono-code text-xs ${
                              val === true
                                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                : val === false
                                ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                                : 'vl-card-elevated vl-border vl-text-muted'
                            }`}
                          >
                            <span>{v}</span>
                            <span className="font-bold">
                              {val === undefined ? '?' : val ? 'TRUE' : 'FALSE'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Clause summary bar */}
                {isSATMode && activeStep.clauseStatuses && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium vl-text-secondary">Clause Status</div>
                    <div className="flex h-2.5 rounded-full overflow-hidden bg-slate-800">
                      {activeStep.clauseStatuses.map((c, i) => (
                        <div
                          key={i}
                          title={`C${i + 1}: ${c.status}`}
                          className={`flex-1 border-r border-slate-950/60 last:border-r-0 ${
                            c.status === 'SAT'
                              ? 'bg-emerald-500'
                              : c.status === 'UNIT'
                              ? 'bg-sky-400'
                              : c.status === 'CONFLICT'
                              ? 'bg-rose-500'
                              : 'bg-slate-600/60'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] font-mono-code vl-text-muted">
                      <span>SAT: {activeStep.clauseStatuses.filter((c) => c.status === 'SAT').length}</span>
                      <span>UNIT: {activeStep.clauseStatuses.filter((c) => c.status === 'UNIT').length}</span>
                      <span>CONF: {activeStep.clauseStatuses.filter((c) => c.status === 'CONFLICT').length}</span>
                    </div>
                  </div>
                )}

                {/* Expandable Execution Log */}
                <div className="pt-2 border-t vl-border">
                  <button
                    onClick={() => setLogExpanded((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-semibold vl-text-secondary hover:text-cyan-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Execution Log ({currentStep + 1})
                    </span>
                    {logExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {logExpanded && (
                    <div className="mt-2 max-h-56 overflow-y-auto space-y-1 pr-0.5 font-mono-code text-[10.5px]">
                      {trace.steps.slice(0, currentStep + 1).map((st, idx) => (
                        <div
                          key={idx}
                          onClick={() => {
                            setIsPlaying(false);
                            setCurrentStep(idx);
                          }}
                          className={`px-2 py-1.5 rounded border cursor-pointer transition-colors ${
                            idx === currentStep
                              ? 'bg-cyan-500/15 border-cyan-500/35 text-cyan-200'
                              : 'vl-card-elevated vl-border vl-text-muted hover:text-slate-200'
                          }`}
                        >
                          <span className="opacity-60 mr-1.5">#{idx + 1}</span>
                          {st.log}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Final Result Mini Card */}
                <div className="pt-2 border-t vl-border">
                  <div className="text-[10.5px] uppercase tracking-wider vl-text-muted mb-1">
                    Final Result
                  </div>
                  <div
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono-code font-bold ${
                      trace.finalResult === 'UNSAT'
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {trace.finalResult === 'UNSAT' ? (
                      <XCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    <span className="truncate">{trace.finalResult}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Summary Banner */}
      {trace && (
        <ResultBanner
          status={satBannerStatus}
          badge={trace.finalResult}
          title={
            algo === 'dpll'
              ? trace.finalResult === 'SAT'
                ? 'Formula is Satisfiable (DPLL Proof)'
                : 'Formula is Unsatisfiable (DPLL Proof)'
              : algo === 'cdcl'
              ? `CDCL Guided Trace Complete — ${trace.finalResult}`
              : `${algoMeta?.label} Complete`
          }
          summary={
            isSATMode && trace.model
              ? `Witness model: ${Object.entries(trace.model)
                  .map(([k, v]) => `${k}=${v ? 'TRUE' : 'FALSE'}`)
                  .join(', ') || 'Any assignment'}`
              : algo === 'cdcl'
              ? 'Simulated 1-UIP conflict analysis overlay layered on the live DPLL search trace for educational demonstration.'
              : trace.finalExpression
              ? `Output: ${trace.finalExpression.slice(0, 140)}${trace.finalExpression.length > 140 ? '…' : ''}`
              : 'All steps generated successfully.'
          }
          metrics={[
            { label: 'Variables', value: String(trace.variables.length) },
            { label: 'Total Steps', value: String(trace.steps.length) },
            { label: 'Clauses', value: String(trace.clauses?.length ?? trace.terms?.length ?? 0) },
          ]}
        />
      )}
    </div>
  );
}
