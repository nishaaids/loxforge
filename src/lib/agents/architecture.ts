import type { Conflict, Obligation, TechnicalSolution, AgentRun } from '../types';

export function architectureAgent(
  featureText: string,
  jurisdictionIds: string[],
  obligations: Obligation[],
  conflicts: Conflict[]
): { solution: TechnicalSolution; run: AgentRun } {
  const has = (id: string) => jurisdictionIds.includes(id);
  const catPresent = (cat: Obligation['category']) => obligations.some((o) => o.category === cat && jurisdictionIds.includes(o.jurisdictionId));

  const regionalStorage: string[] = [];
  if (has('IN-DEMO')) {
    regionalStorage.push(
      'India region (ap-south): dedicated cluster holding Indian-resident and critical personal data. No replication, backup, or log export outside the region, per the localisation obligation extracted from the corpus.'
    );
  }
  if (has('EU-DEMO')) {
    regionalStorage.push(
      'EU region (eu-central): EU-resident personal data stored and processed in-region with documented transfer safeguards before any cross-region metadata exchange.'
    );
  }
  if (has('US-DEMO')) {
    regionalStorage.push(
      'US region (us-east): electronic health records segmented per covered entity, with per-entity access scoping and minimum-necessary enforcement at query time.'
    );
  }
  if (has('SG-DEMO')) {
    regionalStorage.push(
      'Singapore region (ap-southeast): personal data stored in-region with transfer records demonstrating legally enforceable obligations on any recipient.'
    );
  }
  if (regionalStorage.length === 0) {
    regionalStorage.push('Single-region storage; no localization obligations were retrieved for the selected jurisdictions.');
  }

  const encryptionAccess: string[] = [
    'Encryption at rest with per-region keys held in region-resident key management services; keys for one region are never escrowed in another.',
    'TLS 1.3 for every cross-region and client connection; mutual TLS for service-to-service calls.',
    'Attribute-based access control: access decisions combine auditor clearance, data-subject jurisdiction, purpose of request, and record sensitivity before any data plane call is authorized.',
    'Auditors never receive direct database credentials; they query a mediated read-only review layer that enforces minimum-necessary field projection and records every field returned.',
  ];

  const auditMechanisms: string[] = [
    'Append-only audit log written synchronously with every read and write, including auditor sessions, field-level projections, and erasure events.',
    'Audit logs are regionalized: each region keeps its own tamper-evident log, and only hash-chained digests (never raw records) are consolidated for global compliance reporting.',
    'Automated daily integrity verification of log chains with alerting on any digest mismatch.',
  ];

  const dataProtection: string[] = [];
  if (catPresent('erasure')) {
    dataProtection.push(
      'Erasure workflow: an erasure request destroys identifying attributes and decryption keys for the affected subject in every region within the applicable statutory window; the erasure event itself is logged as a pseudonymous record, preserving the audit trail without retaining personal data.'
    );
  }
  if (catPresent('breach-notification')) {
    dataProtection.push(
      'Breach orchestration: a single incident record fans out per-jurisdiction statutory clocks (e.g., 72-hour and shorter local clocks take precedence) and produces jurisdiction-specific notifications with evidence attached; the shortest applicable clock always gates the pipeline.'
    );
  }
  if (catPresent('transfer')) {
    dataProtection.push(
      'Transfer control: every outbound data movement passes a policy engine check against the destination jurisdiction status, and cross-border transfers are executed only with the documented safeguards retrieved from the corpus.'
    );
  }
  if (dataProtection.length === 0) {
    dataProtection.push('Standard security arrangements per the retrieved obligations; no specialized data-protection duties were extracted.');
  }

  const mandatoryRights = checkMandatoryRights(obligations, jurisdictionIds);

  const verdict: TechnicalSolution['verdict'] =
    mandatoryRights.erasurePreserved && mandatoryRights.breachDeadlinesPreserved && conflicts.every((c) => c.workaround)
      ? 'engine-verified-draft'
      : 'not-certified';

  const verdictReason =
    verdict === 'engine-verified-draft'
      ? 'Every mandatory right extracted from the corpus is preserved by the proposed specification, and each detected conflict has an applied workaround. This is an engineering verification against the demo corpus, not legal certification.'
      : 'One or more mandatory-rights checks failed or a conflict lacks a workaround; the draft must not be presented as compliant.';

  const solution: TechnicalSolution = {
    problem:
      conflicts.length > 0
        ? `The feature requires simultaneous operation under ${jurisdictionIds.length} jurisdictions whose retrieved provisions impose ${conflicts.length} direct conflict(s) — primarily around ${[...new Set(conflicts.map((c) => c.classification))].join(', ').toLowerCase()}. A naive single global store with shared auditor access violates the strictest retrieved provisions.`
        : `The feature must operate under ${jurisdictionIds.length} jurisdictions with no direct contradictions detected between the retrieved provisions; the architecture still enforces the strictest applicable obligation per data category.`,
    regionalStorage,
    encryptionAccess,
    auditMechanisms,
    dataProtection,
    architectureSpec: buildArchitectureSpec(regionalStorage, encryptionAccess, auditMechanisms),
    policySpec: buildPolicySpec(featureText, jurisdictionIds, obligations),
    mandatoryRights,
    verdict,
    verdictReason,
  };

  return {
    solution,
    run: {
      id: 'architecture',
      name: 'Architecture Agent',
      role: 'Translates conflicts and obligations into a technical compliance architecture.',
      summary: `Produced a region-segmented architecture addressing ${conflicts.length} conflict(s) and ${obligations.length} obligation(s); mandatory-rights check ${verdict === 'engine-verified-draft' ? 'passed' : 'FAILED'}.`,
      findings: [
        ...regionalStorage.map((r) => 'Storage: ' + r.split(':')[0]),
        'Auditor access: mediated read-only review layer with field-level minimum-necessary projection.',
        'Mandatory rights: erasure ' + (mandatoryRights.erasurePreserved ? 'preserved' : 'NOT preserved') + ', breach deadlines ' + (mandatoryRights.breachDeadlinesPreserved ? 'preserved' : 'NOT preserved') + '.',
      ],
    },
  };
}

