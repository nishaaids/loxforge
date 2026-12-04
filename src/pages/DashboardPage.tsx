import {
  Bot, FileSearch, Grid3X3, Cpu, GitCompareArrows, FileText, ShieldCheck, ArrowRight, Upload, Landmark,
} from 'lucide-react';
import type { Analysis, Page } from '@/lib/types';
import { JURISDICTIONS, SYNTHETIC_CORPUS_NOTICE } from '@/lib/corpus';
import { Disclaimer } from '@/components/Disclaimer';
import { fmtDateTime } from '@/lib/format';

const AGENTS = [
  { name: 'Legal Research Agent', icon: <Landmark size={18} />, desc: 'Retrieves statutory sections matching the feature description from the demo corpus and uploaded documents.' },
  { name: 'Regulatory Analysis Agent', icon: <FileText size={18} />, desc: 'Extracts legal obligations from retrieved sections and classifies each as mandatory or conditional.' },
  { name: 'Conflict Detection Agent', icon: <Grid3X3 size={18} />, desc: 'Finds direct contradictions between obligations of different jurisdictions and classifies their severity.' },
  { name: 'Architecture Agent', icon: <Cpu size={18} />, desc: 'Suggests technically compliant workarounds: regional storage, encryption, mediated auditor access, audit trails.' },
  { name: 'Citation Verification Agent', icon: <ShieldCheck size={18} />, desc: 'Checks every quoted clause character-for-character against source documents; unmatched claims are marked UNVERIFIED.' },
  { name: 'Amendment Agent', icon: <GitCompareArrows size={18} />, desc: 'Re-evaluates obligations and specifications after you simulate amended statutory wording.' },
];

interface Props {
  latest: Analysis | null;
  history: Analysis[];
  onNavigate: (p: Page) => void;
}

export function DashboardPage({ latest, history, onNavigate }: Props) {
  const stats = latest
    ? [
        { label: 'Obligations extracted', value: latest.obligations.length },
        { label: 'Conflicts detected', value: latest.conflicts.length },
        { label: 'Verified citations', value: latest.citations.filter((c) => c.verified).length },
        { label: 'Jurisdictions', value: latest.jurisdictionIds.length },
      ]
    : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="overflow-hidden rounded-2xl bg-navy-900 px-6 py-8 text-white lg:px-10 lg:py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">Cross-Jurisdictional Regulatory Conflict Resolver</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight lg:text-4xl">
          Resolve legal conflicts before they reach production
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 lg:text-base">
          LexForge runs six specialized agents over your product features and statutory documents, surfaces exact
          cross-jurisdiction conflicts, and drafts a technically compliant architecture — with every legal claim traced
          to source text.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => onNavigate('new-analysis')}>
            <FileSearch size={16} /> New Analysis <ArrowRight size={16} />
          </button>
          {latest && (
            <button className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20" onClick={() => onNavigate('conflict-matrix')}>
              <Grid3X3 size={16} /> Open latest conflict matrix
            </button>
          )}
        </div>
      </section>

      <Disclaimer />

      <section>
        <h2 className="mb-3 text-lg font-bold text-navy-900">The six agents</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((a) => (
            <div key={a.name} className="card p-5 transition hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                {a.icon}
              </div>
              <h3 className="mt-3 text-sm font-bold text-navy-900">{a.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {latest && stats && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-navy-900">Latest analysis</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="stat-card">
                <span className="text-2xl font-bold text-navy-900">{s.value}</span>
                <span className="text-xs font-medium text-slate-500">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="card mt-4 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Feature under review</p>
            <p className="mt-1 text-sm text-slate-800">{latest.featureText}</p>
            <p className="mt-2 text-xs text-slate-500">Run {fmtDateTime(latest.createdAt)} · {latest.id}</p>
          </div>
        </section>
      )}

      {history.length > 1 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-navy-900">Analysis history</h2>
          <div className="card divide-y divide-slate-100">
            {history.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{a.featureText}</p>
                  <p className="text-xs text-slate-500">{fmtDateTime(a.createdAt)} · {a.conflicts.length} conflicts · {a.jurisdictionIds.join(', ')}</p>
                </div>
                <span className="badge badge-blue shrink-0">{a.id}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900"><Bot size={16} className="text-blue-700" /> Safety rules enforced by the engine</h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
            <li>• No legal citation is ever invented: every clause is quoted from the demo corpus or a document you uploaded.</li>
            <li>• Claims that cannot be matched to source text are marked UNVERIFIED and excluded from compliance conclusions.</li>
            <li>• Mandatory statutory rights — erasure and breach-notification deadlines — are never removed or de-scoped.</li>
            <li>• Business convenience is never prioritized over a mandatory obligation.</li>
            <li>• A report is never marked compliant without citation verification and mandatory-rights checks passing.</li>
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900"><Upload size={16} className="text-blue-700" /> Data sources</h3>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">{SYNTHETIC_CORPUS_NOTICE}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {JURISDICTIONS.map((j) => (
              <span key={j.id} className="badge badge-neutral" title={j.syntheticNote}>
                {j.shortName} · {j.actName}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            You can also upload your own PDF or TXT statutory documents during an analysis; uploaded sections are parsed
            and verified against the exact extracted text.
          </p>
        </div>
      </section>
    </div>
  );
}
