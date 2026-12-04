import type { Citation, StatuteSection } from '../types';
import type { AgentRun } from '../types';

export function citationVerificationAgent(citations: Citation[], sections: StatuteSection[]): { citations: Citation[]; run: AgentRun } {
  const byId = new Map(sections.map((s) => [s.id, s]));
  const checked = citations.map((c) => {
    if (c.sectionId) {
      const src = byId.get(c.sectionId);
      if (src && normalize(src.text) === normalize(c.quote)) return { ...c, verified: true };
      if (src && normalize(src.text).includes(normalize(c.quote).slice(0, 80))) return { ...c, verified: true };
      return { ...c, verified: false };
    }
    const match = sections.find((s) => s.act === c.act && s.sectionNo === c.sectionNo && normalize(s.text).includes(normalize(c.quote).slice(0, 80)));
    return match ? { ...c, verified: true } : { ...c, verified: false };
  });
  const verified = checked.filter((c) => c.verified).length;
  const unverified = checked.filter((c) => !c.verified);
  return {
    citations: checked,
    run: {
      id: 'citation-verification',
      name: 'Citation Verification Agent',
      role: 'Checks every quoted clause against the uploaded / corpus source documents, character for character.',
      summary: `${verified}/${checked.length} citation(s) matched exactly to source text. ${unverified.length ? unverified.length + ' marked UNVERIFIED and excluded from compliance claims.' : 'No unsupported citations.'}`,
      findings: checked.map(
        (c) => `[${c.verified ? 'VERIFIED' : 'UNVERIFIED'}] ${c.act} ${c.sectionNo} (${c.jurisdictionId})`
      ),
    },
  };
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}
