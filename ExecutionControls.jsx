import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Gauge,
} from 'lucide-react';

export default function ExecutionControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPlayToggle,
  onPrev,
  onNext,
  onReset,
  onSpeedChange,
  onSeek,
  disabled = false,
}) {
  const pct = totalSteps > 1 ? Math.round((currentStep / (totalSteps - 1)) * 100) : 0;

  return (
    <div className="vl-card rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
      {/* Transport Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onReset}
          disabled={disabled || totalSteps === 0}
          title="Reset to start"
          className="p-2 rounded-lg border vl-border vl-text-secondary hover:bg-slate-500/10 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onPrev}
          disabled={disabled || currentStep <= 0}
          title="Previous step"
          className="p-2 rounded-lg border vl-border vl-text-secondary hover:bg-slate-500/10 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onPlayToggle}
          disabled={disabled || totalSteps <= 1}
          title={isPlaying ? 'Pause execution' : 'Run step-by-step'}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
            isPlaying
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-blue-600 text-white hover:bg-blue-500 shadow-sm shadow-blue-500/25'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Run'}</span>
        </button>
        <button
          onClick={onNext}
          disabled={disabled || currentStep >= totalSteps - 1}
          title="Next step"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border vl-border text-xs font-medium vl-text-secondary hover:bg-slate-500/10 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <span>Next</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Step scrubber */}
      <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
        <span className="text-[11px] font-mono-code vl-text-muted whitespace-nowrap">
          Step {totalSteps > 0 ? currentStep + 1 : 0}/{totalSteps}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          disabled={disabled || totalSteps <= 1}
          onChange={(e) => onSeek?.(Number(e.target.value))}
          className="flex-1 accent-cyan-400 h-1.5 bg-slate-700/60 rounded-lg cursor-pointer"
        />
        <span className="text-[11px] font-mono-code text-cyan-400 w-9 text-right">
          {pct}%
        </span>
      </div>

      {/* Speed selector */}
      <div className="flex items-center gap-1.5">
        <Gauge className="w-3.5 h-3.5 vl-text-muted" />
        <span className="text-[11px] vl-text-muted hidden sm:inline">Speed</span>
        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="vl-input rounded-md px-2 py-1 text-xs font-mono-code cursor-pointer"
          aria-label="Execution speed"
        >
          <option value={1400}>0.5×</option>
          <option value={900}>1.0×</option>
          <option value={500}>1.5×</option>
          <option value={250}>2.5×</option>
        </select>
      </div>
    </div>
  );
}
