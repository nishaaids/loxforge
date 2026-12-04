import { useState } from 'react';
import { Grid3X3, ChevronDown, ChevronUp, Quote } from 'lucide-react';
import type { Analysis, Conflict } from '@/lib/types';
import { SeverityBadge, VerificationBadge } from '@/components/Badges';
import { Disclaimer } from '@/components/Disclaimer';
import { JURISDICTIONS } from '@/lib/corpus';
import { cn } from '@/lib/cn';

export function ConflictMatrixPage({ analysis }: { analysis: Analysis }) {
  const [expanded, setExpanded] = useState<string | null>(analysis.conflicts[0]?.id ?? null);
  const [severityFilter, setSeverityFilter] = useState<'all' | Conflict['severity']>('all');

  const conflicts = analysis.conflicts.filter((c) => severityFilter === 'all' || c.severity === severityFilter);
  const nameOf = (id: string) => JURISDICTIONS.find((j) => j.id === id)?.shortName ?? id;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900"><Grid3X3 size={20} className="text-blue-700" /> Conflict matrix</h2>
        <p className="mt-1 text-sm text-slate-600">
          Every row pairs two statutory provisions retrieved for your feature. Clauses are quoted exactly from source
          documents; workarounds are engineering measures, not legal conclusions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'high', 'medium', 'low'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSeverityFilter(s)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition',
              severityFilter === s ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            )}
          >
            {s === 'all' ? 'All severities' : s}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-500">{conflicts.length} conflict(s)</span>
      </div>

      {conflicts.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No conflicts match this filter — or none were detected for the selected jurisdictions.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-semibold">Jurisdictions</th>
                  <th className="px-4 py-3 font-semibold">Provisions</th>
                  <th className="px-4 py-3 font-semibold">Classification</th>
                  <th className="px-4 py-3 font-semibold">Severity</th>
                  <th className="px-4 py-3 font-semibold">Verification</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {conflicts.map((c) => {
                  const open = expanded === c.id;
                  return (
                    <>
                      <tr key={c.id} className={cn('transition', open ? 'bg-blue-50/40' : 'hover:bg-slate-50')}>
                        <td className="px-4 py-3 font-semibold text-navy-900 whitespace-nowrap">
                          {nameOf(c.jurisdictionA)} ↔ {nameOf(c.jurisdictionB)}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {c.actA} {c.sectionNoA}<br />
                          <span className="text-xs text-slate-500">vs</span><br />
                          {c.actB} {c.sectionNoB}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{c.classification}</td>
                        <td className="px-4 py-3"><SeverityBadge severity={c.severity} /></td>
                        <td className="px-4 py-3"><VerificationBadge status={c.verification} /></td>
                        <td className="px-4 py-3">
                          <button onClick={() => setExpanded(open ? null : c.id)} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Toggle details">
                            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </td>
                      </tr>
                      {open && (
                        <tr key={c.id + '-detail'} className="bg-blue-50/40">
                          <td colSpan={6} className="px-4 pb-5 pt-1">
                            <div className="grid gap-4 lg:grid-cols-2">
                              <div>
                                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Exact clause — {c.actA} {c.sectionNoA} ({c.jurisdictionA})</p>
                                <blockquote className="table-cell-quote"><Quote size={11} className="mb-1 inline text-slate-400" /> {c.clauseA}</blockquote>
                              </div>
                              <div>
                                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Exact clause — {c.actB} {c.sectionNoB} ({c.jurisdictionB})</p>
                                <blockquote className="table-cell-quote"><Quote size={11} className="mb-1 inline text-slate-400" /> {c.clauseB}</blockquote>
                              </div>
                            </div>
                            <div className="mt-4">
                              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Conflict explanation</p>
                              <p className="text-sm leading-relaxed text-slate-700">{c.explanation}</p>
                            </div>
                            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Suggested technical workaround</p>
                              <p className="mt-1 text-sm leading-relaxed text-emerald-900">{c.workaround}</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
