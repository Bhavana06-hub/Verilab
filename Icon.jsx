import React from 'react';
import {
  LayoutDashboard,
  Binary,
  Cpu,
  GitBranch,
  Workflow,
  Network,
  RefreshCw,
  CircuitBoard,
  BookOpen,
  Info,
  ShieldCheck,
} from 'lucide-react';

const ICON_MAP = {
  LayoutDashboard,
  Binary,
  Cpu,
  GitBranch,
  Workflow,
  Network,
  RefreshCw,
  CircuitBoard,
  BookOpen,
  Info,
  ShieldCheck,
};

export default function Icon({ name, className = 'w-4 h-4', ...props }) {
  const Component = ICON_MAP[name] || Cpu;
  return <Component className={className} {...props} />;
}
