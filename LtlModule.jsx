import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import ExecutionControls from '../components/ExecutionControls.jsx';
import ResultBanner from '../components/ResultBanner.jsx';
import { LTL_SCENARIOS } from '../engine/modelCheckingData.js';

export default function LtlModule({ preset = null, onClearPreset, defaultSpeed = 1000, onRecordRun, onNotify }) {
  const initialId = preset?.exampleId || LTL_SCENARIOS[0].id;
  const [scenarioId, setScenarioId] = useState(initialId);
  const scenario = LTL_SCENARIOS.find((s) => s.id === scenarioId) || LTL_SCENARIOS[0];
  const [customFormula, setCustomFormula] = useState(scenario.formula);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);

  useEffect(() => {
    if (preset?.exampleId) {
      const s = LTL_SCENARIOS.find((x) => x.id === preset.exampleId);
      if (s) {
        setScenarioId(s.id);
        setCustomFormula(s.formula);
        setCurrentStep(0);
      }
      onClearPreset?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= scenario.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStep((p) => Math.min(p + 1, scenario.steps.length - 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, scenario, speed]);

  function selectScenario(s) {
    setScenarioId(s.id);
    setCustomFormula(s.formula);
    setCurrentStep(0);
    setIsPlaying(false);
    onRecordRun?.({
      moduleId: 'ltl',
      name: `LTL: ${s.formula}`,
      detail: s.holds ? 'HOLDS' : 'COUNTEREXAMPLE',
    });
    onNotify?.({
      type: s.holds ? 'success' : 'error',
      title: `Loaded ${s.systemName}`,
      message: s.holds ? 'No accepting cycle found (property holds).' : 'Accepting lasso cycle detected.',
    });
  }

  const activeStep = scenario.steps[currentStep];
  const showCycle = currentStep >= 3 && !scenario.holds;
  const pMap = new Map(scenario.productNodes.map((n) => [n.id, n]));
  const bMap = new Map(scenario.buchiNodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">LTL Model Checking</h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
              Automata-Based (Guided Sim)
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Verify linear-time temporal formulas (G, F, X, U) via negated Büchi automaton, product construction, and lasso counterexample detection.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono-code">
          {['G', 'F', 'X', 'U'].map((op) => (
            <span
              key={op}
              className="px-2 py-1 rounded-md vl-card border vl-border text-cyan-300"
              title={
                op === 'G' ? 'Globally (Always)' : op === 'F' ? 'Finally (Eventually)' : op === 'X' ? 'Next' : 'Until'
              }
            >
              {op}
            </span>
          ))}
        </div>
      </div>

      {/* Controls */}
      <ExecutionControls
        currentStep={currentStep}
        totalSteps={scenario.steps.length}
        isPlaying={isPlaying}
        speed={speed}
        onPlayToggle={() => {
          if (currentStep >= scenario.steps.length - 1) setCurrentStep(0);
          setIsPlaying((p) => !p);
        }}
        onPrev={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.max(0, p - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.min(scenario.steps.length - 1, p + 1));
        }}
        onReset={() => {
          setIsPlaying(false);
          setCurrentStep(0);
        }}
        onSeek={(i) => {
          setIsPlaying(false);
          setCurrentStep(i);
        }}
        onSpeedChange={setSpeed}
      />

      {/* 3-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              1. LTL Specification
            </h2>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium vl-text-secondary block">
                Active LTL Formula (φ)
              </label>
              <input
                type="text"
                value={customFormula}
                onChange={(e) => setCustomFormula(e.target.value)}
                className="w-full vl-input rounded-lg px-3 py-2 text-xs font-mono-code"
              />
              <div className="text-[10.5px] vl-text-muted pt-1">
                Negated Monitor (¬φ):
                <div className="font-mono-code text-amber-300 mt-0.5">{scenario.negatedFormula}</div>
              </div>
            </div>

            <div className="pt-3 border-t vl-border space-y-2">
              <div className="text-[11px] font-medium vl-text-secondary">
                Predefined Verification Scenarios
              </div>
              {LTL_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => selectScenario(sc)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    sc.id === scenarioId
                      ? 'border-cyan-500/45 bg-cyan-500/10'
                      : 'vl-card-elevated vl-border hover:border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-semibold truncate">{sc.name}</span>
                    <span
                      className={`text-[9.5px] font-mono-code px-1.5 py-0.5 rounded shrink-0 ${
                        sc.holds
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {sc.holds ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="text-[10.5px] font-mono-code text-cyan-300 mt-1">
                    {sc.formula}
                  </div>
                  <div className="text-[10px] vl-text-muted mt-0.5">{sc.systemName}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTRE PANEL */}
        <div className="xl:col-span-6 space-y-4">
          {/* Büchi Negation Automaton */}
          <div className="vl-card rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2A. Negated Büchi Automaton (A_¬φ)
              </h2>
              <span className="text-[10.5px] font-mono-code text-amber-300">
                {scenario.negatedFormula}
              </span>
            </div>
            <div className={`w-full rounded-xl border bg-[#080d18] overflow-hidden transition-all ${currentStep === 1 ? 'border-cyan-400 ring-1 ring-cyan-400/30' : 'vl-border'}`}>
              <svg viewBox="0 0 420 190" className="w-full h-auto max-h-44">
                <defs>
                  <marker id="ltl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                  </marker>
                </defs>
                {scenario.buchiEdges.map((e, i) => {
                  const s1 = bMap.get(e.from);
                  const s2 = bMap.get(e.to);
                  if (!s1 || !s2) return null;
                  if (e.from === e.to) {
                    return (
                      <g key={i}>
                        <path
                          d={`M ${s1.x - 14} ${s1.y - 24} C ${s1.x - 32} ${s1.y - 72}, ${s1.x + 32} ${s1.y - 72}, ${s1.x + 14} ${s1.y - 24}`}
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          markerEnd="url(#ltl-arrow)"
                        />
                        <text x={s1.x} y={s1.y - 64} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="JetBrains Mono, monospace">
                          {e.label}
                        </text>
                      </g>
                    );
                  }
                  return (
                    <g key={i}>
                      <line x1={s1.x + 34} y1={s1.y} x2={s2.x - 34} y2={s2.y} stroke="#22d3ee" strokeWidth="1.8" markerEnd="url(#ltl-arrow)" />
                      <text x={(s1.x + s2.x) / 2} y={s1.y - 10} textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="JetBrains Mono, monospace">
                        {e.label}
                      </text>
                    </g>
                  );
                })}
                {scenario.buchiNodes.map((n) => (
                  <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                    {n.isInitial && (
                      <line x1="-60" y1="0" x2="-34" y2="0" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#ltl-arrow)" />
                    )}
                    <circle r="28" fill="#111827" stroke={n.isAccepting ? '#f59e0b' : '#64748b'} strokeWidth="2" />
                    {n.isAccepting && <circle r="22" fill="none" stroke="#f59e0b" strokeWidth="1.5" />}
                    <text y="3" textAnchor="middle" fill="#f1f5f9" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                      {n.id}
                    </text>
                    <text y="42" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Product Automaton */}
          <div className="vl-card rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2B. Product Automaton (M × A_¬φ)
              </h2>
              <span className="text-[10.5px] vl-text-muted">
                {showCycle ? 'Accepting cycle highlighted in red' : 'Synchronized state pairs'}
              </span>
            </div>
            <div className={`w-full rounded-xl border bg-[#080d18] vl-grid-bg overflow-hidden transition-all ${currentStep >= 2 ? 'border-cyan-400/60' : 'vl-border'}`}>
              <svg viewBox="0 0 700 315" className="w-full h-auto">
                <defs>
                  <marker id="prod-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                  </marker>
                  <marker id="prod-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                  </marker>
                  <marker id="prod-arrow-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                  </marker>
                </defs>
                {scenario.productEdges.map((e, i) => {
                  const s1 = pMap.get(e.from);
                  const s2 = pMap.get(e.to);
                  if (!s1 || !s2) return null;
                  const dx = s2.x - s1.x;
                  const dy = s2.y - s1.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  const nx = -dy / dist;
                  const ny = dx / dist;
                  const hasRev = scenario.productEdges.some((o) => o.from === e.to && o.to === e.from);
                  const curve = hasRev ? 24 : 0;
                  const sx = s1.x + (dx / dist) * 44;
                  const sy = s1.y + (dy / dist) * 24;
                  const ex = s2.x - (dx / dist) * 44;
                  const ey = s2.y - (dy / dist) * 24;
                  const cx = (sx + ex) / 2 + nx * curve;
                  const cy = (sy + ey) / 2 + ny * curve;

                  const isCycleEdge = showCycle && e.inCycle;
                  const isStemEdge = showCycle && e.inStem;
                  const stroke = isCycleEdge ? '#f43f5e' : isStemEdge ? '#f59e0b' : '#475569';
                  const marker = isCycleEdge ? 'url(#prod-arrow-red)' : isStemEdge ? 'url(#prod-arrow-amber)' : 'url(#prod-arrow)';

                  return (
                    <path
                      key={i}
                      d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isCycleEdge || isStemEdge ? 2.8 : 1.5}
                      markerEnd={marker}
                    />
                  );
                })}
                {scenario.productNodes.map((n) => {
                  const cycleHit = showCycle && n.inCycle;
                  return (
                    <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                      {n.isInitial && (
                        <line x1="-75" y1="0" x2="-48" y2="0" stroke="#22d3ee" strokeWidth="2.2" markerEnd="url(#prod-arrow)" />
                      )}
                      <rect
                        x="-48"
                        y="-22"
                        width="96"
                        height="44"
                        rx="10"
                        fill={cycleHit ? '#45121d' : n.isAccepting ? '#3b2609' : '#111827'}
                        stroke={cycleHit ? '#f43f5e' : n.isAccepting ? '#f59e0b' : '#475569'}
                        strokeWidth={cycleHit ? 2.6 : 1.6}
                      />
                      <text y="4" textAnchor="middle" fill="#f1f5f9" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                        {n.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Lasso Counterexample Strip */}
            {scenario.lasso && showCycle && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/35 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                  <AlertTriangle className="w-4 h-4" />
                  Counterexample Lasso Trace Detected
                </div>
                <div className="text-xs font-mono-code text-amber-200">
                  Stem: {scenario.lasso.stem.join(' → ')}
                </div>
                <div className="text-xs font-mono-code text-rose-300">
                  Cycle (∞): ({scenario.lasso.cycle.join(' → ')})<sup>ω</sup>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              3. Verification Pipeline
            </h2>

            <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1">
              <div className="text-[10.5px] font-mono-code text-cyan-400">
                STAGE {currentStep + 1} / {scenario.steps.length}
              </div>
              <div className="text-xs font-semibold">{activeStep.title}</div>
              <p className="text-[11px] vl-text-secondary leading-relaxed">{activeStep.explanation}</p>
            </div>

            <div className="space-y-1.5">
              {scenario.steps.map((st, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStep(idx);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                    idx === currentStep
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                      : idx < currentStep
                      ? 'bg-emerald-500/5 border-emerald-500/25 vl-text-secondary'
                      : 'vl-card-elevated vl-border vl-text-muted opacity-60'
                  }`}
                >
                  <div className="font-semibold">{st.title}</div>
                  <div className="text-[10px] font-mono-code mt-0.5 opacity-80">{st.log}</div>
                </button>
              ))}
            </div>

            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono-code font-bold ${
                scenario.holds
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {scenario.holds ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {scenario.holds ? 'L(M ∩ A_¬φ) = ∅ (PASS)' : 'COUNTEREXAMPLE FOUND'}
            </div>
          </div>
        </div>
      </div>

      <ResultBanner
        status={scenario.holds ? 'success' : 'error'}
        badge={scenario.holds ? 'VERIFIED' : 'VIOLATED'}
        title={`${scenario.systemName} ${scenario.holds ? '⊨' : '⊭'} ${scenario.formula}`}
        summary={
          scenario.holds
            ? 'Guided automata-based simulation confirms no accepting cycle is reachable from the initial product state.'
            : `Guided simulation located lasso counterexample: ${scenario.lasso.text}.`
        }
        metrics={[
          { label: 'Operators', value: scenario.operatorFocus },
          { label: 'Product States', value: String(scenario.productNodes.length) },
          { label: 'Mode', value: 'Guided Sim' },
        ]}
      />
    </div>
  );
}
