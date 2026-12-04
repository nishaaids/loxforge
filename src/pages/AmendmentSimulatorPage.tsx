import { useMemo, useState } from 'react';
import {
  GitCompareArrows, Loader2, CheckCircle2, ArrowRight, Sparkles, ShieldAlert, FileText,
} from 'lucide-react';
import type { Analysis, AmendmentResult } from '@/lib/types';
import { SAMPLE_AMENDMENTS } from '@/lib/demoData';
import { amendmentAgent } from '@/lib/agents/amendmentAgent';
import { Disclaimer } from '@/components/Disclaimer';
import { fmtDateTime } from '@/lib/format';

export function AmendmentSimulatorPage({ analysis, onNavigate }: { analysis: Analysis; onNavigate: () => void }) {
  const amendable = analysis.retrievedSections.filter((s) => s.origin === 'corpus');
  const [sectionId, setSectionId] = useState(amendable[0]?.id ?? '');
  const [amendedText, setAmendedText] = useState('');
  const [result, setResult] = useState<AmendmentResult | null>(null);
  const [check, setCheck] = useState<ReturnType<typeof amendmentAgent>['check'] | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const section = useMemo(() => amendable.find((s) => s.id === sectionId), [amendable, sectionId]);

  const applySample = () => {
    const sample = SAMPLE_AMENDMENTS.find((s) => s.sectionId === sectionId) ?? SAMPLE_AMENDMENTS[0];
    if (sample.sectionId !== sectionId) {
      setSectionId(sample.sectionId);
    }
    setAmendedText(SAMPLE_AMENDMENTS.find((s) => s.sectionId === sectionId)?.amendedText ?? sample.amendedText);
  };

  const run = async () => {
    if (!section || amendedText.trim().length < 20) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setCheck(null);
    await new Promise((r) => setTimeout(r, 600));
    try {
      const { result: res, check: chk } = amendmentAgent({
        section,
        amendedText: amendedText.trim(),
        obligations: analysis.obligations,
        conflicts: analysis.conflicts,
      });
      setCheck(chk);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Amendment evaluation failed.');
    } finally {
      setRunning(false);
    }
  };

  if (!section) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="card p-10 text-center text-sm text-slate-500">No corpus provisions available to amend in this analysis.</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900"><GitCompareArrows size={20} className="text-blue-700" /> Amendment simulator</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter hypothetical amended wording for a retrieved provision. The Amendment Agent diffs old and new text,
          re-derives affected obligations, re-runs conflict analysis, and refuses amendments that strip mandatory rights.
        </p>
      </div>

      <div className="card space-y-4 p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-900">Provision to amend</label>
            <select
              value={sectionId}
              onChange={(e) => { setSectionId(e.target.value); setResult(null); setCheck(null); }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {amendable.map((s) => (
                <option key={s.id} value={s.id}>{s.act} {s.sectionNo} — {s.heading} [{s.jurisdictionId}]</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-900">Quick start</label>
            <button onClick={applySample} className="btn-secondary w-full justify-center">
              <Sparkles size={15} /> Load a sample amendment for this provision
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-900">Original text (read-only, from source document)</label>
          <blockquote className="table-cell-quote max-h-28 overflow-y-auto">{section.text}</blockquote>
        </div>

        <div>
          <label htmlFor="amended" className="mb-1.5 block text-sm font-semibold text-navy-900">Hypothetical amended wording</label>
          <textarea
            id="amended"
            rows={5}
            value={amendedText}
            onChange={(e) => setAmendedText(e.target.value)}
            placeholder="Paste or write the hypothetical amended statutory wording here…"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button className="btn-primary w-full justify-center" onClick={run} disabled={running || amendedText.trim().length < 20}>
          {running ? <Loader2 size={16} className="animate-spin" /> : <GitCompareArrows size={16} />}
          {running ? 'Re-evaluating…' : 'Compare & re-run conflict analysis'}
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {result && check && (
        <div className="space-y-5">
          <div className={`rounded-xl border p-5 ${check.erasurePreserved && check.breachDeadlinesPreserved ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
            <div className="flex items-center gap-2">
              {check.erasurePreserved && check.breachDeadlinesPreserved
                ? <CheckCircle2 size={18} className="text-emerald-600" />
                : <ShieldAlert size={18} className="text-red-600" />}
              <p className={`text-sm font-bold ${check.erasurePreserved && check.breachDeadlinesPreserved ? 'text-emerald-900' : 'text-red-800'}`}>
                {check.erasurePreserved && check.breachDeadlinesPreserved
                  ? 'Mandatory-rights re-check PASSED — evaluation accepted'
                  : 'Amendment REJECTED as drafted — mandatory rights removed'}
              </p>
            </div>
            {check.warnings.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm text-red-800">
                {check.warnings.map((w, i) => <li key={i}>• {w}</li>)}
              </ul>
            )}
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-bold text-navy-900">Provision diff — {result.sectionLabel}</h3>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-red-700">Original provision</p>
                <div className="rounded-lg border border-red-200 bg-red-50/60 p-3 text-xs leading-relaxed text-slate-700">{result.originalText}</div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">Amended provision (hypothetical)</p>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs leading-relaxed text-slate-700">{result.amendedText}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.removedWords.length > 0 && <span className="badge badge-unverified">Removed: {result.removedWords.join(', ')}</span>}
              {result.addedWords.length > 0 && <span className="badge badge-verified">Added: {result.addedWords.join(', ')}</span>}
              {result.addedWords.length === 0 && result.removedWords.length === 0 && <span className="badge badge-neutral">No substantive word-level change detected</span>}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-bold text-navy-900">Affected obligations</h3>
            {result.affectedObligations.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No extracted obligation depended directly on this provision.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {result.affectedObligations.map((o, i) => (
                  <li key={i} className="rounded-lg border border-slate-200 p-3.5">
                    <p className="text-xs font-semibold text-navy-900">{o.act} {o.sectionNo}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{o.impact}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-6">
            <h3 className="flex items-center justify-between text-sm font-bold text-navy-900">
              Conflict re-analysis
              <span className="text-xs font-medium text-slate-500">Before: {result.conflictsBefore} · After: {result.conflictsAfter}</span>
            </h3>
            {result.conflictsBefore === 0 && <p className="mt-2 text-sm text-slate-500">No detected conflict referenced this provision.</p>}
            {result.conflictsResolved.length > 0 && (
              <ul className="mt-3 space-y-3">
                {result.conflictsResolved.map((c) => (
                  <li key={c.id} className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <p className="text-xs font-bold text-emerald-900">Resolved: {c.classification}</p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900">{c.actA} {c.sectionNoA} ↔ {c.actB} {c.sectionNoB}</p>
                  </li>
                ))}
              </ul>
            )}
            {result.conflictsBefore > 0 && result.conflictsResolved.length === 0 && (
              <p className="mt-2 text-sm text-slate-600">No conflict was resolved by this amendment; all workarounds remain in force.</p>
            )}
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-bold text-navy-900">Updated specifications</h3>
            <ul className="mt-3 space-y-2.5">
              {result.updatedSpecifications.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700">
                  <FileText size={14} className="mt-1 shrink-0 text-blue-600" /> {s}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Re-evaluated {fmtDateTime(result.reEvaluatedAt)}</p>
            <button className="btn-secondary mt-4" onClick={onNavigate}>
              View updated conflict matrix & report <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
