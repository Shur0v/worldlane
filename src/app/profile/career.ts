import type { Fields } from './eligibility';
export type Career = { summary: Fields; jobs: Fields[]; skills: Fields[]; certificates: Fields[] };
export type Group = keyof Career;
export function parseCareer(raw: string): Career {
  const fields = (x: unknown): x is Fields =>
    !!x && typeof x === 'object' && !Array.isArray(x) && Object.values(x).every((v) => typeof v === 'string');
  try {
    const record = JSON.parse(raw);
    if (
      fields(record.summary) &&
      [record.jobs, record.skills, record.certificates].every((a) => Array.isArray(a) && a.every(fields))
    )
      return record;
  } catch {
    /* Empty browser storage. */
  }
  return { summary: {}, jobs: [], skills: [], certificates: [] };
}
export function duration(start: string, end: string) {
  if (!start || !end) return '';
  const month = (s: string) => Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7));
  const n = month(end) - month(start) + 1;
  if (!(n > 0)) return '';
  return [n >= 12 ? Math.floor(n / 12) + ' yr' : '', n % 12 ? (n % 12) + ' mo' : '']
    .filter(Boolean)
    .join(' ');
}
export function validity(expiry: string, today: string) {
  if (!expiry || !today) return '';
  const days = (Date.parse(expiry) - Date.parse(today)) / 86400000;
  return (
    (days < 0 ? 'Expired' : days === 0 ? 'Expires today' : days <= 30 ? 'Expires soon' : 'Expires') +
    ' · ' +
    expiry
  );
}
export function issue(group: Group, d: Fields, today: string) {
  if (group !== 'summary' && !d.title?.trim()) return 'Enter a name or title.';
  if (group === 'jobs') {
    if (d.start > today.slice(0, 7) || (!d.current && d.end > today.slice(0, 7)))
      return 'Employment dates must be in the past or current month.';
    if (!d.current && d.end && d.end < d.start) return 'The end month must be on or after the start month.';
  }
  if (group === 'certificates') {
    if (d.issue > today) return 'Check the issue date. It is in the future.';
    if (d.expiry && d.expiry < d.issue) return 'The expiration date precedes the issue date.';
  }
  return '';
}
