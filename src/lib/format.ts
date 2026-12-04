export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export function truncate(text: string, n: number): string {
  return text.length <= n ? text : text.slice(0, n - 1) + '\u2026';
}
