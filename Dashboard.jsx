import React from 'react';
import {
  ArrowRight,
  Clock,
  Zap,
  CheckCircle2,
  Sparkles,
  Layers,
  Terminal,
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
import Icon from '../components/Icon.jsx';
import { DASHBOARD_MODULES, QUICK_STARTS } from '../data/navigation.js';

export default function Dashboard({
  onNavigate,
  onQuickStart,
  exploredModules,
  recentAlgorithms,
}) {
  const progressData = [
    { name: 'Logic/SAT', pct: exploredModules.includes('sat') || exploredModules.includes('logic') ? 100 : 25, color: '#22d3ee' },
    { name: 'BDD', pct: exploredModules.includes('bdd') ? 100 : 15, color: '#3b82f6' },
    { name: 'Automata', pct: exploredModules.includes('automata') ? 100 : 15, color: '#6366f1' },
    { name: 'CTL/LTL', pct: exploredModules.includes('ctl') || exploredModules.includes('ltl') ? 100 : 10, color: '#38bdf8' },
    { name: 'Hardware', pct: exploredModules.includes('hardware') ? 100 : 10, color: '#10b981' },
  ];

  const totalExplored = exploredModules.length;
  const overallPct = Math.min(100, Math.round((totalExplored / 8) * 100));

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Header */}
      <div className="vl-card rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.12),transparent_45%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-code bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
              <Sparkles className="w-3 h-3" />
              Interactive Formal Methods Workbench
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome to VeriLab
            </h1>
            <p className="text-sm sm:text-[15px] vl-text-secondary leading-relaxed">
              Explore, execute and visualize formal verification algorithms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl vl-card-elevated">
              <div className="text-[10.5px] uppercase tracking-wider vl-text-muted">Modules Visited</div>
              <div className="text-lg font-mono-code font-bold text-cyan-400">
                {totalExplored} <span className="text-xs font-normal vl-text-muted">/ 8</span>
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl vl-card-elevated">
              <div className="text-[10.5px] uppercase tracking-wider vl-text-muted">Algorithms</div>
              <div className="text-lg font-mono-code font-bold text-blue-400">18+</div>
            </div>
            <button
              onClick={() => onNavigate('sat')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-sm shadow-blue-500/25 transition-colors"
            >
              <Terminal className="w-4 h-4" />
              Launch SAT Workbench
            </button>
          </div>
        </div>
      </div>

      {/* 5 Main Module Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider vl-text-secondary flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Core Verification Modules
          </h2>
          <span className="text-xs vl-text-muted">5 Interactive Workspaces</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {DASHBOARD_MODULES.map((mod) => {
            const visited = exploredModules.includes(mod.id) || (mod.altId && exploredModules.includes(mod.altId));
            return (
              <div
                key={mod.id}
                className="vl-card rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-cyan-500/40 transition-all duration-150 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg vl-card-elevated flex items-center justify-center border vl-border">
                      <Icon name={mod.icon} className={`w-5 h-5 ${mod.accent}`} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {visited && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" title="Visited" />
                      )}
                      <span className={`text-[10.5px] font-mono-code px-2 py-0.5 rounded-md border ${mod.badgeBg}`}>
                        {mod.count}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-[15px] group-hover:text-cyan-300 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs vl-text-secondary mt-1.5 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {mod.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-slate-500/10 vl-text-muted border vl-border"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t vl-border">
                  <button
                    onClick={() => onNavigate(mod.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg vl-card-elevated hover:bg-blue-600 hover:text-white border vl-border text-xs font-semibold transition-all"
                  >
                    <span>Explore Module</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {mod.altId && (
                    <button
                      onClick={() => onNavigate(mod.altId)}
                      className="px-2.5 py-2 rounded-lg border vl-border text-[11px] font-mono-code vl-text-secondary hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
                    >
                      {mod.altId === 'logic' ? 'Logic' : 'LTL'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Project Overview Card filling 6th slot cleanly */}
          <div className="vl-card rounded-xl p-5 flex flex-col justify-between gap-4 border-dashed border-cyan-500/25 bg-cyan-500/[0.03]">
            <div className="space-y-3">
              <div className="text-[10.5px] font-mono-code uppercase tracking-wider text-cyan-400">
                Project Overview
              </div>
              <h3 className="font-semibold text-[15px]">
                Built for Engineering Verification Education
              </h3>
              <p className="text-xs vl-text-secondary leading-relaxed">
                VeriLab combines exact client-side logic engines (CNF, DNF, Tseitin, DPLL, BDD/ROBDD, DFA/NFA, CTL fixed-point) with transparent, step-by-step simulated traces (CDCL, LTL product lasso, hardware logic locking) — requiring zero backend or API keys.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('resources')}
                className="flex-1 px-3 py-2 rounded-lg border vl-border text-xs font-semibold vl-text-secondary hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
              >
                Learning Guide
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="flex-1 px-3 py-2 rounded-lg border vl-border text-xs font-semibold vl-text-secondary hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
              >
                About Project
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 3-Column Row: Quick-Start, Learning Progress, Recent Algorithms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick Start */}
        <div className="vl-card rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold">Quick-Start Demonstrations</h3>
          </div>
          <div className="space-y-2">
            {QUICK_STARTS.map((qs) => (
              <button
                key={qs.label}
                onClick={() => onQuickStart(qs)}
                className="w-full text-left p-2.5 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/40 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold group-hover:text-cyan-300 transition-colors">
                    {qs.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 vl-text-muted group-hover:text-cyan-400 shrink-0" />
                </div>
                <p className="text-[11px] vl-text-muted mt-0.5">{qs.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Learning Progress */}
        <div className="vl-card rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Learning Progress</h3>
              <span className="text-xs font-mono-code text-cyan-400">{overallPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-700/50 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <p className="text-[11px] vl-text-muted">
              Explore all 8 workbench modules to complete your formal verification walkthrough.
            </p>
          </div>

          <div className="h-44 w-full mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="pct" radius={[5, 5, 0, 0]} maxBarSize={32}>
                  {progressData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recently Explored */}
        <div className="vl-card rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold">Recently Explored</h3>
          </div>
          {recentAlgorithms.length === 0 ? (
            <div className="text-xs vl-text-muted py-6 text-center border border-dashed vl-border rounded-lg">
              Run any algorithm to log it here.
            </div>
          ) : (
            <div className="space-y-2">
              {recentAlgorithms.slice(0, 5).map((item, idx) => (
                <button
                  key={`${item.moduleId}-${idx}`}
                  onClick={() => onNavigate(item.moduleId)}
                  className="w-full text-left px-3 py-2 rounded-lg vl-card-elevated border vl-border hover:border-cyan-500/40 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{item.name}</div>
                    <div className="text-[10.5px] vl-text-muted font-mono-code truncate">
                      {item.detail}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-code vl-text-muted shrink-0">
                    {item.time}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
