import React, { useState, useEffect } from 'react';
import { Play, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import ExecutionControls from '../components/ExecutionControls.jsx';
import ResultBanner from '../components/ResultBanner.jsx';
import { KRIPKE_SYSTEMS, runCTLModelCheck } from '../engine/modelCheckingData.js';

const CTL_OPS = ['EX', 'AX', 'EF', 'AF', 'EG', 'AG'];

export default function CtlModule({ defaultSpeed = 900, onRecordRun, onNotify }) {
  const [sysId, setSysId] = useState(KRIPKE_SYSTEMS[0].id);
  const system = KRIPKE_SYSTEMS.find((s) => s.id === sysId) || KRIPKE_SYSTEMS[0];
  const [formula, setFormula] = useState('EF cs1');
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);

  useEffect(() => {
    executeCheck(system, 'EF cs1', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isPlaying || !result?.valid) return;
    if (currentStep >= result.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStep((p) => Math.min(p + 1, result.steps.length - 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, result, speed]);

  function executeCheck(targetSys = system, targetFormula = formula, silent = false) {
    const res = runCTLModelCheck(targetSys, targetFormula);
    setResult(res);
    setCurrentStep(0);
    setIsPlaying(false);
    if (!silent) {
      if (!res.valid) {
        onNotify?.({ type: 'error', title: 'CTL Syntax Error', message: res.error });
      } else {
        onRecordRun?.({
          moduleId: 'ctl',
          name: `CTL: ${res.formula}`,
          detail: res.holds ? 'HOLDS' : 'VIOLATED',
        });
        onNotify?.({
          type: res.holds ? 'success' : 'error',
          title: `M ⊨ ${res.formula} : ${res.holds ? 'HOLDS' : 'FAILS'}`,
          message: `Fixed-point converged in ${res.steps.length} step(s).`,
        });
      }
    }
  }

  const activeStep = result?.steps?.[currentStep] || null;
  const satSet = new Set(activeStep?.satSet || []);
  const addedSet = new Set(activeStep?.addedSet || []);
  const removedSet = new Set(activeStep?.removedSet || []);
  const stateMap = new Map(system.states.map((s) => [s.id, s]));

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">CTL Model Checking</h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/25">
              Fixed-Point Labeling
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Verify branching-time CTL properties (EX, AX, EF, AF, EG, AG) via exact μ/ν fixed-point iteration on Kripke structures.
          </p>
        </div>

        <select
          value={sysId}
          onChange={(e) => {
            const nextSys = KRIPKE_SYSTEMS.find((s) => s.id === e.target.value);
            setSysId(e.target.value);
            const nextF = nextSys.sampleFormulas[0].formula;
            setFormula(nextF);
            executeCheck(nextSys, nextF, true);
          }}
          className="vl-input rounded-lg px-3 py-1.5 text-xs"
        >
          {KRIPKE_SYSTEMS.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Execution Controls */}
      <ExecutionControls
        currentStep={currentStep}
        totalSteps={result?.steps?.length || 0}
        isPlaying={isPlaying}
        speed={speed}
        onPlayToggle={() => {
          if (result && currentStep >= result.steps.length - 1) setCurrentStep(0);
          setIsPlaying((p) => !p);
        }}
        onPrev={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.max(0, p - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.min((result?.steps?.length || 1) - 1, p + 1));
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
              1. CTL Formula Input
            </h2>

            <div className="space-y-2">
              <label className="text-[11px] font-medium vl-text-secondary block">
                CTL Property (OP prop)
              </label>
              <input
                type="text"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="e.g. EF cs1"
                className="w-full vl-input rounded-lg px-3 py-2 text-sm font-mono-code"
              />
              <div className="flex flex-wrap gap-1">
                {CTL_OPS.map((op) => (
                  <button
                    key={op}
                    onClick={() => {
                      const prop = formula.trim().split(/\s+/).pop() || 'safe';
                      const nextF = `${op} ${prop}`;
                      setFormula(nextF);
                      executeCheck(system, nextF, true);
                    }}
                    className="px-2 py-1 rounded vl-card-elevated border vl-border text-[11px] font-mono-code hover:border-cyan-500/50 hover:text-cyan-300"
                  >
                    {op}
                  </button>
                ))}
              </div>
              {result && !result.valid && (
                <div className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
                  {result.error}
                </div>
              )}
              <button
                onClick={() => executeCheck(system, formula, false)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                <Play className="w-3.5 h-3.5" /> Verify Property
              </button>
            </div>

            <div className="pt-3 border-t vl-border space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Sample Formulas
              </div>
              {system.sampleFormulas.map((sf) => (
                <button
                  key={sf.formula}
                  onClick={() => {
                    setFormula(sf.formula);
                    executeCheck(system, sf.formula, false);
                  }}
                  className="w-full text-left p-2 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/40 transition-colors"
                >
                  <div className="text-xs font-mono-code text-cyan-300">{sf.formula}</div>
                  <div className="text-[10px] vl-text-muted mt-0.5">{sf.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTRE PANEL – Kripke Visualization */}
        <div className="xl:col-span-6 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. State Transition System ({system.name})
              </h2>
              <div className="flex items-center gap-3 text-[10.5px]">
                <span className="text-emerald-400">● In Sat(Z)</span>
                <span className="text-cyan-400">● Newly Added</span>
                <span className="text-rose-400">● Removed</span>
              </div>
            </div>

            <div className="w-full rounded-xl border vl-border bg-[#080d18] vl-grid-bg overflow-hidden">
              <svg viewBox="0 0 600 365" className="w-full h-auto">
                <defs>
                  <marker id="ctl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                  </marker>
                </defs>

                {system.edges.map((e, i) => {
                  const s1 = stateMap.get(e.from);
                  const s2 = stateMap.get(e.to);
                  if (!s1 || !s2) return null;
                  if (e.from === e.to) {
                    return (
                      <path
                        key={i}
                        d={`M ${s1.x - 16} ${s1.y - 26} C ${s1.x - 35} ${s1.y - 78}, ${s1.x + 35} ${s1.y - 78}, ${s1.x + 16} ${s1.y - 26}`}
                        fill="none"
                        stroke="#475569"
                        strokeWidth="1.6"
                        markerEnd="url(#ctl-arrow)"
                      />
                    );
                  }
                  const dx = s2.x - s1.x;
                  const dy = s2.y - s1.y;
                  const d = Math.hypot(dx, dy) || 1;
                  const r = 34;
                  return (
                    <line
                      key={i}
                      x1={s1.x + (dx / d) * r}
                      y1={s1.y + (dy / d) * r}
                      x2={s2.x - (dx / d) * r}
                      y2={s2.y - (dy / d) * r}
                      stroke="#475569"
                      strokeWidth="1.7"
                      markerEnd="url(#ctl-arrow)"
                    />
                  );
                })}

                {system.states.map((st) => {
                  const inSat = satSet.has(st.id);
                  const isAdded = addedSet.has(st.id) && currentStep > 0;
                  const isRemoved = removedSet.has(st.id);
                  const fill = isAdded
                    ? '#0e3a4d'
                    : inSat
                    ? '#0c3528'
                    : isRemoved
                    ? '#3c1520'
                    : '#111827';
                  const stroke = isAdded
                    ? '#22d3ee'
                    : inSat
                    ? '#10b981'
                    : isRemoved
                    ? '#f43f5e'
                    : '#475569';

                  return (
                    <g key={st.id} transform={`translate(${st.x}, ${st.y})`}>
                      {st.isInitial && (
                        <line x1="-68" y1="0" x2="-38" y2="0" stroke="#22d3ee" strokeWidth="2.2" markerEnd="url(#ctl-arrow)" />
                      )}
                      <rect x="-42" y="-28" width="84" height="56" rx="14" fill={fill} stroke={stroke} strokeWidth={inSat || isAdded || isRemoved ? 2.5 : 1.6} />
                      <text y="-6" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        {st.label}
                      </text>
                      <text y="11" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                        {'{' + st.ap.join(',') + '}'}
                      </text>
                      {inSat && (
                        <text y="23" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="700">
                          ✓ SAT
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {activeStep && (
              <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 font-mono-code text-xs text-cyan-300">
                {activeStep.formulaEq}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL – Fixed Point Trace */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              3. Fixed-Point Trace
            </h2>

            {activeStep && (
              <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1">
                <div className="text-[10.5px] font-mono-code text-cyan-400">
                  {activeStep.iteration} • Step {currentStep + 1}/{result.steps.length}
                </div>
                <div className="text-xs font-semibold">{activeStep.title}</div>
                <p className="text-[11px] vl-text-secondary leading-relaxed">{activeStep.explanation}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary">
                Iteration History
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5 font-mono-code text-[10.5px]">
                {(result?.steps || []).map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStep(idx);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors ${
                      idx === currentStep
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                        : idx < currentStep
                        ? 'bg-emerald-500/5 border-emerald-500/25 vl-text-secondary'
                        : 'vl-card-elevated vl-border vl-text-muted opacity-60'
                    }`}
                  >
                    <div className="font-semibold">{st.iteration}: {`{${st.satSet.join(', ') || '∅'}}`}</div>
                  </button>
                ))}
              </div>
            </div>

            {result?.valid && (
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono-code font-bold ${
                  result.holds
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                }`}
              >
                {result.holds ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {result.holds ? 'PROPERTY HOLDS' : 'PROPERTY VIOLATED'}
              </div>
            )}
          </div>
        </div>
      </div>

      {result?.valid && (
        <ResultBanner
          status={result.holds ? 'success' : 'error'}
          badge={result.holds ? 'SATISFIED' : 'VIOLATED'}
          title={`Model ${result.holds ? '⊨' : '⊭'} ${result.formula}`}
          summary={`Initial state(s) {${result.initialStates.join(', ')}} ${
            result.holds ? 'all belong to' : 'are NOT all contained in'
          } Sat(${result.formula}) = {${result.satSet.join(', ') || '∅'}}.`}
          metrics={[
            { label: 'Operator', value: result.operator },
            { label: 'Iterations', value: String(result.steps.length) },
            { label: 'Sat States', value: `${result.satSet.length}/${system.states.length}` },
          ]}
        />
      )}
    </div>
  );
}
