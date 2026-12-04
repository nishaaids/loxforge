import { useState } from 'react';
import {
  LayoutDashboard, FileSearch, Grid3X3, Cpu, GitCompareArrows, FileText, Menu, X, Scale,
} from 'lucide-react';
import type { Page } from '@/lib/types';
import { cn } from '@/lib/cn';

const NAV: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'new-analysis', label: 'New Analysis', icon: <FileSearch size={18} /> },
  { id: 'conflict-matrix', label: 'Conflict Matrix', icon: <Grid3X3 size={18} /> },
  { id: 'technical-solution', label: 'Technical Solution', icon: <Cpu size={18} /> },
  { id: 'amendment-simulator', label: 'Amendment Simulator', icon: <GitCompareArrows size={18} /> },
  { id: 'final-report', label: 'Final Report', icon: <FileText size={18} /> },
];

interface ShellProps {
  page: Page;
  onNavigate: (p: Page) => void;
  hasAnalysis: boolean;
  children: React.ReactNode;
}

export function AppShell({ page, onNavigate, hasAnalysis, children }: ShellProps) {
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const needsAnalysis = item.id !== 'dashboard' && item.id !== 'new-analysis';
        const disabled = needsAnalysis && !hasAnalysis;
        return (
          <button
            key={item.id}
            disabled={disabled}
            onClick={() => { onNavigate(item.id); setOpen(false); }}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
              page === item.id
                ? 'bg-blue-600 text-white shadow-sm'
                : disabled
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'text-slate-300 hover:bg-navy-700 hover:text-white'
            )}
            title={disabled ? 'Run an analysis first' : undefined}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sidebar-nav fixed inset-y-0 left-0 z-40 hidden w-64 flex-col px-4 py-6 lg:flex">
        <Brand />
        <div className="mt-8 flex-1">{nav}</div>
        <p className="mt-6 border-t border-navy-700 pt-4 text-[11px] leading-relaxed text-slate-500">
          Compliance-engineering drafts only. Not legal counsel.
        </p>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="sidebar-nav absolute inset-y-0 left-0 flex w-72 flex-col px-4 py-6">
            <div className="flex items-center justify-between">
              <Brand />
              <button onClick={() => setOpen(false)} className="text-slate-300"><X size={20} /></button>
            </div>
            <div className="mt-8 flex-1">{nav}</div>
          </aside>
        </div>
      )}

      <div className="flex min-h-screen w-full flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="text-sm font-semibold text-slate-700">
              {NAV.find((n) => n.id === page)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Scale size={14} className="text-blue-700" />
            Compliance engineering, not counsel
          </div>
        </header>
        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
        <footer className="border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500 lg:px-8">
          LexForge — Cross-Jurisdictional Regulatory Conflict Resolver · Synthetic demo corpus, not actual law
        </footer>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 shadow-md">
        <Scale size={20} className="text-white" />
      </div>
      <div>
        <p className="text-base font-bold leading-tight text-white">LexForge</p>
        <p className="text-[10px] uppercase tracking-wider text-slate-400">Regulatory Conflict Resolver</p>
      </div>
    </div>
  );
}
