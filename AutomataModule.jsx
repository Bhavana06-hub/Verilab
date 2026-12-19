import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import ExecutionControls from '../components/ExecutionControls.jsx';
import ResultBanner from '../components/ResultBanner.jsx';
import { AUTOMATA_PRESETS, simulateAutomaton } from '../engine/automataData.js';

const TYPES = [
  { id: 'dfa', label: 'DFA' },
  { id: 'nfa', label: 'NFA' },
  { id: 'buchi', label: 'Büchi' },
  { id: 'gnba', label: 'GNBA' },
];

export default function AutomataModule({ preset = null, onClearPreset, defaultSpeed = 900, onRecordRun, onNotify }) {
  const initialType = preset?.type || 'dfa';
  const initialPreset = AUTOMATA_PRESETS[initialType][0];

  const [type, setType] = useState(initialType);
  const [presetId, setPresetId] = useState(initialPreset.id);
  const [states, setStates] = useState(initialPreset.states);
  const [transitions, setTransitions] = useState(initialPreset.transitions);
  const [inputStr, setInputStr] = useState(preset?.input || initialPreset.defaultInput);
  const [simResult, setSimResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);

  // Builder controls
  const [newStateLabel, setNewStateLabel] = useState('');
  const [newTransFrom, setNewTransFrom] = useState(initialPreset.states[0]?.id || '');
  const [newTransTo, setNewTransTo] = useState(initialPreset.states[0]?.id || '');
  const [newTransSym, setNewTransSym] = useState('0');
  const [dragState, setDragState] = useState(null);

  useEffect(() => {
    if (preset?.type) {
      loadType(preset.type, preset.input);
      onClearPreset?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  useEffect(() => {
    runSimulation(type, states, transitions, inputStr, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isPlaying || !simResult?.valid) return;
    if (currentStep >= simResult.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStep((p) => Math.min(p + 1, simResult.steps.length - 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, simResult, speed]);

  function loadType(nextType, customInput = null) {
    const p = AUTOMATA_PRESETS[nextType][0];
    setType(nextType);
    setPresetId(p.id);
    setStates(p.states.map((s) => ({ ...s })));
    setTransitions(p.transitions.map((t) => ({ ...t })));
    const nextIn = customInput ?? p.defaultInput;
    setInputStr(nextIn);
    setNewTransFrom(p.states[0]?.id || '');
    setNewTransTo(p.states[0]?.id || '');
    setIsPlaying(false);
    runSimulation(nextType, p.states, p.transitions, nextIn, true);
  }

  function loadPreset(p) {
    setPresetId(p.id);
    setStates(p.states.map((s) => ({ ...s })));
    setTransitions(p.transitions.map((t) => ({ ...t })));
    setInputStr(p.defaultInput);
    setNewTransFrom(p.states[0]?.id || '');
    setNewTransTo(p.states[0]?.id || '');
    setIsPlaying(false);
    runSimulation(type, p.states, p.transitions, p.defaultInput, true);
  }

  function runSimulation(t = type, st = states, tr = transitions, inp = inputStr, silent = false) {
    const res = simulateAutomaton(t, st, tr, inp);
    setSimResult(res);
    setCurrentStep(0);
    setIsPlaying(false);
    if (!silent) {
      if (!res.valid) {
        onNotify?.({ type: 'error', title: 'Automaton Error', message: res.error });
      } else {
        onRecordRun?.({
          moduleId: 'automata',
          name: `${t.toUpperCase()} Simulation`,
          detail: `"${inp}" → ${res.accepted ? 'ACCEPTED' : 'REJECTED'}`,
        });
        onNotify?.({
          type: res.accepted ? 'success' : 'error',
          title: res.accepted ? 'Input Accepted' : 'Input Rejected',
          message: `Evaluated "${inp}" on ${t.toUpperCase()} (${res.steps.length} steps).`,
        });
      }
    }
  }

  function addState() {
    const label = newStateLabel.trim() || `q${states.length}`;
    const id = `s_${Date.now()}`;
    const next = [
      ...states,
      {
        id,
        label,
        x: 150 + ((states.length * 80) % 420),
        y: 120 + ((states.length * 55) % 180),
        isInitial: states.length === 0,
        isAccepting: false,
        fairness: type === 'gnba' ? ['F1'] : [],
      },
    ];
    setStates(next);
    setNewStateLabel('');
    if (!newTransFrom) setNewTransFrom(id);
    if (!newTransTo) setNewTransTo(id);
  }

  function removeState(id) {
    if (states.length <= 1) return;
    setStates((s) => s.filter((x) => x.id !== id));
    setTransitions((t) => t.filter((x) => x.from !== id && x.to !== id));
  }

  function toggleInitial(id) {
    setStates((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, isInitial: type === 'dfa' || type === 'buchi' ? true : !s.isInitial }
          : type === 'dfa' || type === 'buchi'
          ? { ...s, isInitial: false }
          : s
      )
    );
  }

  function toggleAccepting(id) {
    setStates((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isAccepting: !s.isAccepting } : s))
    );
  }

  function addTransition() {
    const sym = newTransSym.trim();
    if (!newTransFrom || !newTransTo || !sym) return;
    const exists = transitions.some(
      (t) => t.from === newTransFrom && t.to === newTransTo && t.symbol === sym
    );
    if (exists) return;
    setTransitions((prev) => [
      ...prev,
      { id: `tr_${Date.now()}`, from: newTransFrom, to: newTransTo, symbol: sym[0] },
    ]);
  }

  // Group parallel edges between same (from, to) pair for clean rendering
  const groupedEdges = useMemo(() => {
    const map = new Map();
    transitions.forEach((tr) => {
      const key = `${tr.from}->${tr.to}`;
      if (!map.has(key)) map.set(key, { from: tr.from, to: tr.to, symbols: [], ids: [] });
      const g = map.get(key);
      g.symbols.push(tr.symbol);
      g.ids.push(tr.id);
    });
    return Array.from(map.values());
  }, [transitions]);

  const activeStep = simResult?.steps?.[currentStep] || null;
  const activeStateSet = new Set(activeStep?.activeStates || []);
  const activeEdgeSet = new Set(activeStep?.activeEdges || []);
  const stateMap = new Map(states.map((s) => [s.id, s]));

  // Dragging SVG states
  function handleSvgPointerMove(e) {
    if (!dragState) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(45, Math.min(655, ((e.clientX - rect.left) / rect.width) * 700));
    const y = Math.max(45, Math.min(315, ((e.clientY - rect.top) / rect.height) * 360));
    setStates((prev) => prev.map((s) => (s.id === dragState ? { ...s, x, y } : s)));
  }

  const currentPresetMeta = AUTOMATA_PRESETS[type].find((p) => p.id === presetId);

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Automata Theory Simulator</h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 uppercase">
              {type}
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Create states, edit transitions, and simulate DFA, NFA, Büchi, and Generalized Büchi automata step-by-step.
          </p>
        </div>

        <div className="flex items-center gap-1 vl-card rounded-lg p-1">
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => loadType(t.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                type === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'vl-text-secondary hover:bg-slate-500/10 hover:text-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <ExecutionControls
        currentStep={currentStep}
        totalSteps={simResult?.steps?.length || 0}
        isPlaying={isPlaying}
        speed={speed}
        onPlayToggle={() => {
          if (simResult && currentStep >= simResult.steps.length - 1) setCurrentStep(0);
          setIsPlaying((p) => !p);
        }}
        onPrev={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.max(0, p - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setCurrentStep((p) => Math.min((simResult?.steps?.length || 1) - 1, p + 1));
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

      {/* 3-Column Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL – Input & Editor */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              1. Input &amp; Builder
            </h2>

            {/* Input String */}
            <div className="space-y-2">
              <label className="text-[11px] font-medium vl-text-secondary block">
                Input String
              </label>
              <input
                type="text"
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                placeholder="e.g. 11001"
                className="w-full vl-input rounded-lg px-3 py-2 text-sm font-mono-code tracking-widest"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => runSimulation(type, states, transitions, inputStr, false)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  <Play className="w-3.5 h-3.5" /> Simulate
                </button>
                <button
                  onClick={() => loadType(type)}
                  className="px-2.5 py-2 rounded-lg border vl-border vl-text-secondary hover:text-cyan-300"
                  title="Reset automaton"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Presets */}
            <div className="pt-3 border-t vl-border space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Predefined Examples
              </div>
              {AUTOMATA_PRESETS[type].map((p) => (
                <button
                  key={p.id}
                  onClick={() => loadPreset(p)}
                  className={`w-full text-left p-2 rounded-lg border transition-colors ${
                    presetId === p.id
                      ? 'border-cyan-500/40 bg-cyan-500/10'
                      : 'vl-card-elevated vl-border hover:border-cyan-500/30'
                  }`}
                >
                  <div className="text-[11.5px] font-semibold">{p.name}</div>
                  <div className="text-[10px] vl-text-muted mt-0.5">{p.description}</div>
                </button>
              ))}
            </div>

            {/* Add State */}
            <div className="pt-3 border-t vl-border space-y-2">
              <div className="text-[11px] font-medium vl-text-secondary">Add State</div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newStateLabel}
                  onChange={(e) => setNewStateLabel(e.target.value)}
                  placeholder={`q${states.length}`}
                  className="flex-1 vl-input rounded-lg px-2.5 py-1.5 text-xs font-mono-code"
                />
                <button
                  onClick={addState}
                  className="px-2.5 py-1.5 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/50 text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-cyan-400" /> Add
                </button>
              </div>
            </div>

            {/* Add Transition */}
            <div className="pt-3 border-t vl-border space-y-2">
              <div className="text-[11px] font-medium vl-text-secondary">Add Transition</div>
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={newTransFrom}
                  onChange={(e) => setNewTransFrom(e.target.value)}
                  className="vl-input rounded-lg px-1.5 py-1.5 text-xs font-mono-code"
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={1}
                  value={newTransSym}
                  onChange={(e) => setNewTransSym(e.target.value)}
                  placeholder="sym"
                  className="vl-input rounded-lg px-2 py-1.5 text-xs font-mono-code text-center"
                />
                <select
                  value={newTransTo}
                  onChange={(e) => setNewTransTo(e.target.value)}
                  className="vl-input rounded-lg px-1.5 py-1.5 text-xs font-mono-code"
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={addTransition}
                className="w-full py-1.5 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/50 text-xs font-medium transition-colors"
              >
                + Add Transition Edge
              </button>
            </div>
          </div>
        </div>

        {/* CENTRE PANEL – State Diagram & Tape */}
        <div className="xl:col-span-6 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Interactive State Diagram (drag states to reposition)
              </h2>
              <div className="flex items-center gap-3 text-[10.5px] vl-text-muted">
                <span>→ Initial</span>
                <span>◎ Accepting</span>
                <span className="text-cyan-400">● Active</span>
              </div>
            </div>

            {/* Input Tape */}
            <div className="flex items-center gap-1.5 flex-wrap p-2.5 rounded-lg vl-card-elevated border vl-border">
              <span className="text-[10.5px] font-mono-code vl-text-muted mr-2">TAPE:</span>
              {inputStr.length === 0 ? (
                <span className="text-xs font-mono-code vl-text-muted">ε (empty string)</span>
              ) : (
                inputStr.split('').map((ch, idx) => {
                  const isCurrent = activeStep?.charIndex === idx;
                  const isRead = activeStep && idx < activeStep.charIndex;
                  return (
                    <span
                      key={idx}
                      className={`w-7 h-7 rounded-md font-mono-code text-xs font-bold flex items-center justify-center border transition-all ${
                        isCurrent
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 scale-110 ring-2 ring-cyan-400/30'
                          : isRead
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-slate-800/50 vl-border vl-text-secondary'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })
              )}
            </div>

            {/* Custom SVG Diagram */}
            <div className="w-full rounded-xl border vl-border bg-[#080d18] vl-grid-bg overflow-hidden">
              <svg
                viewBox="0 0 700 360"
                className="w-full h-auto select-none"
                onPointerMove={handleSvgPointerMove}
                onPointerUp={() => setDragState(null)}
                onPointerLeave={() => setDragState(null)}
              >
                <defs>
                  <marker id="auto-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                  </marker>
                  <marker id="auto-arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
                  </marker>
                </defs>

                {/* Edges */}
                {groupedEdges.map((g) => {
                  const s1 = stateMap.get(g.from);
                  const s2 = stateMap.get(g.to);
                  if (!s1 || !s2) return null;
                  const isEdgeActive = g.ids.some((id) => activeEdgeSet.has(id));
                  const label = g.symbols.join(', ');
                  const stroke = isEdgeActive ? '#22d3ee' : '#64748b';
                  const marker = isEdgeActive ? 'url(#auto-arrow-active)' : 'url(#auto-arrow)';

                  if (g.from === g.to) {
                    // Self loop above state
                    const d = `M ${s1.x - 14} ${s1.y - 26} C ${s1.x - 36} ${s1.y - 82}, ${s1.x + 36} ${s1.y - 82}, ${s1.x + 14} ${s1.y - 26}`;
                    return (
                      <g key={`${g.from}->${g.to}`}>
                        <path d={d} fill="none" stroke={stroke} strokeWidth={isEdgeActive ? 2.6 : 1.6} markerEnd={marker} />
                        <text
                          x={s1.x}
                          y={s1.y - 72}
                          textAnchor="middle"
                          fill={isEdgeActive ? '#67e8f9' : '#cbd5e1'}
                          fontSize="12"
                          fontWeight="600"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  }

                  const dx = s2.x - s1.x;
                  const dy = s2.y - s1.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  const nx = -dy / dist;
                  const ny = dx / dist;
                  const hasReverse = groupedEdges.some((o) => o.from === g.to && o.to === g.from);
                  const curveOffset = hasReverse ? 28 : 0;

                  const r = 30;
                  const startX = s1.x + (dx / dist) * r;
                  const startY = s1.y + (dy / dist) * r;
                  const endX = s2.x - (dx / dist) * r;
                  const endY = s2.y - (dy / dist) * r;
                  const ctrlX = (startX + endX) / 2 + nx * curveOffset;
                  const ctrlY = (startY + endY) / 2 + ny * curveOffset;

                  const pathD = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
                  const labelX = (startX + 2 * ctrlX + endX) / 4 + nx * 11;
                  const labelY = (startY + 2 * ctrlY + endY) / 4 + ny * 11;

                  return (
                    <g key={`${g.from}->${g.to}`}>
                      <path d={pathD} fill="none" stroke={stroke} strokeWidth={isEdgeActive ? 2.6 : 1.6} markerEnd={marker} />
                      <rect x={labelX - 14} y={labelY - 9} width="28" height="16" rx="4" fill="#080d18" opacity="0.85" />
                      <text
                        x={labelX}
                        y={labelY + 3}
                        textAnchor="middle"
                        fill={isEdgeActive ? '#67e8f9' : '#cbd5e1'}
                        fontSize="11.5"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}

                {/* States */}
                {states.map((st) => {
                  const isActive = activeStateSet.has(st.id);
                  return (
                    <g
                      key={st.id}
                      transform={`translate(${st.x}, ${st.y})`}
                      onPointerDown={() => setDragState(st.id)}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      {/* Initial arrow */}
                      {st.isInitial && (
                        <line
                          x1="-64"
                          y1="0"
                          x2="-33"
                          y2="0"
                          stroke="#22d3ee"
                          strokeWidth="2.2"
                          markerEnd="url(#auto-arrow-active)"
                        />
                      )}
                      {isActive && (
                        <circle
                          r="36"
                          fill="rgba(34,211,238,0.12)"
                          stroke="#22d3ee"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                      )}
                      <circle
                        r="28"
                        fill={isActive ? '#0f2d40' : '#111827'}
                        stroke={isActive ? '#22d3ee' : st.isAccepting ? '#10b981' : '#64748b'}
                        strokeWidth={isActive ? 2.8 : 2}
                      />
                      {st.isAccepting && (
                        <circle
                          r="22"
                          fill="none"
                          stroke={isActive ? '#67e8f9' : '#10b981'}
                          strokeWidth="1.6"
                        />
                      )}
                      <text
                        y="4"
                        textAnchor="middle"
                        fill={isActive ? '#ecfeff' : '#f1f5f9'}
                        fontSize="11.5"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {st.label}
                      </text>
                      {st.fairness?.length > 0 && type === 'gnba' && (
                        <text
                          y="44"
                          textAnchor="middle"
                          fill="#fbbf24"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {st.fairness.join(',')}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {currentPresetMeta?.acceptanceNote && (
              <div className="p-2.5 rounded-lg vl-card-elevated border border-indigo-500/25 text-[11px] text-indigo-200">
                <strong>Acceptance Condition:</strong> {currentPresetMeta.acceptanceNote}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL – State Manager & Execution Trace */}
        <div className="xl:col-span-3 space-y-4">
          <div className="vl-card rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              3. States &amp; Trace
            </h2>

            {activeStep && (
              <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1">
                <div className="text-[10px] font-mono-code text-cyan-400">
                  STEP {currentStep + 1} / {simResult?.steps?.length || 1}
                </div>
                <div className="text-xs font-semibold">{activeStep.title}</div>
                <p className="text-[11px] vl-text-secondary leading-relaxed">{activeStep.explanation}</p>
              </div>
            )}

            {/* Editable State Properties */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary">
                State Flags (Initial / Accepting)
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                {states.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg vl-card-elevated border vl-border text-xs"
                  >
                    <span className="font-mono-code font-semibold truncate">{s.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => toggleInitial(s.id)}
                        className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono-code border ${
                          s.isInitial
                            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                            : 'vl-border vl-text-muted'
                        }`}
                        title="Toggle initial state"
                      >
                        INIT
                      </button>
                      <button
                        onClick={() => toggleAccepting(s.id)}
                        className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono-code border ${
                          s.isAccepting
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : 'vl-border vl-text-muted'
                        }`}
                        title="Toggle accepting state"
                      >
                        ACC
                      </button>
                      <button
                        onClick={() => removeState(s.id)}
                        disabled={states.length <= 1}
                        className="p-0.5 vl-text-muted hover:text-rose-400 disabled:opacity-25"
                        title="Delete state"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trace Log */}
            <div className="pt-2 border-t vl-border space-y-1.5">
              <div className="text-[11px] font-medium vl-text-secondary">Execution Log</div>
              <div className="max-h-40 overflow-y-auto space-y-1 font-mono-code text-[10.5px]">
                {(simResult?.steps || []).slice(0, currentStep + 1).map((st, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStep(idx);
                    }}
                    className={`px-2 py-1 rounded border cursor-pointer ${
                      idx === currentStep
                        ? 'bg-cyan-500/15 border-cyan-500/35 text-cyan-200'
                        : 'vl-card-elevated vl-border vl-text-muted'
                    }`}
                  >
                    {st.log}
                  </div>
                ))}
              </div>
            </div>

            {simResult?.valid && (
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono-code font-bold ${
                  simResult.accepted
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                }`}
              >
                {simResult.accepted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {simResult.accepted ? 'ACCEPTED' : 'REJECTED'}
              </div>
            )}
          </div>
        </div>
      </div>

      {simResult?.valid && (
        <ResultBanner
          status={simResult.accepted ? 'success' : 'error'}
          badge={simResult.accepted ? 'ACCEPTED' : 'REJECTED'}
          title={`${type.toUpperCase()} evaluated "${inputStr || 'ε'}" → ${simResult.accepted ? 'Accepted' : 'Rejected'}`}
          summary={simResult.verdictDetail}
          metrics={[
            { label: 'States', value: String(states.length) },
            { label: 'Transitions', value: String(transitions.length) },
            { label: 'Steps', value: String(simResult.steps.length) },
          ]}
        />
      )}
    </div>
  );
}
