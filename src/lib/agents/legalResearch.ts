import { corpusFor } from '../corpus';
import type { StatuteSection } from '../types';
import type { AgentRun } from '../types';

export function legalResearchAgent(featureText: string, jurisdictionIds: string[], uploadedSections: StatuteSection[]): { sections: StatuteSection[]; run: AgentRun } {
  const feature = ' ' + featureText.toLowerCase() + ' ';
  const all = [...corpusFor(jurisdictionIds), ...uploadedSections.filter((s) => jurisdictionIds.includes(s.jurisdictionId))];
  const core = all.filter((s) => s.triggers.includes('erasure') || s.triggers.includes('breach'));
  const coreIds = new Set(core.map((s) => s.id));
  const scored = all
    .filter((s) => !coreIds.has(s.id))
    .map((s) => {
      let score = 0;
      for (const trig of s.triggers) if (feature.includes(trig)) score += 2;
      if (feature.includes(s.heading.toLowerCase())) score += 3;
      const words = s.heading.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
      for (const w of words) if (feature.includes(w)) score += 1;
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 14);
  const sections = [...core, ...scored.map((x) => x.s)];
  return {
    sections,
    run: {
      id: 'legal-research',
      name: 'Legal Research Agent',
      role: 'Retrieves candidate statutory sections for the feature description.',
      summary: `Retrieved ${sections.length} candidate sections across ${jurisdictionIds.length} jurisdictions (${uploadedSections.length} from uploaded documents).`,
      findings: sections.map(
        (s) => `${s.act} ${s.sectionNo} — ${s.heading} [${s.jurisdictionId}${s.origin === 'uploaded' ? ', uploaded: ' + s.docName : ', demo corpus'}]`
      ),
    },
  };
}
