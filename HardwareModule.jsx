import React, { useState, useMemo } from 'react';
import {
  CircuitBoard,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Bug,
  Layers,
  GitCompare,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import ResultBanner from '../components/ResultBanner.jsx';
import {
  BMC_DATA,
  SYMBOLIC_DATA,
  evaluateEquivalence,
  LOGIC_LOCKING_DATA,
  evaluateLogicLock,
} from '../engine/hardwareData.js';

const TABS = [
  { id: 'bmc', label: 'Bounded Model Checking', icon: Layers },
  { id: 'symbolic', label: 'Symbolic Verification', icon: CircuitBoard },
  { id: 'equiv', label: 'Equivalence Checking', icon: GitCompare },
  { id: 'locking', label: 'Logic Locking', icon: Lock },
];

export default function HardwareModule({ onRecordRun, onNotify }) {
  const [tab, setTab] = useState('bmc');
  const [bmcDepth, setBmcDepth] = useState(3);
  const [symStep, setSymStep] = useState(3);
  const [injectBug, setInjectBug] = useState(false);
  const [keyBits, setKeyBits] = useState('01');

  const equivResult = useMemo(() => evaluateEquivalence(injectBug), [injectBug]);
  const lockResult = useMemo(() => evaluateLogicLock(keyBits), [keyBits]);

  const bmcBugFound = bmcDepth >= BMC_DATA.bugCycle;
  const activeSym = SYMBOLIC_DATA.iterations[symStep];

  function handleTabChange(next) {
    setTab(next);
    const meta = TABS.find((t) => t.id === next);
    onRecordRun?.({
      moduleId: 'hardware',
      name: `HW: ${meta?.label}`,
      detail: 'Inspected circuit demo',
    });
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Hardware Verification</h1>
            <span className="text-[10.5px] font-mono-code px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
              Predefined Circuit Demos
            </span>
          </div>
          <p className="text-xs vl-text-secondary mt-0.5">
            Explore Bounded Model Checking, Symbolic Reachability, Miter Equivalence Checking, and Key-Gate Logic Locking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 vl-card rounded-lg p-1">
          {TABS.map((t) => {
            const IconComp = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => handleTabChange(t.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'vl-text-secondary hover:bg-slate-500/10 hover:text-slate-100'
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: BOUNDED MODEL CHECKING */}
      {tab === 'bmc' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Left Config */}
            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                1. BMC Configuration
              </h2>
              <div className="p-3 rounded-lg vl-card-elevated border vl-border space-y-1">
                <div className="text-xs font-semibold">{BMC_DATA.title}</div>
                <div className="text-[11px] font-mono-code text-cyan-300">
                  Property: {BMC_DATA.property}
                </div>
                <p className="text-[11px] vl-text-secondary leading-relaxed mt-1">
                  {BMC_DATA.description}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="vl-text-secondary">Unrolling Depth (k)</span>
                  <span className="font-mono-code font-bold text-cyan-400">k = {bmcDepth}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={bmcDepth}
                  onChange={(e) => {
                    const k = Number(e.target.value);
                    setBmcDepth(k);
                    onNotify?.({
                      type: k >= BMC_DATA.bugCycle ? 'error' : 'success',
                      title: `BMC Unrolled to k = ${k}`,
                      message:
                        k >= BMC_DATA.bugCycle
                          ? 'SAT: Bug state 11₂ reachable at cycle 3!'
                          : `UNSAT up to depth ${k}: No violation found within bound.`,
                    });
                  }}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono-code vl-text-muted">
                  <span>0</span><span>1</span><span>2</span><span>3 (Bug)</span><span>4</span>
                </div>
              </div>
            </div>

            {/* Centre Visualization */}
            <div className="xl:col-span-6 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Unrolled Circuit Timeframes (I(s₀) ∧ ⋀ T(sᵢ, sᵢ₊₁) ∧ ⋁ ¬P(sᵢ))
              </h2>
              <div className="overflow-x-auto pb-2">
                <div className="flex items-center gap-2 min-w-[540px]">
                  {BMC_DATA.timeframes.slice(0, bmcDepth + 1).map((tf, idx) => (
                    <React.Fragment key={tf.cycle}>
                      <div
                        className={`flex-1 rounded-xl border p-3 text-center transition-all ${
                          !tf.safe
                            ? 'bg-rose-500/15 border-rose-500/60 ring-2 ring-rose-500/25'
                            : 'vl-card-elevated border-cyan-500/30'
                        }`}
                      >
                        <div className="text-[10px] font-mono-code vl-text-muted">CYCLE t={tf.cycle}</div>
                        <div className="text-sm font-mono-code font-bold mt-1 text-slate-100">
                          {tf.state}
                        </div>
                        <div className="text-[10px] font-mono-code text-cyan-300 mt-1">
                          {tf.input}
                        </div>
                        <div
                          className={`mt-2 text-[10px] font-mono-code px-1.5 py-0.5 rounded font-semibold ${
                            tf.safe
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/25 text-rose-200'
                          }`}
                        >
                          {tf.safe ? 'SAFE' : 'BUG: 11₂'}
                        </div>
                      </div>
                      {idx < bmcDepth && (
                        <span className="text-cyan-400 font-bold text-sm shrink-0">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Truth/Trace Table */}
              <div className="rounded-lg border vl-border overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="vl-card-elevated text-[10.5px] uppercase vl-text-muted">
                    <tr>
                      <th className="py-2 px-3 text-left">Cycle</th>
                      <th className="py-2 px-3 text-left">State</th>
                      <th className="py-2 px-3 text-left">Input</th>
                      <th className="py-2 px-3 text-left">Bad Flag</th>
                      <th className="py-2 px-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-code">
                    {BMC_DATA.timeframes.slice(0, bmcDepth + 1).map((tf) => (
                      <tr
                        key={tf.cycle}
                        className={`border-t vl-border ${!tf.safe ? 'bg-rose-500/10' : ''}`}
                      >
                        <td className="py-2 px-3">t={tf.cycle}</td>
                        <td className="py-2 px-3">{tf.state}</td>
                        <td className="py-2 px-3 text-cyan-300">{tf.input}</td>
                        <td className={`py-2 px-3 ${tf.safe ? 'vl-text-muted' : 'text-rose-300 font-bold'}`}>
                          {tf.output}
                        </td>
                        <td className="py-2 px-3">
                          {tf.safe ? (
                            <span className="text-emerald-400">OK</span>
                          ) : (
                            <span className="text-rose-400 font-bold">VIOLATED</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Trace */}
            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                3. Execution Trace
              </h2>
              <div className="space-y-2">
                {BMC_DATA.timeframes.slice(0, bmcDepth + 1).map((tf) => (
                  <div
                    key={tf.cycle}
                    className={`p-2.5 rounded-lg border text-[11px] ${
                      !tf.safe
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                        : 'vl-card-elevated vl-border vl-text-secondary'
                    }`}
                  >
                    <div className="font-mono-code font-semibold text-slate-100">t={tf.cycle}: {tf.state}</div>
                    <p className="mt-0.5 leading-relaxed">{tf.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ResultBanner
            status={bmcBugFound ? 'error' : 'success'}
            badge={bmcBugFound ? 'SAT (BUG FOUND)' : `UNSAT (k≤${bmcDepth})`}
            title={
              bmcBugFound
                ? 'Counterexample discovered at clock cycle k = 3'
                : `No violation found within bound k = ${bmcDepth}`
            }
            summary={
              bmcBugFound
                ? 'Trace: 00₂ → 01₂ → 10₂ → 11₂ violates AG(count ≠ 11₂). Increase depth or fix reset logic.'
                : 'Increase unrolling depth k to 3 or higher to expose the reachable overflow bug.'
            }
            metrics={[
              { label: 'Bound k', value: String(bmcDepth) },
              { label: 'Bug Cycle', value: 't = 3' },
              { label: 'Result', value: bmcBugFound ? 'FAIL' : 'SAFE SO FAR' },
            ]}
          />
        </div>
      )}

      {/* TAB 2: SYMBOLIC VERIFICATION */}
      {tab === 'symbolic' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                1. Reachability Step
              </h2>
              <p className="text-xs vl-text-secondary leading-relaxed">
                {SYMBOLIC_DATA.description}
              </p>
              <div className="space-y-1.5">
                {SYMBOLIC_DATA.iterations.map((it) => (
                  <button
                    key={it.step}
                    onClick={() => setSymStep(it.step)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                      symStep === it.step
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                        : 'vl-card-elevated vl-border vl-text-secondary hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="font-semibold">{it.label}</div>
                    <div className="text-[10.5px] font-mono-code opacity-80">{it.formula}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="xl:col-span-6 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Symbolic State Set vs. BDD Size
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['00 (IDLE)', '01 (BUSY)', '10 (DONE)', '11 (ERROR)'].map((st) => {
                  const reachable = activeSym.states.includes(st);
                  const isError = st.includes('ERROR');
                  return (
                    <div
                      key={st}
                      className={`p-3 rounded-xl border text-center font-mono-code transition-all ${
                        isError
                          ? 'border-rose-500/35 bg-rose-500/5 text-rose-300'
                          : reachable
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                          : 'vl-card-elevated vl-border vl-text-muted opacity-50'
                      }`}
                    >
                      <div className="text-xs font-bold">{st}</div>
                      <div className="text-[9.5px] mt-1">
                        {isError ? 'FORBIDDEN' : reachable ? 'REACHABLE' : 'UNEXPLORED'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SYMBOLIC_DATA.iterations} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 11 }}
                    />
                    <Bar dataKey="bddNodes" name="BDD Nodes" fill="#22d3ee" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                3. Iteration Detail
              </h2>
              <div className="p-3 rounded-lg vl-card-elevated border border-cyan-500/25 space-y-1.5">
                <div className="text-xs font-semibold">{activeSym.label}</div>
                <div className="text-xs font-mono-code text-cyan-300">R(x₁,x₀) = {activeSym.formula}</div>
                <p className="text-[11px] vl-text-secondary leading-relaxed">{activeSym.note}</p>
              </div>
              <div className="p-3 rounded-lg vl-card-elevated border vl-border text-xs space-y-1">
                <div className="vl-text-muted text-[10.5px] uppercase">Bad State Intersection</div>
                <div className="font-mono-code text-emerald-300">R_{symStep} ∧ (x₁ ∧ x₀) = 0 (EMPTY)</div>
              </div>
            </div>
          </div>

          <ResultBanner
            status="success"
            badge="SAFE (PROVEN)"
            title="Symbolic Fixed Point Reached — Error State 11₂ Unreachable"
            summary="All reachable states are compactly represented with only 4 BDD nodes; intersection with the bad state cube is identically false."
            metrics={[
              { label: 'Reachable', value: `${activeSym.states.length}/4 states` },
              { label: 'BDD Size', value: `${activeSym.bddNodes} nodes` },
            ]}
          />
        </div>
      )}

      {/* TAB 3: EQUIVALENCE CHECKING */}
      {tab === 'equiv' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                1. Miter Controls
              </h2>
              <div className="p-3 rounded-lg vl-card-elevated border vl-border space-y-1.5 text-xs">
                <div><span className="text-cyan-300 font-mono-code">Golden G:</span> (a ∧ b) ∨ c</div>
                <div>
                  <span className="text-blue-300 font-mono-code">Revised R:</span>{' '}
                  {injectBug ? '(a ∧ b) ∨ (c ∧ ¬a)' : '¬(¬(a ∧ b) ∧ ¬c)'}
                </div>
              </div>
              <button
                onClick={() => {
                  const next = !injectBug;
                  setInjectBug(next);
                  onNotify?.({
                    type: next ? 'error' : 'success',
                    title: next ? 'Synthesis Bug Injected' : 'Bug Removed',
                    message: next ? 'Miter output = 1 detected mismatch!' : 'Golden and Revised circuits are equivalent.',
                  });
                }}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all ${
                  injectBug
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-200 hover:bg-rose-500/30'
                    : 'vl-card-elevated vl-border hover:border-amber-500/50 text-amber-300'
                }`}
              >
                <Bug className="w-4 h-4" />
                {injectBug ? 'Remove Injected Bug' : 'Inject Synthesis Bug'}
              </button>
              <p className="text-[11px] vl-text-muted leading-relaxed">
                Toggle a bug in the Revised netlist to see the XOR miter detect a counterexample input vector.
              </p>
            </div>

            <div className="xl:col-span-6 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Combinational Equivalence Miter Circuit
              </h2>
              <div className="rounded-xl border vl-border bg-[#080d18] p-2">
                <svg viewBox="0 0 600 220" className="w-full h-auto">
                  {/* Inputs */}
                  <text x="20" y="75" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">a, b, c</text>
                  <line x1="72" y1="70" x2="155" y2="70" stroke="#64748b" strokeWidth="2" />
                  <line x1="115" y1="70" x2="115" y2="150" stroke="#64748b" strokeWidth="2" />
                  <line x1="115" y1="150" x2="155" y2="150" stroke="#64748b" strokeWidth="2" />

                  {/* Golden Box */}
                  <rect x="155" y="40" width="150" height="60" rx="10" fill="#0f2847" stroke="#38bdf8" strokeWidth="2" />
                  <text x="230" y="67" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">Golden (G)</text>
                  <text x="230" y="84" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="JetBrains Mono, monospace">(a ∧ b) ∨ c</text>

                  {/* Revised Box */}
                  <rect x="155" y="120" width="150" height="60" rx="10" fill={injectBug ? '#45121d' : '#1e1b4b'} stroke={injectBug ? '#f43f5e' : '#818cf8'} strokeWidth="2" />
                  <text x="230" y="147" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="700">Revised (R)</text>
                  <text x="230" y="164" textAnchor="middle" fill={injectBug ? '#fda4af' : '#c7d2fe'} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {injectBug ? 'BUGGY NETLIST' : 'De Morgan Opt.'}
                  </text>

                  {/* Wires to XOR Miter */}
                  <line x1="305" y1="70" x2="385" y2="100" stroke="#38bdf8" strokeWidth="2" />
                  <line x1="305" y1="150" x2="385" y2="120" stroke={injectBug ? '#f43f5e' : '#818cf8'} strokeWidth="2" />

                  {/* XOR Miter */}
                  <circle cx="410" cy="110" r="28" fill="#111827" stroke={equivResult.equivalent ? '#10b981' : '#f43f5e'} strokeWidth="2.5" />
                  <text x="410" y="114" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">XOR</text>

                  {/* Output */}
                  <line x1="438" y1="110" x2="495" y2="110" stroke={equivResult.equivalent ? '#10b981' : '#f43f5e'} strokeWidth="2.5" />
                  <rect x="495" y="90" width="88" height="40" rx="8" fill={equivResult.equivalent ? '#0d3326' : '#45121d'} stroke={equivResult.equivalent ? '#10b981' : '#f43f5e'} strokeWidth="2" />
                  <text x="539" y="114" textAnchor="middle" fill={equivResult.equivalent ? '#6ee7b7' : '#fda4af'} fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {equivResult.equivalent ? 'UNSAT ✓' : 'SAT (≠)'}
                  </text>
                </svg>
              </div>

              {/* Truth Table Comparison */}
              <div className="rounded-lg border vl-border overflow-hidden">
                <table className="w-full text-xs font-mono-code">
                  <thead className="vl-card-elevated text-[10.5px] vl-text-muted">
                    <tr>
                      <th className="py-1.5 px-2">a</th><th className="py-1.5 px-2">b</th><th className="py-1.5 px-2">c</th>
                      <th className="py-1.5 px-2 text-cyan-400">Golden</th>
                      <th className="py-1.5 px-2 text-indigo-400">Revised</th>
                      <th className="py-1.5 px-2">G ⊕ R</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equivResult.rows.map((r, i) => (
                      <tr key={i} className={`border-t vl-border text-center ${r.miter ? 'bg-rose-500/15 text-rose-200 font-bold' : ''}`}>
                        <td className="py-1.5 px-2">{r.a}</td>
                        <td className="py-1.5 px-2">{r.b}</td>
                        <td className="py-1.5 px-2">{r.c}</td>
                        <td className="py-1.5 px-2">{r.golden}</td>
                        <td className="py-1.5 px-2">{r.revised}</td>
                        <td className={`py-1.5 px-2 ${r.miter ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {r.miter}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                3. Miter Proof Summary
              </h2>
              <div className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${equivResult.equivalent ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200' : 'bg-rose-500/10 border-rose-500/35 text-rose-200'}`}>
                {equivResult.equivalent ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  <div className="font-semibold">{equivResult.equivalent ? 'EQUIVALENT' : 'NON-EQUIVALENT'}</div>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    {equivResult.equivalent
                      ? 'Miter XOR output is 0 for all 8 input vectors.'
                      : `Counterexample: (a=${equivResult.counterexample.a}, b=${equivResult.counterexample.b}, c=${equivResult.counterexample.c}) gives G=${equivResult.counterexample.golden}, R=${equivResult.counterexample.revised}.`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <ResultBanner
            status={equivResult.equivalent ? 'success' : 'error'}
            badge={equivResult.equivalent ? 'EQUIVALENT' : 'MISMATCH'}
            title={equivResult.equivalent ? 'Golden and Revised circuits are formally equivalent' : 'Miter detected functional mismatch'}
            summary={
              equivResult.equivalent
                ? 'SAT(G ⊕ R) = UNSAT — safe to proceed to physical synthesis.'
                : `Distinguishing input vector: a=${equivResult.counterexample.a}, b=${equivResult.counterexample.b}, c=${equivResult.counterexample.c}.`
            }
            metrics={[
              { label: 'Vectors Tested', value: '8 / 8' },
              { label: 'Mismatches', value: String(equivResult.rows.filter((r) => r.miter).length) },
            ]}
          />
        </div>
      )}

      {/* TAB 4: LOGIC LOCKING */}
      {tab === 'locking' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                1. Key Input Controls
              </h2>
              <p className="text-xs vl-text-secondary leading-relaxed">
                {LOGIC_LOCKING_DATA.description}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const arr = keyBits.split('');
                      arr[idx] = arr[idx] === '1' ? '0' : '1';
                      setKeyBits(arr.join(''));
                    }}
                    className="py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-200 font-mono-code text-xs font-bold hover:bg-amber-500/20 transition-colors"
                  >
                    K{idx} = {keyBits[idx]}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                {LOGIC_LOCKING_DATA.keyOptions.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setKeyBits(opt.key)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs font-mono-code transition-colors ${
                      keyBits === opt.key
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                        : 'vl-card-elevated vl-border vl-text-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="xl:col-span-6 vl-card rounded-xl p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                2. Key-Locked Circuit Output Comparison
              </h2>
              <div className="p-3 rounded-xl border vl-border bg-[#080d18] flex flex-wrap items-center justify-around gap-3 font-mono-code text-xs">
                <span className="px-2.5 py-1.5 rounded bg-blue-500/15 border border-blue-500/35 text-blue-300">
                  AND(a, b)
                </span>
                <span className="text-cyan-400">→</span>
                <span className="px-2.5 py-1.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300">
                  XNOR(·, K₀={keyBits[0]})
                </span>
                <span className="text-cyan-400">→</span>
                <span className="px-2.5 py-1.5 rounded bg-blue-500/15 border border-blue-500/35 text-blue-300">
                  OR(·, c)
                </span>
                <span className="text-cyan-400">→</span>
                <span className="px-2.5 py-1.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300">
                  XOR(·, K₁={keyBits[1]})
                </span>
              </div>

              <div className="rounded-lg border vl-border overflow-hidden">
                <table className="w-full text-xs font-mono-code">
                  <thead className="vl-card-elevated text-[10.5px] vl-text-muted">
                    <tr>
                      <th className="py-1.5 px-2">a b c</th>
                      <th className="py-1.5 px-2 text-cyan-400">Golden</th>
                      <th className="py-1.5 px-2 text-amber-300">Locked (K={keyBits})</th>
                      <th className="py-1.5 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lockResult.rows.map((r, i) => (
                      <tr key={i} className={`border-t vl-border text-center ${!r.match ? 'bg-rose-500/10' : ''}`}>
                        <td className="py-1.5 px-2">{r.a} {r.b} {r.c}</td>
                        <td className="py-1.5 px-2">{r.golden}</td>
                        <td className="py-1.5 px-2">{r.locked}</td>
                        <td className={`py-1.5 px-2 font-semibold ${r.match ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {r.match ? 'MATCH' : 'CORRUPT'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="xl:col-span-3 vl-card rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                3. Lock Status &amp; SAT Attack Trace
              </h2>
              <div className={`p-3 rounded-lg border flex items-center gap-2 text-xs font-semibold ${lockResult.isCorrectKey ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-amber-500/10 border-amber-500/40 text-amber-200'}`}>
                {lockResult.isCorrectKey ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {lockResult.isCorrectKey ? 'UNLOCKED (Exact Match)' : `LOCKED (${lockResult.corruptRate}% Corrupted)`}
              </div>

              <div className="text-[11px] font-medium vl-text-secondary pt-2">
                Simulated DIP / SAT-Attack Pruning
              </div>
              <div className="space-y-1.5 text-[10.5px] font-mono-code">
                {LOGIC_LOCKING_DATA.satEliminationTrace.map((st) => (
                  <div key={st.iter} className="p-2 rounded-lg vl-card-elevated border vl-border">
                    <div className="text-cyan-300 font-semibold">Iter {st.iter}: DIP ({st.dip})</div>
                    <div className="vl-text-muted mt-0.5">
                      Pruned wrong keys: {st.pruned.join(', ')} ({st.remainingKeys} left)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ResultBanner
            status={lockResult.isCorrectKey ? 'success' : 'warning'}
            badge={lockResult.isCorrectKey ? 'AUTHENTIC KEY' : `${lockResult.corruptRate}% ERROR`}
            title={lockResult.isCorrectKey ? 'Circuit unlocked — functional behavior matches Golden RTL' : `Wrong key K = ${keyBits} corrupts ${lockResult.mismatchCount} of 8 outputs`}
            summary="Logic locking protects hardware IP against reverse engineering and overproduction when the secret key is withheld."
            metrics={[
              { label: 'Active Key', value: `K = ${keyBits}` },
              { label: 'Authentic Key', value: `K = ${LOGIC_LOCKING_DATA.correctKey}` },
              { label: 'Mismatches', value: `${lockResult.mismatchCount}/${lockResult.totalRows}` },
            ]}
          />
        </div>
      )}
    </div>
  );
}
