import type { Audience, Country, Opening } from '../utils/countryNavigation';

export type Scope = Exclude<Audience, 'all'> | 'both' | 'mixed';
export type Listing = {
  id: string;
  country: Country['label'];
  kind: 'job' | 'intake' | 'scholarship' | 'training';
  canonicalId: string;
  title: string;
  organization: string;
  location: string;
  summary: string;
  requirements: string;
  instructions: string;
  terms: Record<string, string>;
  source: string;
  application: string;
  opens: string;
  closes: string;
  reviewed: string;
  reviewer: string;
  status: 'draft' | 'approved' | 'withdrawn' | 'closed';
  audience: 'work' | 'study';
};
export function visibleTo(scope: Scope, mode: Audience) {
  return mode === 'all' || scope === mode || scope === 'both';
}
export function validSource(raw: string) {
  if (typeof raw !== 'string') return false;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password && !!url.hostname;
  } catch {
    return false;
  }
}
export function validateListing(item: Listing, countries: readonly Country[]) {
  if (!item || !countries.some((c) => c.label === item.country)) return 'Unknown destination';
  if (!['draft', 'approved', 'closed', 'withdrawn'].includes(item.status)) return 'Unknown status';
  if (
    !['job', 'intake', 'training', 'scholarship'].includes(item.kind) ||
    !['study', 'work'].includes(item.audience) ||
    (item.kind === 'job' && item.audience !== 'work') ||
    (['intake', 'scholarship'].includes(item.kind) && item.audience !== 'study')
  )
    return 'Check audience and type';
  if (typeof item.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id))
    return 'Use a unique lowercase slug';
  if (
    ![
      item.canonicalId,
      item.title,
      item.organization,
      item.location,
      item.summary,
      item.requirements,
      item.instructions,
      item.reviewer,
    ].every((s) => typeof s === 'string' && s.trim())
  )
    return 'Incomplete record';
  if (!validSource(item.source) || !validSource(item.application)) return 'Provide secure official links';
  if (
    !item.terms ||
    typeof item.terms !== 'object' ||
    Array.isArray(item.terms) ||
    !Object.values(item.terms).every((v) => typeof v === 'string')
  )
    return 'Invalid terms';
  if (
    ![item.opens, item.closes, item.reviewed].every(
      (t) => typeof t === 'string' && /T.*(Z|[+-]\d\d:\d\d)$/.test(t) && Number.isFinite(Date.parse(t)),
    ) ||
    Date.parse(item.opens) >= Date.parse(item.closes)
  )
    return 'Check dates and time zones';
  return '';
}

export function currentListings(items: readonly Listing[], countries: readonly Country[], now: number) {
  const seen = new Set<string>();
  return items
    .filter((item) => !validateListing(item, countries) && Date.parse(item.reviewed) <= now)
    .sort((a, b) => Date.parse(b.reviewed) - Date.parse(a.reviewed))
    .filter((item) => {
      const key = [item.country, item.kind, item.canonicalId.trim().toLowerCase()].join('|');
      if (item.status === 'draft' || seen.has(key)) return false;
      seen.add(key);
      return item.status === 'approved' && Date.parse(item.opens) <= now && now < Date.parse(item.closes);
    })
    .sort((a, b) => Date.parse(a.closes) - Date.parse(b.closes));
}
export function rankedOpenings(items: Listing[]): Opening[] {
  return items
    .filter((i) => i.kind === 'intake' || i.kind === 'job')
    .map((i) => ({
      id: i.canonicalId.trim().toLowerCase(),
      country: i.country,
      sector: i.audience,
      open: true,
      verified: true,
      opensAt: Date.parse(i.opens),
      closesAt: Date.parse(i.closes),
    }));
}
export function matchesQuery(query: string, fields: string[]) {
  const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '');
  const text = normalize(fields.join(' '));
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
