import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const tone = {
    success: 'border-emerald-500/40 bg-[#0d1f1d] text-emerald-200',
    error: 'border-rose-500/40 bg-[#211016] text-rose-200',
    info: 'border-cyan-500/40 bg-[#0e1a2a] text-cyan-200',
  }[toast.type || 'info'];

  const icon =
    toast.type === 'success' ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
    ) : toast.type === 'error' ? (
      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
    ) : (
      <Info className="w-4 h-4 text-cyan-400 shrink-0" />
    );

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
      <div className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-xl ${tone}`}>
        <div className="mt-0.5">{icon}</div>
        <div className="text-xs leading-relaxed flex-1">
          {toast.title && <div className="font-semibold mb-0.5">{toast.title}</div>}
          <div className="opacity-90">{toast.message}</div>
        </div>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 p-0.5">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
