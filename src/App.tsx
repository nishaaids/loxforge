import { useCallback, useEffect, useState } from 'react';
import type { Analysis, Page } from '@/lib/types';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { NewAnalysisPage } from '@/pages/NewAnalysisPage';
import { ConflictMatrixPage } from '@/pages/ConflictMatrixPage';
import { TechnicalSolutionPage } from '@/pages/TechnicalSolutionPage';
import { AmendmentSimulatorPage } from '@/pages/AmendmentSimulatorPage';
import { FinalReportPage } from '@/pages/FinalReportPage';

const STORAGE_KEY = 'lexforge-analyses-v1';

function loadHistory(): Analysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Analysis[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [history, setHistory] = useState<Analysis[]>(loadHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 10)));
    } catch {
      // storage unavailable — analyses stay in memory for the session
    }
  }, [history]);

  const latest = history[0] ?? null;

  const handleComplete = useCallback((a: Analysis) => {
    setHistory((h) => [a, ...h].slice(0, 10));
    setPage('conflict-matrix');
  }, []);

  return (
    <AppShell page={page} onNavigate={setPage} hasAnalysis={!!latest}>
      {page === 'dashboard' && <DashboardPage latest={latest} history={history} onNavigate={setPage} />}
      {page === 'new-analysis' && <NewAnalysisPage onAnalysisComplete={handleComplete} />}
      {page === 'conflict-matrix' && latest && <ConflictMatrixPage analysis={latest} />}
      {page === 'technical-solution' && latest && <TechnicalSolutionPage analysis={latest} />}
      {page === 'amendment-simulator' && latest && (
        <AmendmentSimulatorPage analysis={latest} onNavigate={() => setPage('final-report')} />
      )}
      {page === 'final-report' && latest && <FinalReportPage analysis={latest} />}
      {page !== 'dashboard' && page !== 'new-analysis' && !latest && (
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Run an analysis first.
        </div>
      )}
    </AppShell>
  );
}
