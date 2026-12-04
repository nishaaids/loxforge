import { Scale } from 'lucide-react';

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        <Scale size={14} className="mt-0.5 shrink-0" />
        <p>
          LexForge produces compliance-engineering drafts for informational and technical planning purposes. It does not
          provide formal legal counsel. All legal conclusions require review by qualified legal professionals.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <Scale className="mt-0.5 shrink-0 text-amber-600" size={18} />
        <div>
          <p className="text-sm font-semibold text-amber-900">Legal disclaimer</p>
          <p className="mt-1 text-sm leading-relaxed text-amber-900">
            LexForge produces compliance-engineering drafts for informational and technical planning purposes. It does not
            provide formal legal counsel. All legal conclusions require review by qualified legal professionals.
          </p>
        </div>
      </div>
    </div>
  );
}

export function SyntheticNotice() {
  return (
    <div className="rounded-lg border border-slate-300 border-dashed bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
      <strong className="font-semibold text-slate-700">Synthetic demo corpus.</strong> All statutes in this prototype are
      fictional illustrative texts modeled on common regulatory themes. They are not actual laws and must never be cited
      as real legal authority.
    </div>
  );
}
