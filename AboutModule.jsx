import React from 'react';
import {
  ShieldCheck,
  Cpu,
  Layers,
  Code2,
  CheckCircle2,
  Info,
} from 'lucide-react';

const ENGINE_MATRIX = [
  { module: 'Propositional Logic (CNF / DNF / Tseitin)', mode: 'Exact Client-Side Engine', notes: 'Live AST parser, De Morgan/distribution rewrites, linear-size Tseitin encoding.' },
  { module: 'DPLL SAT Solver', mode: 'Exact Client-Side Engine', notes: 'Real recursive backtracking search with BCP unit propagation & search tree.' },
  { module: 'CDCL SAT Solver', mode: 'Guided Educational Simulation', notes: 'Live DPLL trace overlaid with 1-UIP learned-clause & implication trail illustration.' },
  { module: 'BDD / ROBDD Workbench', mode: 'Exact Client-Side Engine', notes: 'True Shannon expansion, terminal merging, redundant elimination & isomorphic merging.' },
  { module: 'Automata Theory (DFA/NFA/Büchi/GNBA)', mode: 'Exact Prefix Engine + Guided ω-Note', notes: 'Live state/transition editor, subset tracking, and Büchi/GNBA fairness checks.' },
  { module: 'CTL Model Checking', mode: 'Exact Fixed-Point Engine', notes: 'Computes real μ/ν fixed-point sets for EX, AX, EF, AF, EG, AG on Kripke graphs.' },
  { module: 'LTL Model Checking', mode: 'Guided Educational Simulation', notes: 'Curated Büchi negation, product automaton, and lasso counterexample traces.' },
  { module: 'Hardware Verification', mode: 'Interactive Circuit Demos', notes: 'Live truth-table miter/key-lock evaluators with BMC & symbolic reachability traces.' },
];

export default function AboutModule() {
  return (
    <div className="space-y-6 pb-8 max-w-5xl">
      <div className="vl-card rounded-2xl p-6 space-y-3">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-mono-code bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
          <ShieldCheck className="w-3.5 h-3.5" />
          Final-Year Engineering Project Prototype
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          About VeriLab
        </h1>
        <p className="text-sm vl-text-secondary leading-relaxed">
          <strong className="text-slate-100">VeriLab — Interactive Formal Methods and System Verification Workbench</strong> is an educational developer-tool prototype built to demystify mathematical logic, Boolean satisfiability, canonical decision diagrams, automata theory, temporal model checking, and hardware verification through step-by-step visual execution.
        </p>
      </div>

      {/* Key Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="vl-card rounded-xl p-5 space-y-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-semibold">100% Local Execution</h3>
          <p className="text-xs vl-text-secondary leading-relaxed">
            Runs entirely in the browser with zero backend servers, databases, or external API keys required. Progress is saved in localStorage.
          </p>
        </div>
        <div className="vl-card rounded-xl p-5 space-y-2">
          <Layers className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold">Consistent 3-Column IDE UX</h3>
          <p className="text-xs vl-text-secondary leading-relaxed">
            Every verification module follows an Input → Interactive Visualization → Execution Trace layout inspired by VS Code and modern EDA tools.
          </p>
        </div>
        <div className="vl-card rounded-xl p-5 space-y-2">
          <Code2 className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-semibold">Modern Tech Stack</h3>
          <p className="text-xs vl-text-secondary leading-relaxed">
            React.js, Vite, Tailwind CSS v4, Lucide React icons, React Flow (<code className="text-cyan-400">@xyflow/react</code>), custom interactive SVGs, and Recharts.
          </p>
        </div>
      </div>

      {/* Transparency Table */}
      <div className="vl-card rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b vl-border flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold">Algorithm Implementation Transparency</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="vl-card-elevated text-[10.5px] uppercase vl-text-muted">
              <tr>
                <th className="py-2.5 px-4 text-left">Module / Algorithm</th>
                <th className="py-2.5 px-4 text-left">Execution Mode</th>
                <th className="py-2.5 px-4 text-left">Details</th>
              </tr>
            </thead>
            <tbody>
              {ENGINE_MATRIX.map((row) => (
                <tr key={row.module} className="border-t vl-border">
                  <td className="py-2.5 px-4 font-semibold">{row.module}</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`text-[10.5px] font-mono-code px-2 py-0.5 rounded border whitespace-nowrap ${
                        row.mode.startsWith('Exact')
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      }`}
                    >
                      {row.mode}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 vl-text-secondary">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Architecture Notes */}
      <div className="vl-card rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold">Project Directory Structure</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono-code text-xs">
          {[
            'src/engine/logicEngine.js — Parser, CNF/DNF/Tseitin, DPLL/CDCL',
            'src/engine/bddEngine.js — Shannon expansion & ROBDD reduction',
            'src/engine/automataData.js — DFA, NFA, Büchi & GNBA engine',
            'src/engine/modelCheckingData.js — CTL fixed-point & LTL scenarios',
            'src/engine/hardwareData.js — BMC, Symbolic, Miter & Logic Lock',
            'src/modules/* — 8 responsive interactive module views',
          ].map((line) => (
            <div key={line} className="flex items-start gap-2 px-3 py-2 rounded-lg vl-card-elevated border vl-border">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span className="vl-text-secondary">{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
