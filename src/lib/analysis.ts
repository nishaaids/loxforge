import { legalResearchAgent } from './agents/legalResearch';
import { regulatoryAnalysisAgent } from './agents/regulatoryAnalysis';
import { conflictDetectionAgent } from './agents/conflictDetection';
import { architectureAgent } from './agents/architecture';
import { citationVerificationAgent } from './agents/citationVerification';
import type { Analysis, Citation, Obligation, StatuteSection, UploadedDoc } from './types';

export function runAnalysis(params: {
  featureText: string;
  jurisdictionIds: string[];
  uploadedDocs: UploadedDoc[];
  uploadedSections: StatuteSection[];
}): Analysis {
  const { featureText, jurisdictionIds, uploadedDocs, uploadedSections } = params;

  const research = legalResearchAgent(featureText, jurisdictionIds, uploadedSections);
  const retrievedSections = research.sections;

  const reg = regulatoryAnalysisAgent(retrievedSections);
  const obligations: Obligation[] = reg.obligations;

  const sectionById = new Map<string, StatuteSection>(retrievedSections.map((s) => [s.id, s]));
  const cd = conflictDetectionAgent(obligations, sectionById);

  const citations: Citation[] = obligations.flatMap((o) => o.citations);
  const cv = citationVerificationAgent(citations, retrievedSections);

  const arch = architectureAgent(featureText, jurisdictionIds, obligations, cd.conflicts);

  return {
    id: 'anl-' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    featureText,
    jurisdictionIds,
    uploadedDocs,
    retrievedSections,
    obligations,
    conflicts: cd.conflicts,
    citations: cv.citations,
    solution: arch.solution,
    agentRuns: [research.run, reg.run, cd.run, cv.run, arch.run],
  };
}
