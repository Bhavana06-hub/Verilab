import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';

export default function ResultBanner({
  status = 'info', // 'success' | 'error' | 'warning' | 'info'
  badge,
  title,
  summary,
  metrics = [],
}) {
  const styles = {
    success: {
      wrap: 'border-emerald-500/35 bg-emerald-500/10',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      icon: <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />,
    },
    error: {
      wrap: 'border-rose-500/35 bg-rose-500/10',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      icon: <XCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" />,
    },
    warning: {
      wrap: 'border-amber-500/35 bg-amber-500/10',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      icon: <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0" />,
    },
    info: {
      wrap: 'border-cyan-500/30 bg-cyan-500/5',
      badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      icon: <Info className="w-4.5 h-4.5 text-cyan-400 shrink-0" />,
    },
  };

  const s = styles[status] || styles.info;

  return (
    <div className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${s.wrap}`}>
      <div className="flex items-start gap-3 min-w-[220px] flex-1">
        <div className="mt-0.5">{s.icon}</div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {badge && (
              <span className={`text-[10.5px] font-mono-code font-semibold px-2 py-0.5 rounded border ${s.badge}`}>
                {badge}
              </span>
            )}
            <span className="text-sm font-semibold">{title}</span>
          </div>
          {summary && <p className="text-xs vl-text-secondary mt-0.5 leading-relaxed">{summary}</p>}
        </div>
      </div>

      {metrics.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {metrics.map((m) => (
            <div key={m.label} className="px-3 py-1.5 rounded-lg vl-card text-right">
              <div className="text-[10px] uppercase tracking-wider vl-text-muted">{m.label}</div>
              <div className="text-xs font-mono-code font-semibold text-cyan-300">{m.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
