import {
  FileText, ShieldCheck, Grid3X3, Cpu, GitCompareArrows, ListChecks, Printer, CheckCircle2, AlertOctagon,
} from 'lucide-react';
import type { Analysis } from '@/lib/types';
import { JURISDICTIONS } from '@/lib/corpus';
import { Disclaimer } from '@/components/Disclaimer';
import { VerificationBadge, SeverityBadge } from '@/components/Badges';
import { fmtDateTime } from '@/lib/format';

export function FinalReportPage({ analysis }: { analysis: Analysis }) {
  const verified = analysis.citations.filter((c) => c.verified);
  const unverified = analysis.citations.filter((c) => !c.verified);
  const rightsOk = analysis.solution.mandatoryRights.erasurePreserved && analysis.solution.mandatoryRights.breachDeadlinesPreserved;
  const nameOf = (id: string) => JURISDICTIONS.find((j) => j.id === id)?.name ?? id;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900"><FileText size={20} className="text-blue-700" /> Final report</h2>
          <p className="mt-1 text-sm text-slate-600">Analysis {analysis.id} · {fmtDateTime(analysis.createdAt)}</p>
        </div>
        <button className="btn-secondary" onClick={() => window.print()}><Printer size={15} /> Print / save as PDF</button>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Product summary</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-800">{analysis.featureText}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {analysis.jurisdictionIds.map((id) => (
            <span key={id} className="badge badge-blue">{nameOf(id)}</span>
          ))}
          {analysis.uploadedDocs.map((d) => (
            <span key={d.id} className="badge badge-neutral">Uploaded: {d.name}</span>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Obligations" value={analysis.obligations.length} />
        <Stat label="Conflicts" value={analysis.conflicts.length} />
        <Stat label="Verified citations" value={verified.length} highlight />
        <Stat label="Unverified" value={unverified.length} danger={unverified.length > 0} />
      </div>

      <Section title="Statutory evidence & legal obligations" icon={<ListChecks size={17} />}>
        <div className="space-y-3">
          {analysis.obligations.map((o) => (
            <div key={o.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-navy-900">{o.act} {o.sectionNo}</span>
                <span className="badge badge-neutral">{nameOf(o.jurisdictionId)}</span>
                <span className="badge badge-blue capitalize">{o.category.replace('-', ' ')}</span>
                {o.mandatory ? <span className="badge badge-medium">Mandatory</span> : <span className="badge badge-neutral">Conditional</span>}
              </div>
              <blockquote className="table-cell-quote mt-2">{o.text}</blockquote>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Detected conflicts" icon={<Grid3X3 size={17} />}>
        {analysis.conflicts.length === 0 ? (
          <p className="text-sm text-slate-500">No cross-jurisdictional conflicts were detected for this feature.</p>
        ) : (
          <div className="space-y-3">
            {analysis.conflicts.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-navy-900">{c.classification}</span>
                  <SeverityBadge severity={c.severity} />
                  <VerificationBadge status={c.verification} />
                </div>
                <p className="mt-1 text-xs text-slate-500">{c.actA} {c.sectionNoA} ({c.jurisdictionA}) ↔ {c.actB} {c.sectionNoB} ({c.jurisdictionB})</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{c.explanation}</p>
                <p className="mt-2 rounded-md bg-emerald-50 p-2.5 text-xs leading-relaxed text-emerald-900"><strong>Workaround:</strong> {c.workaround}</p>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Citation verification" icon={<ShieldCheck size={17} />}>
        <p className="text-sm text-slate-700">
          {verified.length} of {analysis.citations.length} quoted clauses matched the source documents exactly
          {unverified.length > 0 && <>; {unverified.length} are marked <strong className="text-red-700">UNVERIFIED</strong> and excluded from compliance conclusions</>}.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {analysis.citations.map((c, i) => (
            <span key={i} className={c.verified ? 'badge badge-verified' : 'badge badge-unverified'}>
              {c.act} {c.sectionNo} · {c.jurisdictionId}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Proposed architecture" icon={<Cpu size={17} />}>
        <div className={`mb-3 rounded-lg p-3 text-sm font-medium ${rightsOk ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
          {rightsOk
            ? 'Mandatory-rights check passed: erasure rights and breach-notification deadlines are preserved in the specification.'
            : 'Mandatory-rights check FAILED: this draft must not be treated as compliant.'}
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">{analysis.solution.architectureSpec}</pre>
      </Section>

      <Section title="Amendment impact" icon={<GitCompareArrows size={17} />}>
        <p className="text-sm text-slate-700">
          Use the Amendment Simulator to test hypothetical re-wordings of retrieved provisions. Any amendment is
          re-checked against mandatory rights before its impact on obligations and conflicts is reported. Latest
          evaluation: <strong>{rightsOk ? 'no rejected amendments recorded in this analysis' : 'see mandatory-rights failure above'}</strong>.
        </p>
      </Section>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`flex items-start gap-2.5 rounded-lg border p-4 ${rightsOk ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
          {rightsOk ? <CheckCircle2 size={16} className="mt-0.5 text-emerald-600" /> : <AlertOctagon size={16} className="mt-0.5 text-red-600" />}
          <p className={`text-xs leading-relaxed ${rightsOk ? 'text-emerald-900' : 'text-red-800'}`}>
            <strong>Compliance status:</strong> {rightsOk
              ? 'Engine-verified draft — verified citations and mandatory-rights checks passed against the demo corpus. Not legal certification.'
              : 'Not compliant as drafted — unresolved mandatory-rights failures.'}
          </p>
        </div>
        <div className="flex items-start gap-2.5 rounded-lg border border-slate-300 bg-slate-50 p-4">
          <AlertOctagon size={16} className="mt-0.5 text-slate-500" />
          <p className="text-xs leading-relaxed text-slate-600"><strong>Synthetic corpus:</strong> all provisions are fictional demo texts, not actual law.</p>
        </div>
      </div>

      <Disclaimer />
    </div>
  );
}

function Stat({ label, value, highlight, danger }: { label: string; value: number; highlight?: boolean; danger?: boolean }) {
  return (
    <div className="stat-card">
      <span className={`text-2xl font-bold ${danger ? 'text-red-600' : highlight ? 'text-blue-700' : 'text-navy-900'}`}>{value}</span>
      <span className="text-xs font-medium text-slate-500">{label}</span>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">{icon}</span>
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}
