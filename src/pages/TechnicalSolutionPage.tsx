import { Cpu, Server, Lock, ScrollText, ShieldCheck, CheckCircle2, AlertOctagon, Download } from 'lucide-react';
import type { Analysis } from '@/lib/types';
import { Disclaimer } from '@/components/Disclaimer';
import { VerificationBadge } from '@/components/Badges';

export function TechnicalSolutionPage({ analysis }: { analysis: Analysis }) {
  const s = analysis.solution;

  const downloadSpec = () => {
    const content = [
      'LEXFORGE COMPLIANCE-ENGINEERING DRAFT (synthetic demo corpus — not legal counsel)',
      '='.repeat(80),
      '',
      '1. PROBLEM', s.problem, '',
      '2. REGIONAL DATA STORAGE', ...s.regionalStorage.map((x) => ' - ' + x), '',
      '3. ENCRYPTION & ACCESS CONTROL', ...s.encryptionAccess.map((x) => ' - ' + x), '',
      '4. SECURE AUDIT MECHANISMS', ...s.auditMechanisms.map((x) => ' - ' + x), '',
      '5. DATA PROTECTION REQUIREMENTS', ...s.dataProtection.map((x) => ' - ' + x), '',
      '6. MANDATORY-RIGHTS CHECK', ...s.mandatoryRights.notes.map((x) => ' - ' + x), '',
      '7. ARCHITECTURE SPECIFICATION', s.architectureSpec, '',
      '8. POLICY SPECIFICATION', s.policySpec, '',
      '='.repeat(80),
      s.verdictReason,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = analysis.id + '-technical-solution.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900"><Cpu size={20} className="text-blue-700" /> Technical solution</h2>
          <p className="mt-1 text-sm text-slate-600">A structured compliance-engineering draft derived from the retrieved obligations and detected conflicts.</p>
        </div>
        <button className="btn-secondary" onClick={downloadSpec}><Download size={15} /> Export specification</button>
      </div>

      <div className={`rounded-xl border p-5 ${s.verdict === 'engine-verified-draft' ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`badge ${s.verdict === 'engine-verified-draft' ? 'badge-verified' : 'badge-unverified'}`}>
            {s.verdict === 'engine-verified-draft' ? <CheckCircle2 size={13} /> : <AlertOctagon size={13} />}
            {s.verdict === 'engine-verified-draft' ? 'Engine-verified draft' : 'Not certified — do not present as compliant'}
          </span>
          <VerificationBadge status={s.verdict === 'engine-verified-draft' ? 'verified' : 'unverified'} />
        </div>
        <p className={`mt-2 text-sm leading-relaxed ${s.verdict === 'engine-verified-draft' ? 'text-emerald-900' : 'text-red-800'}`}>{s.verdictReason}</p>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-bold text-navy-900">Problem explanation</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{s.problem}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SolutionCard icon={<Server size={17} />} title="Regional data storage" items={s.regionalStorage} />
        <SolutionCard icon={<Lock size={17} />} title="Encryption & access control" items={s.encryptionAccess} />
        <SolutionCard icon={<ScrollText size={17} />} title="Secure audit mechanisms" items={s.auditMechanisms} />
        <SolutionCard icon={<ShieldCheck size={17} />} title="Data protection requirements" items={s.dataProtection} />
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2">
          <span className={`badge ${s.mandatoryRights.erasurePreserved && s.mandatoryRights.breachDeadlinesPreserved ? 'badge-verified' : 'badge-unverified'}`}>
            {s.mandatoryRights.erasurePreserved && s.mandatoryRights.breachDeadlinesPreserved ? <CheckCircle2 size={13} /> : <AlertOctagon size={13} />}
            Mandatory-rights check
          </span>
        </div>
        <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-slate-700">
          {s.mandatoryRights.notes.map((n, i) => <li key={i}>• {n}</li>)}
        </ul>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SpecBlock title="Proposed architecture specification" content={s.architectureSpec} />
        <SpecBlock title="Policy specification" content={s.policySpec} />
      </div>

      <Disclaimer />
    </div>
  );
}

function SolutionCard({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">{icon}</span>
        {title}
      </h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-700">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-blue-600" /> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpecBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-200 bg-navy-900 px-5 py-3">
        <p className="text-xs font-bold uppercase tracking-wide text-blue-400">{title}</p>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap px-5 py-4 text-xs leading-relaxed text-slate-700">{content}</pre>
    </div>
  );
}
