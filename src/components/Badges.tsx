import { BadgeCheck, AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import type { VerificationStatus } from '@/lib/types';

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return status === 'verified' ? (
    <span className="badge badge-verified"><BadgeCheck size={13} /> Verified</span>
  ) : (
    <span className="badge badge-unverified"><AlertOctagon size={13} /> Unverified</span>
  );
}

export function SeverityBadge({ severity }: { severity: 'high' | 'medium' | 'low' }) {
  const map = {
    high: { cls: 'badge-high', icon: <AlertOctagon size={13} />, label: 'High' },
    medium: { cls: 'badge-medium', icon: <AlertTriangle size={13} />, label: 'Medium' },
    low: { cls: 'badge-low', icon: <Info size={13} />, label: 'Low' },
  } as const;
  const m = map[severity];
  return <span className={`badge ${m.cls}`}>{m.icon} {m.label}</span>;
}

export function NeutralBadge({ children }: { children: React.ReactNode }) {
  return <span className="badge badge-neutral">{children}</span>;
}

export function BlueBadge({ children }: { children: React.ReactNode }) {
  return <span className="badge badge-blue">{children}</span>;
}
