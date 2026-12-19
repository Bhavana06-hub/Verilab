import React, { useState, useEffect, useCallback } from 'react';
import { Menu, Search, Sun, Moon, ChevronRight } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Toast from './components/Toast.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import Dashboard from './modules/Dashboard.jsx';
import LogicSatModule from './modules/LogicSatModule.jsx';
import BddModule from './modules/BddModule.jsx';
import AutomataModule from './modules/AutomataModule.jsx';
import CtlModule from './modules/CtlModule.jsx';
import LtlModule from './modules/LtlModule.jsx';
import HardwareModule from './modules/HardwareModule.jsx';
import ResourcesModule from './modules/ResourcesModule.jsx';
import AboutModule from './modules/AboutModule.jsx';
import { NAV_ITEMS } from './data/navigation.js';

const STORAGE_KEY = 'verilab_state_v1';

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSaved();
  const [activeRoute, setActiveRoute] = useState('dashboard');
  const [theme, setTheme] = useState(saved?.theme || 'dark');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [defaultSpeed, setDefaultSpeed] = useState(saved?.defaultSpeed || 900);
  const [showHints, setShowHints] = useState(saved?.showHints ?? true);
  const [exploredModules, setExploredModules] = useState(saved?.exploredModules || ['dashboard']);
  const [recentAlgorithms, setRecentAlgorithms] = useState(
    saved?.recentAlgorithms || [
      { moduleId: 'sat', name: 'DPLL SAT Solver', detail: '3-SAT → SAT', time: 'Demo' },
      { moduleId: 'bdd', name: 'ROBDD Construction', detail: '15 → 6 nodes', time: 'Demo' },
      { moduleId: 'ctl', name: 'CTL: EF cs1', detail: 'HOLDS', time: 'Demo' },
    ]
  );
  const [presetPayload, setPresetPayload] = useState(null);
  const [toast, setToast] = useState(null);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [theme]);

  // Persist user preferences & progress locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ theme, defaultSpeed, showHints, exploredModules, recentAlgorithms })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [theme, defaultSpeed, showHints, exploredModules, recentAlgorithms]);

  const showToast = useCallback((t) => {
    setToast(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  const handleNavigate = useCallback((routeId) => {
    setActiveRoute(routeId);
    if (routeId !== 'dashboard' && routeId !== 'resources' && routeId !== 'about') {
      setExploredModules((prev) => (prev.includes(routeId) ? prev : [...prev, routeId]));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordRun = useCallback((entry) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setRecentAlgorithms((prev) => [
      { ...entry, time: `${hh}:${mm}` },
      ...prev.filter((p) => !(p.moduleId === entry.moduleId && p.name === entry.name)),
    ].slice(0, 8));
  }, []);

  const handleQuickStart = useCallback(
    (qs) => {
      setPresetPayload({ moduleId: qs.moduleId, ...qs.preset });
      handleNavigate(qs.moduleId);
    },
    [handleNavigate]
  );

  const handleResetProgress = () => {
    setExploredModules(['dashboard']);
    setRecentAlgorithms([]);
    setSettingsOpen(false);
    showToast({ type: 'info', title: 'Progress Reset', message: 'Cleared local exploration history.' });
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeRoute) || NAV_ITEMS[0];
  const exploredCoreCount = exploredModules.filter(
    (id) => !['dashboard', 'resources', 'about'].includes(id)
  ).length;

  return (
    <div className="vl-app h-screen w-screen flex overflow-hidden">
      {/* Persistent Sidebar */}
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSettings={() => setSettingsOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        completedCount={Math.min(8, exploredCoreCount + (exploredModules.includes('dashboard') ? 1 : 0))}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Utility Header */}
        <header className="h-14 shrink-0 border-b vl-border vl-sidebar px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border vl-border vl-text-secondary hover:text-cyan-400"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs truncate">
              <span className="vl-text-muted hidden sm:inline">VeriLab</span>
              <ChevronRight className="w-3.5 h-3.5 vl-text-muted hidden sm:inline" />
              <span className="font-semibold text-cyan-400 truncate">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleNavigate('resources')}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border vl-border vl-card-elevated text-xs vl-text-secondary hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Docs</span>
            </button>
            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="p-1.5 rounded-lg border vl-border vl-card-elevated hover:border-cyan-500/40 transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-blue-500" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5">
          <div className="max-w-[1440px] mx-auto">
            {activeRoute === 'dashboard' && (
              <Dashboard
                onNavigate={handleNavigate}
                onQuickStart={handleQuickStart}
                exploredModules={exploredModules}
                recentAlgorithms={recentAlgorithms}
              />
            )}

            {activeRoute === 'logic' && (
              <LogicSatModule
                key="logic-route"
                defaultAlgo="cnf"
                preset={presetPayload?.moduleId === 'logic' ? presetPayload : null}
                onClearPreset={() => setPresetPayload(null)}
                defaultSpeed={defaultSpeed}
                showHints={showHints}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'sat' && (
              <LogicSatModule
                key="sat-route"
                defaultAlgo="dpll"
                preset={presetPayload?.moduleId === 'sat' ? presetPayload : null}
                onClearPreset={() => setPresetPayload(null)}
                defaultSpeed={defaultSpeed}
                showHints={showHints}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'bdd' && (
              <BddModule
                preset={presetPayload?.moduleId === 'bdd' ? presetPayload : null}
                onClearPreset={() => setPresetPayload(null)}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'automata' && (
              <AutomataModule
                preset={presetPayload?.moduleId === 'automata' ? presetPayload : null}
                onClearPreset={() => setPresetPayload(null)}
                defaultSpeed={defaultSpeed}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'ctl' && (
              <CtlModule
                defaultSpeed={defaultSpeed}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'ltl' && (
              <LtlModule
                preset={presetPayload?.moduleId === 'ltl' ? presetPayload : null}
                onClearPreset={() => setPresetPayload(null)}
                defaultSpeed={defaultSpeed}
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'hardware' && (
              <HardwareModule
                onRecordRun={handleRecordRun}
                onNotify={showToast}
              />
            )}

            {activeRoute === 'resources' && (
              <ResourcesModule onNavigate={handleNavigate} />
            )}

            {activeRoute === 'about' && <AboutModule />}
          </div>
        </main>
      </div>

      {/* Settings Modal & Toast */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        defaultSpeed={defaultSpeed}
        onChangeSpeed={setDefaultSpeed}
        showHints={showHints}
        onToggleHints={() => setShowHints((h) => !h)}
        onResetProgress={handleResetProgress}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
