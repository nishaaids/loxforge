import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, FileText, Trash2, Play, Loader2, CheckCircle2, XCircle, Globe2, Sparkles } from 'lucide-react';
import { JURISDICTIONS } from '@/lib/corpus';
import { DEMO_FEATURE_TEXT, DEMO_JURISDICTION_IDS } from '@/lib/demoData';
import { extractPdfText, extractTxtText, parseSectionsFromDocText } from '@/lib/documentParsers';
import { runAnalysis } from '@/lib/analysis';
import type { Analysis, StatuteSection, UploadedDoc } from '@/lib/types';
import { SyntheticNotice, Disclaimer } from '@/components/Disclaimer';
import { cn } from '@/lib/cn';

interface Props {
  onAnalysisComplete: (a: Analysis) => void;
}

const PIPELINE = [
  { key: 'upload', label: 'Ingest documents' },
  { key: 'research', label: 'Legal Research Agent' },
  { key: 'regulatory', label: 'Regulatory Analysis Agent' },
  { key: 'conflict', label: 'Conflict Detection Agent' },
  { key: 'citation', label: 'Citation Verification Agent' },
  { key: 'architecture', label: 'Architecture Agent' },
];

export function NewAnalysisPage({ onAnalysisComplete }: Props) {
  const [featureText, setFeatureText] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [uploadedSections, setUploadedSections] = useState<StatuteSection[]>([]);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [stage, setStage] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => setStage(-1), []);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const loadDemo = () => {
    setFeatureText(DEMO_FEATURE_TEXT);
    setSelected(DEMO_JURISDICTION_IDS);
  };

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setParsing(true);
    setParseError(null);
    const newDocs: UploadedDoc[] = [];
    const newSections: StatuteSection[] = [];
    for (const file of Array.from(files)) {
      try {
        const isPdf = file.name.toLowerCase().endsWith('.pdf');
        const text = isPdf ? await extractPdfText(file) : await extractTxtText(file);
        if (!text.trim()) throw new Error('no extractable text');
        const target = selected.length ? selected : DEMO_JURISDICTION_IDS;
        let total = 0;
        for (const jid of target) {
          const parsed = parseSectionsFromDocText(text, file.name, jid);
          newSections.push(...parsed);
          total = parsed.length;
        }
        newDocs.push({ id: 'doc-' + Math.random().toString(36).slice(2), name: file.name, kind: isPdf ? 'pdf' : 'txt', chars: text.length, sectionsParsed: total });
      } catch (e) {
        setParseError(`${file.name}: could not extract text (${e instanceof Error ? e.message : 'unknown error'}). TXT files and text-based PDFs work best.`);
      }
    }
    setUploadedSections((prev) => [...prev, ...newSections]);
    setDocs((prev) => [...prev, ...newDocs]);
    setParsing(false);
  }, [selected]);

  const removeDoc = (id: string) => {
    const doc = docs.find((d) => d.id === id);
    if (!doc) return;
    setDocs((d) => d.filter((x) => x.id !== id));
    setUploadedSections((s) => s.filter((x) => x.docName !== doc.name));
  };

  const canRun = featureText.trim().length > 10 && selected.length >= 2 && stage === -1;

  const run = async () => {
    setError(null);
    setStage(0);
    try {
      for (let i = 1; i < PIPELINE.length; i++) {
        await new Promise((r) => setTimeout(r, 350));
        setStage(i);
      }
      const result = runAnalysis({
        featureText: featureText.trim(),
        jurisdictionIds: selected,
        uploadedDocs: docs,
        uploadedSections,
      });
      await new Promise((r) => setTimeout(r, 250));
      onAnalysisComplete(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed unexpectedly.');
      setStage(-1);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-navy-900">New regulatory analysis</h2>
        <p className="mt-1 text-sm text-slate-600">
          Describe the product feature, choose at least two jurisdictions, and optionally upload statutory documents.
          All analysis runs locally against the bundled demo corpus and your uploads.
        </p>
      </div>

      <div className="card space-y-5 p-6">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="feature" className="text-sm font-semibold text-navy-900">Proposed product features</label>
            <button onClick={loadDemo} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800">
              <Sparkles size={13} /> Load sample workflow
            </button>
          </div>
          <textarea
            id="feature"
            rows={4}
            value={featureText}
            onChange={(e) => setFeatureText(e.target.value)}
            placeholder="e.g. A global healthcare company stores customer information in India and Europe and allows international auditors to access relevant records."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
            <Globe2 size={15} className="text-blue-700" /> Jurisdictions (select at least two)
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {JURISDICTIONS.map((j) => {
              const active = selected.includes(j.id);
              return (
                <button
                  key={j.id}
                  onClick={() => toggle(j.id)}
                  className={cn(
                    'rounded-lg border px-3.5 py-3 text-left transition',
                    active ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-navy-900">{j.name}</span>
                    {active ? <CheckCircle2 size={16} className="text-blue-700" /> : <span className="h-4 w-4 rounded-full border border-slate-300" />}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{j.actName}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-navy-900">Legal documents (PDF / TXT)</label>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-slate-500 transition hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-700"
          >
            <Upload size={22} />
            <span className="text-sm font-medium">{parsing ? 'Extracting text…' : 'Click to upload statutory documents'}</span>
            <span className="text-xs">Text-based PDFs and plain-text files. Sections are parsed and verified against exact text.</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.txt"
            multiple
            className="hidden"
            onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
          />
          {parseError && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600"><XCircle size={13} /> {parseError}</p>
          )}
          {docs.length > 0 && (
            <ul className="mt-3 space-y-2">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <FileText size={16} className="text-blue-700" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">{d.name}</p>
                      <p className="text-xs text-slate-500">
                        {d.kind.toUpperCase()} · {d.chars.toLocaleString()} characters · {d.sectionsParsed} section(s) parsed
                        {d.sectionsParsed === 0 && ' — no "Section X" headings detected; stored for reference'}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => removeDoc(d.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove document">
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button className="btn-primary w-full justify-center" disabled={!canRun} onClick={run}>
          {stage >= 0 ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
          {stage >= 0 ? 'Agents running…' : 'Run six-agent analysis'}
        </button>
        {!canRun && stage === -1 && (
          <p className="text-center text-xs text-slate-500">Enter a feature description and select at least two jurisdictions to begin.</p>
        )}
      </div>

      {stage >= 0 && (
        <div className="card p-6">
          <h3 className="text-sm font-bold text-navy-900">Agent pipeline</h3>
          <ul className="mt-4 space-y-3">
            {PIPELINE.map((p, i) => {
              const done = stage > i;
              const active = stage === i;
              return (
                <li key={p.key} className="flex items-center gap-3">
                  {done ? (
                    <CheckCircle2 size={17} className="text-emerald-600" />
                  ) : active ? (
                    <Loader2 size={17} className="animate-spin text-blue-700" />
                  ) : (
                    <span className="h-[17px] w-[17px] rounded-full border-2 border-slate-200" />
                  )}
                  <span className={cn('text-sm', done ? 'text-slate-700' : active ? 'font-semibold text-blue-800' : 'text-slate-400')}>{p.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <SyntheticNotice />
      <Disclaimer />
    </div>
  );
}
