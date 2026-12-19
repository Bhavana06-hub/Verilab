import React from 'react';
import {
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import Icon from './Icon.jsx';
import { NAV_ITEMS } from '../data/navigation.js';

export default function Sidebar({
  activeRoute,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenSettings,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  completedCount,
}) {
  const content = (
    <div className="flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="h-14 px-3.5 flex items-center justify-between border-b vl-border shrink-0">
        <button
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile?.();
          }}
          className="flex items-center gap-2.5 overflow-hidden text-left group"
          title="Go to Dashboard"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm shadow-cyan-500/20">
            <ShieldCheck className="w-4.5 h-4.5 text-white" />
          </div>
          {!collapsed && (
            <div className="leading-tight truncate">
              <div className="font-semibold text-[15px] tracking-tight flex items-center gap-1.5">
                <span>VeriLab</span>
                <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
                  v1.0
                </span>
              </div>
              <div className="text-[10.5px] vl-text-muted truncate">
                Formal Methods Workbench
              </div>
            </div>
          )}
        </button>

        {/* Collapse on desktop, close on mobile */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex w-6 h-6 items-center justify-center rounded-md vl-text-muted hover:text-cyan-400 hover:bg-slate-500/10 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={onCloseMobile}
          className="flex lg:hidden w-7 h-7 items-center justify-center rounded-md vl-text-muted hover:text-white hover:bg-slate-500/10"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {!collapsed && (
          <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider vl-text-muted">
            Workbench Modules
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile?.();
              }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 relative ${
                isActive
                  ? 'bg-blue-500/15 text-cyan-400 border border-cyan-500/25'
                  : 'vl-text-secondary hover:bg-slate-500/10 hover:text-slate-100 border border-transparent'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-cyan-400" />
              )}
              <Icon
                name={item.icon}
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'vl-text-muted'}`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && item.id === 'sat' && (
                <span className="ml-auto text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/20">
                  CORE
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile + Actions */}
      <div className="p-2.5 border-t vl-border space-y-2 shrink-0">
        {!collapsed && (
          <div className="px-2.5 py-2 rounded-lg vl-card-elevated flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              FY
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate">Student Researcher</div>
              <div className="text-[10.5px] vl-text-muted truncate">
                {completedCount}/8 Modules Explored
              </div>
            </div>
          </div>
        )}

        <div className={`flex items-center gap-1.5 ${collapsed ? 'flex-col' : ''}`}>
          <button
            onClick={onOpenSettings}
            title="Settings"
            className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium vl-text-secondary hover:bg-slate-500/10 hover:text-cyan-300 border vl-border transition-colors ${
              collapsed ? 'w-full px-0' : ''
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            {!collapsed && <span>Settings</span>}
          </button>
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium vl-text-secondary hover:bg-slate-500/10 hover:text-cyan-300 border vl-border transition-colors ${
              collapsed ? 'w-full px-0' : ''
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-blue-500" />
            )}
            {!collapsed && <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:flex flex-col vl-sidebar border-r shrink-0 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] vl-sidebar border-r shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