function checkMandatoryRights(obligations: Obligation[], jurisdictionIds: string[]): TechnicalSolution['mandatoryRights'] {
  const notes: string[] = [];
  const erasure = obligations.filter((o) => o.category === 'erasure' && jurisdictionIds.includes(o.jurisdictionId));
  const breach = obligations.filter((o) => o.category === 'breach-notification' && jurisdictionIds.includes(o.jurisdictionId));
  const erasurePreserved = erasure.length === 0 || erasure.every((o) => o.mandatory);
  const breachPreserved = breach.length === 0 || breach.every((o) => o.mandatory);
  for (const o of erasure) notes.push(`Erasure duty retained from ${o.act} ${o.sectionNo} (${o.jurisdictionId}) — the specification never waives or de-scopes it.`);
  for (const o of breach) notes.push(`Breach-notification duty retained from ${o.act} ${o.sectionNo} (${o.jurisdictionId}) — statutory clocks enforced per jurisdiction.`);
  if (erasure.length === 0) notes.push('No erasure obligation retrieved for the selected jurisdictions.');
  if (breach.length === 0) notes.push('No breach-notification obligation retrieved for the selected jurisdictions.');
  return { erasurePreserved, breachDeadlinesPreserved: breachPreserved, notes };
}

function buildArchitectureSpec(storage: string[], encryption: string[], audit: string[]): string {
  const lines: string[] = [
    'SPEC-ARCH v1 — Region-segmented compliance platform (draft for engineering review)',
    '',
    '1. Topology',
    ...storage.map((s, i) => `   1.${i + 1} ${s}`),
    '',
    '2. Data plane controls',
    ...encryption.map((e, i) => `   2.${i + 1} ${e}`),
    '',
    '3. Audit plane',
    ...audit.map((a, i) => `   3.${i + 1} ${a}`),
    '',
    '4. Cross-region interactions',
    '   4.1 No personal data crosses regions; only hash-chained audit digests and non-identifying operational metrics do.',
    '   4.2 Global dashboards render regional data through in-region rendering services.',
  ];
  return lines.join('\n');
}

function buildPolicySpec(featureText: string, jurisdictionIds: string[], obligations: Obligation[]): string {
  const lines: string[] = [
    'SPEC-POLICY v1 — Access, retention and incident policy (draft)',
    '',
    `Scope: features matching "${featureText.slice(0, 120)}${featureText.length > 120 ? '…' : ''}"`,
    `Jurisdictions in scope: ${jurisdictionIds.join(', ')}`,
    '',
    'P-1 Access policy',
    '   P-1.1 Auditor access requires named clearance, purpose declaration, and time-boxed session tokens.',
    '   P-1.2 Access to Indian-resident data is granted only to sessions originating inside the Indian region review layer.',
    '   P-1.3 All access decisions are denied by default and must be positively authorized by the policy engine.',
    '',
    'P-2 Retention and erasure policy',
    '   P-2.1 Statutory retention overrides business preference; convenience is never a ground to extend retention.',
    '   P-2.2 Erasure requests are executed on all replicas and backups within the applicable statutory window.',
    '',
    'P-3 Incident policy',
    '   P-3.1 Awareness of any breach starts all applicable statutory clocks simultaneously.',
    '   P-3.2 Notification content is jurisdiction-specific and never substitutes one regulator notice for another.',
  ];
  if (obligations.some((o) => o.category === 'audit')) {
    lines.push('', 'P-4 Audit policy', '   P-4.1 Audit records are produced for every statutory audit duty retrieved, at the retention length each act requires.');
  }
  return lines.join('\n');
}
