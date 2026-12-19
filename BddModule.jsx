import React, { useState, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
} from '@xyflow/react';
import {
  ArrowUp,
  ArrowDown,
  Play,
  RotateCcw,
  Sparkles,
  GitBranch,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import ResultBanner from '../components/ResultBanner.jsx';
import {
  BDD_EXAMPLES,
  buildBDDSystem,
  traceBDDPath,
  layoutBDDForFlow,
} from '../engine/bddEngine.js';

// Custom Decision Node (Circle)
function BddDecisionNode({ data }) {
  return (
    <div
      className={`w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 font-mono-code transition-all shadow-lg ${
        data.isActive
          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 ring-4 ring-emerald-500/20'
          : 'bg-[#111c30] border-blue-500/60 text-blue-200'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2 !h-2 !border-0" />
      <span className="text-sm font-bold leading-none">{data.label}</span>
      {data.isRoot && (
        <span className="text-[8px] text-cyan-300 uppercase tracking-wider mt-0.5">root</span>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-slate-400 !w-2 !h-2 !border-0" />
    </div>
  );
}

// Custom Terminal Node (Square for 0/1 with distinct styling)
function BddTerminalNode({ data }) {
  const isOne = data.value === 1;
  return (
    <div
      className={`w-11 h-11 rounded-md flex items-center justify-center border-2 font-mono-code text-base font-bold transition-all shadow-lg ${
        data.isActive
          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100 ring-4 ring-emerald-500/25 scale-105'
          : isOne
          ? 'bg-blue-500/15 border-blue-400/70 text-blue-200'
          : 'bg-rose-500/15 border-rose-500/60 text-rose-200'
      }`}
      title={`Terminal ${data.label}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2 !h-2 !border-0" />
      {data.label}
    </div>
  );
}

const nodeTypes = {
  bddDecision: BddDecisionNode,
  bddTerminal: BddTerminalNode,
};

export default function BddModule({ preset = null, onClearPreset, onRecordRun, onNotify }) {
  const initialFormula = preset?.formula || BDD_EXAMPLES[0].formula;
  const [formula, setFormula] = useState(initialFormula);
  const [appliedFormula, setAppliedFormula] = useState(initialFormula);
  const [customOrder, setCustomOrder] = useState(null);
  const [stageIdx, setStageIdx] = useState(3); // Default to ROBDD
  const [assignment, setAssignment] = useState({ a: true, b: false, c: true, s: true });
  const [error, setError] = useState('');

  useEffect(() => {
    if (preset?.formula) {
      setFormula(preset.formula);
      setAppliedFormula(preset.formula);
      setCustomOrder(null);
      setStageIdx(3);
      onClearPreset?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  const bdd = useMemo(() => {
    try {
      setError('');
      return buildBDDSystem(appliedFormula, customOrder);
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [appliedFormula, customOrder]);

  const activeStage = bdd?.stages?.[stageIdx] || null;

  const activePath = useMemo(() => {
    if (!activeStage) return { activeNodes: new Set(), activeEdges: new Set(), trace: [], result: 0 };
    return traceBDDPath(activeStage, assignment);
  }, [activeStage, assignment]);

  const { flowNodes, flowEdges } = useMemo(() => {
    if (!activeStage || !bdd) return { flowNodes: [], flowEdges: [] };
    return layoutBDDForFlow(activeStage, activePath, bdd.ordering);
  }, [activeStage, activePath, bdd]);

  function handleBuild(fStr = formula) {
    try {
      const test = buildBDDSystem(fStr, null);
      setAppliedFormula(fStr);
      setCustomOrder(test.ordering);
      setError('');
      onRecordRun?.({
        moduleId: 'bdd',
        name: 'ROBDD Construction',
        detail: `${test.stages[0].stats.total} → ${test.stages[3].stats.total} nodes`,
      });
      onNotify?.({
        type: 'success',
        title: 'BDD Constructed',
        message: `Reduced from ${test.stages[0].stats.total} Shannon tree nodes to ${test.stages[3].stats.total} canonical ROBDD nodes.`,
      });
    } catch (e) {
      setError(e.message);
      onNotify?.({ type: 'error', title: 'Invalid Boolean Formula', message: e.message });
    }
  }

  function moveOrder(index, dir) {
    if (!bdd) return;
    const arr = [...bdd.ordering];
    const target = index + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    setCustomOrder(arr);
  }

  const barColors = ['#475569', '#6366f1', '#3b82f6', '#22d3ee'];

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">BDD / ROBDD Workbench</h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/25">
              Canonical Reduction
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Perform Shannon expansion, test variable ordering impact, and step through ROBDD reduction rules.
          </p>
        </div>

        {/* Toggle BDD vs ROBDD stages */}
        {bdd && (
          <div className="flex flex-wrap items-center gap-1 vl-card rounded-lg p-1">
            {bdd.stages.map((st, idx) => (
              <button
                key={st.id}
                onClick={() => setStageIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                  stageIdx === idx
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'vl-text-secondary hover:bg-slate-500/10 hover:text-slate-100'
                }`}
              >
                {st.shortName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL – Input & Variable Ordering */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              1. Boolean Function &amp; Order
            </h2>

            <div className="space-y-2">
              <label className="text-[11px] font-medium vl-text-secondary block">
                Boolean Expression (up to 4 vars)
              </label>
              <textarea
                rows={3}
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                className="w-full vl-input rounded-lg px-3 py-2 text-xs font-mono-code resize-none"
              />
              {error && (
                <div className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
                  {error}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => handleBuild(formula)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  <Play className="w-3.5 h-3.5" /> Build BDD
                </button>
                <button
                  onClick={() => {
                    setFormula(BDD_EXAMPLES[0].formula);
                    handleBuild(BDD_EXAMPLES[0].formula);
                  }}
                  className="px-2.5 py-2 rounded-lg border vl-border vl-text-secondary hover:text-cyan-300"
                  title="Reset"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Variable ordering */}
            {bdd && (
              <div className="pt-3 border-t vl-border space-y-2">
                <div className="text-[11px] font-medium vl-text-secondary flex items-center justify-between">
                  <span>Variable Ordering</span>
                  <span className="text-[10px] font-mono-code text-cyan-400">
                    [{bdd.ordering.join(' < ')}]
                  </span>
                </div>
                <div className="space-y-1.5">
                  {bdd.ordering.map((v, idx) => (
                    <div
                      key={v}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg vl-card-elevated border vl-border"
                    >
                      <div className="flex items-center gap-2 font-mono-code text-xs">
                        <span className="text-[10px] vl-text-muted">#{idx + 1}</span>
                        <span className="font-semibold text-blue-300">{v}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30"
                          title="Move earlier"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveOrder(idx, 1)}
                          disabled={idx === bdd.ordering.length - 1}
                          className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30"
                          title="Move later"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Assignment evaluator */}
            {bdd && (
              <div className="pt-3 border-t vl-border space-y-2">
                <div className="text-[11px] font-medium vl-text-secondary">
                  Test Variable Assignment (Active Path)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {bdd.ordering.map((v) => {
                    const val = Boolean(assignment[v]);
                    return (
                      <button
                        key={v}
                        onClick={() => setAssignment((a) => ({ ...a, [v]: !val }))}
                        className={`px-2.5 py-1.5 rounded-lg border font-mono-code text-xs flex items-center justify-between transition-colors ${
                          val
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        }`}
                      >
                        <span>{v}</span>
                        <span className="font-bold">{val ? '1' : '0'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Examples */}
            <div className="pt-3 border-t vl-border space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Example Functions
              </div>
              {BDD_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => {
                    setFormula(ex.formula);
                    handleBuild(ex.formula);
                  }}
                  className="w-full text-left p-2 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/40 transition-colors"
                >
                  <div className="text-[11.5px] font-semibold">{ex.label}</div>
                  <div className="text-[10px] font-mono-code text-cyan-300/80 truncate">{ex.formula}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTRE PANEL – Interactive React Flow BDD Graph */}
        <div className="xl:col-span-6 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                2. {activeStage?.name || 'Decision Diagram'}
              </h2>
              <div className="flex items-center gap-3 text-[10.5px]">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> Active Path
                </span>
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2.5 h-0.5 border-t border-dashed border-rose-400 inline-block" /> Low (0)
                </span>
                <span className="flex items-center gap-1 vl-text-muted">
                  <span className="w-2.5 h-0.5 bg-slate-400 inline-block" /> High (1)
                </span>
              </div>
            </div>

            <div className="h-[460px] w-full rounded-xl overflow-hidden border vl-border bg-[#080d18]">
              <ReactFlow
                key={`${appliedFormula}-${customOrder?.join('')}-${stageIdx}`}
                nodes={flowNodes}
                edges={flowEdges}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                minZoom={0.35}
                maxZoom={1.8}
              >
                <Background color="#1e293b" gap={20} />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>

            {/* Shannon Expansion Card */}
            {bdd && (
              <div className="p-3 rounded-lg vl-card-elevated border vl-border text-xs font-mono-code space-y-1">
                <div className="text-[10px] font-sans uppercase tracking-wider vl-text-muted">
                  Shannon Expansion at Root Variable "{bdd.shannon.topVar}"
                </div>
                <div className="text-cyan-300">
                  f = (¬{bdd.shannon.topVar} ∧ f|<sub>{bdd.shannon.topVar}=0</sub>) ∨ ({bdd.shannon.topVar} ∧ f|<sub>{bdd.shannon.topVar}=1</sub>)
                </div>
                <div className="flex flex-wrap gap-4 pt-1 text-[11px] vl-text-secondary">
                  <span>f|{bdd.shannon.topVar}=0: <strong className="text-rose-300">{bdd.shannon.lowCofactor}</strong></span>
                  <span>f|{bdd.shannon.topVar}=1: <strong className="text-emerald-300">{bdd.shannon.highCofactor}</strong></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL – Reduction Metrics & Active Trace */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              3. Reduction Analysis
            </h2>

            {activeStage && (
              <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1.5">
                <div className="text-xs font-semibold">{activeStage.name}</div>
                <p className="text-[11.5px] vl-text-secondary leading-relaxed">
                  {activeStage.description}
                </p>
              </div>
            )}

            {/* Node Reduction Chart */}
            {bdd && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium vl-text-secondary">
                  Node Count by Reduction Stage
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bdd.chartData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                      <XAxis dataKey="stage" tick={{ fill: '#94a3b8', fontSize: 9.5 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #334155',
                          borderRadius: 8,
                          fontSize: 11,
                        }}
                      />
                      <Bar dataKey="nodes" radius={[5, 5, 0, 0]} maxBarSize={36}>
                        {bdd.chartData.map((entry, idx) => (
                          <Cell
                            key={entry.stage}
                            fill={idx === stageIdx ? '#22d3ee' : barColors[idx]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Active Evaluation Trace */}
            <div className="pt-3 border-t vl-border space-y-2">
              <div className="text-[11px] font-medium vl-text-secondary">
                Active Path Evaluation
              </div>
              <div className="space-y-1.5 font-mono-code text-[11px]">
                {activePath.trace.map((t, i) => (
                  <div
                    key={i}
                    className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between ${
                      t.var
                        ? 'vl-card-elevated vl-border'
                        : t.value === 1
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-300 font-bold'
                    }`}
                  >
                    <span>{t.var ? `Decision ${t.var}` : t.label}</span>
                    {t.var && (
                      <span className={t.branch ? 'text-emerald-300' : 'text-rose-300'}>
                        = {t.branch} →
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {bdd && activeStage && (
        <ResultBanner
          status={activePath.result === 1 ? 'success' : 'error'}
          badge={`f = ${activePath.result}`}
          title={`ROBDD achieves ${bdd.reductionPct}% node reduction`}
          summary={`Under assignment (${bdd.ordering.map((v) => `${v}=${assignment[v] ? 1 : 0}`).join(', ')}), the diagram evaluates to terminal [${activePath.result}].`}
          metrics={[
            { label: 'Full Tree', value: `${bdd.stages[0].stats.total} nodes` },
            { label: 'Current Stage', value: `${activeStage.stats.total} nodes` },
            { label: 'ROBDD Canonical', value: `${bdd.stages[3].stats.total} nodes` },
          ]}
        />
      )}
    </div>
  );
}
