import React from 'react';
import { X, Sun, Moon, RotateCcw, Sliders } from 'lucide-react';

export default function SettingsModal({
  open,
  onClose,
  theme,
  onToggleTheme,
  defaultSpeed,
  onChangeSpeed,
  showHints,
  onToggleHints,
  onResetProgress,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md vl-card rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b vl-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold">Workbench Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md vl-text-muted hover:text-cyan-400 hover:bg-slate-500/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-sm">
          {/* Theme */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-xs">Appearance Theme</div>
              <div className="text-[11px] vl-text-muted">Switch between Dark Navy and Light Slate</div>
            </div>
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border vl-border vl-card-elevated text-xs font-medium hover:border-cyan-500/50 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-cyan-400" /> Dark
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" /> Light
                </>
              )}
            </button>
          </div>

          {/* Default Speed */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-xs">Default Execution Speed</div>
              <div className="text-[11px] vl-text-muted">Playback interval for algorithm animations</div>
            </div>
            <select
              value={defaultSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="vl-input rounded-lg px-2.5 py-1.5 text-xs font-mono-code"
            >
              <option value={1400}>0.5× (Slow)</option>
              <option value={900}>1.0× (Normal)</option>
              <option value={500}>1.5× (Fast)</option>
              <option value={250}>2.5× (Rapid)</option>
            </select>
          </div>

          {/* Notation hints */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-xs">Show Notation Hints</div>
              <div className="text-[11px] vl-text-muted">Display operator legends inside workbenches</div>
            </div>
            <button
              onClick={onToggleHints}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                showHints ? 'bg-cyan-500' : 'bg-slate-600'
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  showHints ? 'left-5.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          {/* Reset progress */}
          <div className="pt-3 border-t vl-border flex items-center justify-between">
            <div>
              <div className="font-medium text-xs">Learning Progress</div>
              <div className="text-[11px] vl-text-muted">Stored locally in your browser</div>
            </div>
            <button
              onClick={onResetProgress}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
