export type Page =
  | 'dashboard'
  | 'new-analysis'
  | 'conflict-matrix'
  | 'technical-solution'
  | 'amendment-simulator'
  | 'final-report';

export interface Jurisdiction {
  id: string;
  name: string;
  shortName: string;
  region: string;
  actName: string;
  syntheticNote: string;
}

export interface StatuteSection {
  id: string;
  jurisdictionId: string;
  act: string;
  sectionNo: string;
  heading: string;
  text: string;
  triggers: string[];
  origin: 'corpus' | 'uploaded';
  docName?: string;
}

export interface UploadedDoc {
  id: string;
  name: string;
  kind: 'pdf' | 'txt' | 'pasted';
  chars: number;
  sectionsParsed: number;
}

export type ObligationCategory =
  | 'erasure'
  | 'breach-notification'
  | 'localization'
  | 'transfer'
  | 'security'
  | 'audit'
  | 'retention'
  | 'general';

export interface Citation {
  quote: string;
  act: string;
  sectionNo: string;
  jurisdictionId: string;
  sectionId?: string;
  docName?: string;
  verified: boolean;
}

export interface Obligation {
  id: string;
  jurisdictionId: string;
  act: string;
  sectionNo: string;
  text: string;
  category: ObligationCategory;
  mandatory: boolean;
  citations: Citation[];
}

export type Severity = 'high' | 'medium' | 'low';
export type VerificationStatus = 'verified' | 'unverified';

export interface Conflict {
  id: string;
  jurisdictionA: string;
  jurisdictionB: string;
  actA: string;
  sectionNoA: string;
  actB: string;
  sectionNoB: string;
  clauseA: string;
  clauseB: string;
  explanation: string;
  classification: string;
  severity: Severity;
  workaround: string;
  citations: Citation[];
  verification: VerificationStatus;
  origin: 'corpus' | 'amendment';
}

export interface AgentRun {
  id: string;
  name: string;
  role: string;
  summary: string;
  findings: string[];
}

export interface MandatoryRightsCheck {
  erasurePreserved: boolean;
  breachDeadlinesPreserved: boolean;
  notes: string[];
}

export interface TechnicalSolution {
  problem: string;
  regionalStorage: string[];
  encryptionAccess: string[];
  auditMechanisms: string[];
  dataProtection: string[];
  architectureSpec: string;
  policySpec: string;
  mandatoryRights: MandatoryRightsCheck;
  verdict: 'engine-verified-draft' | 'not-certified';
  verdictReason: string;
}

export interface Analysis {
  id: string;
  createdAt: string;
  featureText: string;
  jurisdictionIds: string[];
  uploadedDocs: UploadedDoc[];
  retrievedSections: StatuteSection[];
  obligations: Obligation[];
  conflicts: Conflict[];
  citations: Citation[];
  solution: TechnicalSolution;
  agentRuns: AgentRun[];
}

export interface AmendmentResult {
  sectionId: string;
  sectionLabel: string;
  originalText: string;
  amendedText: string;
  addedWords: string[];
  removedWords: string[];
  affectedObligations: { sectionNo: string; act: string; text: string; impact: string }[];
  conflictsBefore: number;
  conflictsAfter: number;
  conflictsResolved: Conflict[];
  conflictsIntroduced: Conflict[];
  updatedSpecifications: string[];
  reEvaluatedAt: string;
}
