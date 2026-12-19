import React, { useState } from 'react';
import { ArrowRight, Search, CheckCircle2 } from 'lucide-react';
import Icon from '../components/Icon.jsx';
import { LEARNING_TOPICS } from '../data/navigation.js';

function MiniIllustration({ type }) {
  if (type === 'pipeline') {
    return (
      <svg viewBox="0 0 360 72" className="w-full h-18">
        {['Spec (φ)', 'Model (M)', 'Verifier', 'Proof / CEX'].map((lbl, i) => (
          <g key={lbl} transform={`translate(${10 + i * 88}, 16)`}>
            <rect width="74" height="38" rx="8" fill="#111c30" stroke={i === 3 ? '#10b981' : '#38bdf8'} strokeWidth="1.5" />
            <text x="37" y="23" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="JetBrains Mono, monospace">
              {lbl}
            </text>
            {i < 3 && (
              <line x1="75" y1="19" x2="87" y2="19" stroke="#22d3ee" strokeWidth="1.6" />
            )}
          </g>
        ))}
      </svg>
    );
  }
  if (type === 'bdd') {
    return (
      <svg viewBox="0 0 320 96" className="w-full h-24">
        <line x1="160" y1="22" x2="105" y2="54" stroke="#ef4444" strokeDasharray="4 3" strokeWidth="1.6" />
        <line x1="160" y1="22" x2="215" y2="54" stroke="#22c55e" strokeWidth="1.8" />
        <line x1="105" y1="54" x2="135" y2="80" stroke="#ef4444" strokeDasharray="4 3" strokeWidth="1.4" />
        <line x1="215" y1="54" x2="185" y2="80" stroke="#22c55e" strokeWidth="1.6" />
        <circle cx="160" cy="22" r="14" fill="#111c30" stroke="#38bdf8" strokeWidth="1.6" />
        <text x="160" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11" fontFamily="JetBrains Mono, monospace">a</text>
        <circle cx="105" cy="54" r="13" fill="#111c30" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="105" y="58" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="JetBrains Mono, monospace">b</text>
        <circle cx="215" cy="54" r="13" fill="#111c30" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="215" y="58" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="JetBrains Mono, monospace">c</text>
        <rect x="122" y="70" width="24" height="20" rx="4" fill="#45121d" stroke="#f43f5e" strokeWidth="1.4" />
        <text x="134" y="84" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="JetBrains Mono, monospace">0</text>
        <rect x="174" y="70" width="24" height="20" rx="4" fill="#0d3326" stroke="#10b981" strokeWidth="1.4" />
        <text x="186" y="84" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="JetBrains Mono, monospace">1</text>
      </svg>
    );
  }
  if (type === 'automata') {
    return (
      <svg viewBox="0 0 320 82" className="w-full h-20">
        <line x1="30" y1="42" x2="62" y2="42" stroke="#22d3ee" strokeWidth="2" />
        <line x1="112" y1="42" x2="148" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <line x1="198" y1="42" x2="232" y2="42" stroke="#22d3ee" strokeWidth="1.8" />
        <circle cx="86" cy="42" r="22" fill="#111827" stroke="#64748b" strokeWidth="1.8" />
        <text x="86" y="46" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="JetBrains Mono, monospace">q0</text>
        <circle cx="172" cy="42" r="22" fill="#111827" stroke="#64748b" strokeWidth="1.8" />
        <text x="172" y="46" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="JetBrains Mono, monospace">q1</text>
        <circle cx="256" cy="42" r="22" fill="#0d3326" stroke="#10b981" strokeWidth="1.8" />
        <circle cx="256" cy="42" r="17" fill="none" stroke="#10b981" strokeWidth="1.4" />
        <text x="256" y="46" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="JetBrains Mono, monospace">q2</text>
        <text x="130" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">0</text>
        <text x="215" y="34" textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="JetBrains Mono, monospace">1</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 340 72" className="w-full h-18">
      <rect x="14" y="14" width="90" height="44" rx="8" fill="#0f2847" stroke="#38bdf8" strokeWidth="1.5" />
      <text x="59" y="40" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="JetBrains Mono, monospace">
        {type === 'cnf' ? 'Formula' : type === 'sat' ? 'CNF Clauses' : type === 'temporal' ? 'Kripke M' : 'RTL Golden'}
      </text>
      <line x1="104" y1="36" x2="128" y2="36" stroke="#22d3ee" strokeWidth="1.8" />
      <rect x="128" y="14" width="90" height="44" rx="8" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.5" />
      <text x="173" y="40" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontFamily="JetBrains Mono, monospace">
        {type === 'cnf' ? 'NNF → Dist' : type === 'sat' ? 'BCP + Learn' : type === 'temporal' ? 'μ/ν or × A' : 'Miter XOR'}
      </text>
      <line x1="218" y1="36" x2="242" y2="36" stroke="#22d3ee" strokeWidth="1.8" />
      <rect x="242" y="14" width="84" height="44" rx="8" fill="#0d3326" stroke="#10b981" strokeWidth="1.5" />
      <text x="284" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="JetBrains Mono, monospace">
        {type === 'cnf' ? 'Clauses' : type === 'sat' ? 'SAT/UNSAT' : type === 'temporal' ? '⊨ / CEX' : 'EQ / BUG'}
      </text>
    </svg>
  );
}

export default function ResourcesModule({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(LEARNING_TOPICS[0].id);

  const filtered = LEARNING_TOPICS.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.summary.toLowerCase().includes(query.toLowerCase()) ||
      t.terms.some((term) => term.toLowerCase().includes(query.toLowerCase()))
  );

  const activeTopic = filtered.find((t) => t.id === selectedId) || filtered[0] || null;

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Learning Resources</h1>
          <p className="text-xs vl-text-secondary mt-0.5">
            Concise study guides, key terminology, worked examples, and direct links into interactive demos.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 vl-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics or terms..."
            className="w-full vl-input rounded-lg pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Topic Index */}
        <div className="lg:col-span-4 space-y-2">
          {filtered.map((topic) => (
            <button
              key={topic.id}
              onClick={() => setSelectedId(topic.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                activeTopic?.id === topic.id
                  ? 'border-cyan-500/50 bg-cyan-500/10'
                  : 'vl-card vl-border hover:border-cyan-500/30'
              }`}
            >
              <div className="w-8 h-8 rounded-lg vl-card-elevated border vl-border flex items-center justify-center shrink-0">
                <Icon name={topic.icon} className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold">{topic.title}</div>
                <p className="text-[11px] vl-text-muted line-clamp-2 mt-0.5">{topic.summary}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Topic Detail */}
        <div className="lg:col-span-8">
          {activeTopic ? (
            <div className="vl-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl vl-card-elevated border vl-border flex items-center justify-center">
                    <Icon name={activeTopic.icon} className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{activeTopic.title}</h2>
                    <span className="text-[11px] vl-text-muted">Core Formal Methods Study Guide</span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate(activeTopic.moduleId)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  Open Interactive Demo <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm vl-text-secondary leading-relaxed">{activeTopic.summary}</p>

              {/* Visual Illustration */}
              <div className="p-3 rounded-xl vl-card-elevated border vl-border">
                <div className="text-[10px] uppercase tracking-wider vl-text-muted mb-1">
                  Conceptual Flow
                </div>
                <MiniIllustration type={activeTopic.diagram} />
              </div>

              {/* Worked Example */}
              <div className="p-4 rounded-xl bg-cyan-500/[0.06] border border-cyan-500/25 space-y-1.5">
                <div className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
                  Example: {activeTopic.exampleTitle}
                </div>
                <div className="text-xs font-mono-code text-slate-100 leading-relaxed">
                  {activeTopic.example}
                </div>
              </div>

              {/* Key Takeaways */}
              <div className="space-y-2">
                <div className="text-xs font-semibold vl-text-secondary">Key Takeaways</div>
                <ul className="space-y-1.5">
                  {activeTopic.keyPoints.map((kp, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs vl-text-secondary leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Terminology Chips */}
              <div className="pt-3 border-t vl-border space-y-2">
                <div className="text-[11px] font-semibold vl-text-muted uppercase tracking-wider">
                  Important Terminology
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeTopic.terms.map((term) => (
                    <span
                      key={term}
                      className="text-xs font-mono-code px-2.5 py-1 rounded-md vl-card-elevated border vl-border text-blue-300"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="vl-card rounded-xl p-10 text-center text-xs vl-text-muted">
              No matching topics found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
