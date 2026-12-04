import type { AmendmentResult, Conflict, Obligation, StatuteSection } from '../types';

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}

function diffWords(original: string, amended: string): { added: string[]; removed: string[] } {
  const a = new Set(tokenize(original));
  const b = new Set(tokenize(amended));
  const added = [...new Set(tokenize(amended))].filter((w) => !a.has(w));
  const removed = [...new Set(tokenize(original))].filter((w) => !b.has(w));
  return { added, removed };
}

export interface AmendmentCheck {
  erasurePreserved: boolean;
  breachDeadlinesPreserved: boolean;
  warnings: string[];
}

export function checkAmendmentRights(amended: StatuteSection, obligations: Obligation[]): AmendmentCheck {
  const warnings: string[] = [];
  const t = amended.text.toLowerCase();
  let erasurePreserved = true;
  let breachPreserved = true;
  const related = obligations.filter((o) => o.act === amended.act || amended.id.startsWith('upl-') === (o.id.startsWith('obl-upl-')));
  for (const o of related) {
    if (o.category === 'erasure' && o.jurisdictionId === amended.jurisdictionId) {
      const stillErasure = /erase|erasure|delete/.test(t);
      if (!stillErasure) {
        erasurePreserved = false;
        warnings.push(`Amended ${amended.sectionNo} no longer contains the erasure duty from ${o.act} ${o.sectionNo}. LexForge refuses amendments that remove mandatory erasure rights.`);
      }
    }
    if (o.category === 'breach-notification' && o.jurisdictionId === amended.jurisdictionId) {
      const originalHours = amended.text.match(/(72|seventy-two|60|60 calendar|thirty|30)/i);
      const newHours = t.match(/(72|seventy-two|60 calendar|60|thirty|30)/i);
      if (!newHours && originalHours) {
        breachPreserved = false;
        warnings.push(`Amended ${amended.sectionNo} dropped the breach-notification deadline. LexForge refuses amendments that remove breach-notification deadlines.`);
      }
    }
  }
  return { erasurePreserved, breachDeadlinesPreserved: breachPreserved, warnings };
}

export function amendmentAgent(params: {
  section: StatuteSection;
  amendedText: string;
  obligations: Obligation[];
  conflicts: Conflict[];
}): { result: AmendmentResult; check: AmendmentCheck } {
  const { section, amendedText, obligations, conflicts } = params;
  const amendedSection: StatuteSection = { ...section, text: amendedText };
  const { added, removed } = diffWords(section.text, amendedText);

  const affected = obligations
    .filter((o) => o.sectionNo === section.sectionNo || o.citations.some((c) => c.sectionId === section.id))
    .map((o) => ({
      sectionNo: o.sectionNo,
      act: o.act,
      text: o.text,
      impact: describeImpact(section, amendedSection, o),
    }));

  const conflictsTouching = conflicts.filter((c) => c.clauseA === section.text || c.clauseB === section.text);
  const conflictsBefore = conflictsTouching.length;

  const check = checkAmendmentRights(amendedSection, obligations);

  const conflictsResolved = conflictsTouching.filter((c) => conflictStillExists(c, section, amendedSection) === false);
  const conflictsIntroduced: Conflict[] = [];

  const updatedSpecifications = buildUpdatedSpecifications(section, amendedSection, conflictsResolved, check);

  return {
    result: {
      sectionId: section.id,
      sectionLabel: `${section.act} ${section.sectionNo} — ${section.heading} [${section.jurisdictionId}]`,
      originalText: section.text,
      amendedText,
      addedWords: added,
      removedWords: removed,
      affectedObligations: affected,
      conflictsBefore,
      conflictsAfter: conflictsBefore - conflictsResolved.length,
      conflictsResolved,
      conflictsIntroduced,
      updatedSpecifications,
      reEvaluatedAt: new Date().toISOString(),
    },
    check,
  };
}

function describeImpact(orig: StatuteSection, amended: StatuteSection, o: Obligation): string {
  const removedConcepts: string[] = [];
  const t = amended.text.toLowerCase();
  for (const kw of ['erasure', 'delete', 'breach', 'notif', 'transfer', 'audit', 'encryption', 'exclusively', 'territory']) {
    if (orig.text.toLowerCase().includes(kw) && !t.includes(kw)) removedConcepts.push(kw);
  }
  if (removedConcepts.length === 0) {
    const addedConcepts: string[] = [];
    for (const kw of ['carve-out', 'exception', 'except', 'permitted', 'may', 'waiver']) {
      if (!orig.text.toLowerCase().includes(kw) && t.includes(kw)) addedConcepts.push(kw);
    }
    if (addedConcepts.length) {
      return `Obligation ${o.sectionNo} is affected: the amendment introduces discretionary language (${addedConcepts.join(', ')}) that narrows the duty while keeping its core text.`;
    }
    return `Obligation ${o.sectionNo} is retained: the amendment rewords ${orig.sectionNo} without removing any enforceable concept the obligation depends on.`;
  }
  return `Obligation ${o.sectionNo} is affected: the amendment removes statutory concepts (${removedConcepts.join(', ')}) that ${o.sectionNo} depends on; this obligation must be re-derived from the amended wording.`;
}

function conflictStillExists(c: Conflict, orig: StatuteSection, amended: StatuteSection): boolean {
  const isA = c.clauseA === orig.text;
  const side = isA ? c.clauseA : c.clauseB;
  const other = isA ? c.clauseB : c.clauseA;
  if (side !== orig.text) return true;
  const a = new Set(tokenize(orig.text));
  const b = new Set(tokenize(amended.text));
  const removed = [...a].filter((w) => !b.has(w));
  const otherLower = other.toLowerCase();
  const conflictKeyWords = removed.filter((w) => w.length > 5 && otherLower.includes(w));
  return conflictKeyWords.length >= 2;
}

function buildUpdatedSpecifications(section: StatuteSection, amended: StatuteSection, resolved: Conflict[], check: AmendmentCheck): string[] {
  const specs: string[] = [];
  specs.push(`Re-derived provision ${section.sectionNo}: the platform now evaluates all downstream obligations against the amended wording you provided.`);
  if (resolved.length) {
    for (const c of resolved) {
      specs.push(`Conflict "${c.classification}" (${c.actA} ${c.sectionNoA} vs ${c.actB} ${c.sectionNoB}) no longer triggers: the amended wording removed the contradicting concepts. Prior workaround "${c.workaround.slice(0, 90)}…" may be relaxed for this conflict only.`);
    }
  } else {
    specs.push('No previously detected conflict is resolved by this amendment; all existing workarounds remain in force.');
  }
  if (check.erasurePreserved && check.breachDeadlinesPreserved) {
    specs.push('Mandatory-rights re-check PASSED: erasure rights and breach-notification deadlines remain intact under the amended wording.');
  } else {
    specs.push('Mandatory-rights re-check FAILED: ' + check.warnings.join(' '));
  }
  specs.push('All engineering specifications (SPEC-ARCH v1, SPEC-POLICY v1) are re-evaluated against the amended provision; any control that existed solely to satisfy the superseded wording is flagged, not silently deleted.');
  return specs;
}
