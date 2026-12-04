import type { Obligation, StatuteSection, AgentRun } from '../types';

const CATEGORY_RULES: { category: Obligation['category']; keywords: string[] }[] = [
  { category: 'erasure', keywords: ['erasure', 'delete', 'deletion'] },
  { category: 'breach-notification', keywords: ['breach', 'notif', '72 hours', 'seventy-two', '60 calendar', 'thirty calendar'] },
  { category: 'localization', keywords: ['exclusively within', 'localisation', 'localization', 'territory of india'] },
  { category: 'transfer', keywords: ['transfer', 'cross-border', 'third country', 'outside'] },
  { category: 'audit', keywords: ['audit', 'records', 'on demand', 'compliance review'] },
  { category: 'security', keywords: ['encryption', 'security', 'access control', 'safeguards', 'pseudonymisation'] },
  { category: 'retention', keywords: ['retention', 'cease retention', 'retain', 'seven years'] },
];

function categorize(text: string): Obligation['category'] {
  const t = text.toLowerCase();
  for (const r of CATEGORY_RULES) if (r.keywords.some((k) => t.includes(k))) return r.category;
  return 'general';
}

const MANDATORY_CATEGORIES: Obligation['category'][] = [
  'erasure', 'breach-notification', 'localization',
];

function mandatoryOf(text: string, category: Obligation['category']): boolean {
  const t = text.toLowerCase();
  if (MANDATORY_CATEGORIES.includes(category)) return true;
  if (category === 'transfer' || category === 'security' || category === 'audit' || category === 'retention') {
    return /shall|may only|must|not permitted|exclusive/.test(text);
  }
  return t.includes('shall') || t.includes('must');
}

export function regulatoryAnalysisAgent(sections: StatuteSection[]): { obligations: Obligation[]; run: AgentRun } {
  const obligations: Obligation[] = sections.map((s) => {
    const category = categorize(s.text + ' ' + s.heading);
    return {
      id: `obl-${s.id}`,
      jurisdictionId: s.jurisdictionId,
      act: s.act,
      sectionNo: s.sectionNo,
      text: s.text,
      category,
      mandatory: mandatoryOf(s.text, category),
      citations: [
        { quote: s.text, act: s.act, sectionNo: s.sectionNo, jurisdictionId: s.jurisdictionId, sectionId: s.id, docName: s.docName, verified: true },
      ],
    };
  });
  return {
    obligations,
    run: {
      id: 'regulatory-analysis',
      name: 'Regulatory Analysis Agent',
      role: 'Extracts legal obligations and classifies their mandatory nature.',
      summary: `Extracted ${obligations.length} obligations; ${obligations.filter((o) => o.mandatory).length} classified as mandatory.`,
      findings: obligations.map((o) => `[${o.jurisdictionId}] ${o.act} ${o.sectionNo}: ${o.category} obligation — ${o.mandatory ? 'mandatory' : 'conditional'}`),
    },
  };
}
