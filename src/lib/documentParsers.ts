import * as pdfjs from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { StatuteSection } from './types';

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

export async function extractPdfText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buf }).promise;
  const parts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    parts.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '));
  }
  return parts.join('\n\n');
}

export function extractTxtText(file: File): Promise<string> {
  return file.text();
}

export function parseSectionsFromDocText(text: string, docName: string, jurisdictionId: string): StatuteSection[] {
  const sections: StatuteSection[] = [];
  const re =
    /(?:^|\n)\s*((?:Section|Art(?:icle)?\.?)\s*[A-Z0-9.()\\-]{1,12})[\s.:-]+([^.]{4,120})\.\s*([^\n]{40,900})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const [, no, heading, body] = m;
    const bodyText = body.trim();
    if (bodyText.length < 40) continue;
    sections.push({
      id: 'upl-' + no.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + sections.length,
      jurisdictionId,
      act: docName,
      sectionNo: no.trim(),
      heading: heading.trim(),
      text: bodyText,
      triggers: deriveTriggers(bodyText + ' ' + heading),
      origin: 'uploaded',
      docName,
    });
  }
  return sections;
}

function deriveTriggers(text: string): string[] {
  const t = text.toLowerCase();
  const found: string[] = [];
  for (const kw of [
    'erasure', 'breach', 'notification', 'transfer', 'cross-border', 'international', 'auditor',
    'access', 'encryption', 'security', 'storage', 'store', 'retention', 'delete', 'audit', 'global',
  ]) {
    if (t.includes(kw)) found.push(kw);
  }
  return found;
}
