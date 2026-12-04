import type { AgentRun, Conflict, Obligation, StatuteSection } from '../types';

interface ConflictRule {
  classification: string;
  severity: Conflict['severity'];
  categoryA: Obligation['category'];
  jurisdictionA: string;
  categoryB: Obligation['category'];
  jurisdictionB: string;
  explanation: string;
  workaround: string;
}

const RULES: ConflictRule[] = [
  {
    classification: 'Localisation vs. cross-border access',
    severity: 'high',
    categoryA: 'localization',
    jurisdictionA: 'IN-DEMO',
    categoryB: 'audit',
    jurisdictionB: 'US-DEMO',
    explanation:
      'The Indian provision mandates that critical personal data be stored exclusively within India and forbids access from non-notified countries, while the US provision requires granting authorized international auditors access to records. A single shared record store with global auditor access cannot satisfy both texts simultaneously.',
    workaround:
      'Deploy India-resident storage for Indian critical data. Provide auditors with a read-only, in-region review environment: auditors connect through a mediated access layer that renders inspection reports inside the Indian region and exports only aggregated, pseudonymised audit findings, never raw records.',
  },
  {
    classification: 'Breach-notification deadline divergence',
    severity: 'medium',
    categoryA: 'breach-notification',
    jurisdictionA: 'EU-DEMO',
    categoryB: 'breach-notification',
    jurisdictionB: 'US-DEMO',
    explanation:
      'The EU text requires supervisory-authority notification within 72 hours of awareness, whereas the US text allows up to 60 calendar days for individual and Secretary notification. Operating a single unified notification workflow risks either premature inconsistent disclosure or missed statutory timelines.',
    workaround:
      'Implement a breach-orchestration engine that fans out per-jurisdiction notification tasks, each with its own statutory clock measured from the common awareness timestamp. The 72-hour EU clock gates the workflow; US notices are scheduled separately with their own evidence trail.',
  },
  {
    classification: 'Breach-notification deadline divergence',
    severity: 'medium',
    categoryA: 'breach-notification',
    jurisdictionA: 'IN-DEMO',
    categoryB: 'breach-notification',
    jurisdictionB: 'SG-DEMO',
    explanation:
      'The Indian text requires notification to the Board and affected data principals within 72 hours, while the Singapore text allows up to thirty calendar days after the notifiability assessment. A uniform notification SLA cannot satisfy both deadlines without either over-notifying or breaching one regime.',
    workaround:
      'Use per-jurisdiction statutory clocks triggered from one shared incident record. Automate the Indian 72-hour notice first; the Singapore notice is produced by the same engine after the formal notifiability assessment, each with jurisdiction-specific templates.',
  },
  {
    classification: 'Cross-border transfer restriction vs. mandated access',
    severity: 'high',
    categoryA: 'transfer',
    jurisdictionA: 'IN-DEMO',
    categoryB: 'transfer',
    jurisdictionB: 'EU-DEMO',
    explanation:
      'The Indian provision permits transfers only to notified countries and bars access from non-notified countries, while the EU text conditions transfers on safeguards and enforceable data subject rights. The feature of globally accessible records falls under both regimes at once, and each conditions access differently.',
    workaround:
      'Segment data by data-subject residence. Indian-resident data stays in the Indian region; EU-resident data is served from an EU region under documented safeguards. Global access is provided through a policy engine that resolves per-request access based on data subject jurisdiction and auditor clearance.',
  },
  {
    classification: 'Erasure right vs. retention duty',
    severity: 'medium',
    categoryA: 'erasure',
    jurisdictionA: 'EU-DEMO',
    categoryB: 'retention',
    jurisdictionB: 'IN-DEMO',
    explanation:
      'The EU text obliges erasure without undue delay on request, while the Indian text requires retaining processing and audit records for seven years. blanket physical deletion would violate the retention duty; blanket retention would violate the erasure right.',
    workaround:
      'Apply cryptographically erasable pseudonymisation: erase or destroy all directly identifying attributes on request while retaining the minimum statutory audit record as an unrecoverable pseudonym, and record the erasure event in the audit log itself.',
  },
];

function pickObligation(list: Obligation[], jurisdictionId: string, category: Obligation['category']): Obligation | undefined {
  return list.find((o) => o.jurisdictionId === jurisdictionId && o.category === category);
}

export function conflictDetectionAgent(obligations: Obligation[], sectionById: Map<string, StatuteSection>): { conflicts: Conflict[]; run: AgentRun } {
  const conflicts: Conflict[] = [];
  const seen = new Set<string>();
  for (const rule of RULES) {
    const a = pickObligation(obligations, rule.jurisdictionA, rule.categoryA);
    const b = pickObligation(obligations, rule.jurisdictionB, rule.categoryB);
    if (!a || !b) continue;
    const key = [a.id, b.id].sort().join('|') + '|' + rule.classification;
    if (seen.has(key)) continue;
    seen.add(key);
    const oa = sectionById.get(a.citations[0]?.sectionId ?? '');
    const ob = sectionById.get(b.citations[0]?.sectionId ?? '');
    if (!oa || !ob) continue;
    conflicts.push({
      id: 'cfl-' + conflicts.length,
      jurisdictionA: rule.jurisdictionA,
      jurisdictionB: rule.jurisdictionB,
      actA: a.act,
      sectionNoA: a.sectionNo,
      actB: b.act,
      sectionNoB: b.sectionNo,
      clauseA: oa.text,
      clauseB: ob.text,
      explanation: rule.explanation,
      classification: rule.classification,
      severity: rule.severity,
      workaround: rule.workaround,
      citations: [...a.citations, ...b.citations],
      verification: 'verified',
      origin: 'corpus',
    });
  }
  return {
    conflicts,
    run: {
      id: 'conflict-detection',
      name: 'Conflict Detection Agent',
      role: 'Identifies contradictions between obligations of different jurisdictions.',
      summary: conflicts.length
        ? `Found ${conflicts.length} cross-jurisdictional conflict(s) from matched obligation pairs.`
        : 'No conflicts detected for the selected jurisdictions and feature.',
      findings: conflicts.map(
        (c) => `[${c.severity.toUpperCase()}] ${c.classification}: ${c.actA} ${c.sectionNoA} vs ${c.actB} ${c.sectionNoB}`
      ),
    },
  };
}
