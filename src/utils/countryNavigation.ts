export const audiences = ['all', 'study', 'work'] as const;
export type Audience = typeof audiences[number];

export const countries = [
  { label: 'Australia', href: '/lifestyle' },
  { label: 'Canada', href: '/fashion' },
  { label: 'Germany', href: '/culture' },
  { label: 'Italy', href: '/weddings' },
  { label: 'Japan', href: '/beauty' },
  { label: 'New Zealand', href: '/new-zealand' },
  { label: 'South Korea', href: '/video' },
  { label: 'UAE', href: '/stories' },
  { label: 'United Kingdom', href: '/magazine' },
  { label: 'United States', href: '/icona-people' },
] as const;

export type Country = typeof countries[number];
export type Opening = {
  country: Country['label'];
  sector: Exclude<Audience, 'all'>;
  // Use the canonical session or posting ID, not the program or syndication ID.
  id: string;
  verified: boolean;
  open: boolean;
  opensAt?: number;
  closesAt?: number;
};

// Verified unique human visits in the last seven complete days, by audience.
type Traffic = Partial<Record<Audience, Partial<Record<Country['label'], number>>>>;

export function rankCountries(mode: Audience, openings: readonly Opening[] = [], traffic: Traffic = {}, now = Date.now()) {
  const distinct = new Map<string, Set<string>>();
  for (const item of openings) {
    if (!item.open || !item.verified || !item.id.trim() || (mode !== 'all' && item.sector !== mode)) continue;
    if (item.opensAt !== undefined && !(item.opensAt <= now)) continue;
    if (item.closesAt !== undefined && !(item.closesAt > now)) continue;
    const ids = distinct.get(item.country) ?? new Set<string>();
    ids.add(item.sector + ':' + item.id);
    distinct.set(item.country, ids);
  }
  const score = (country: Country) => distinct.get(country.label)?.size ?? 0;
  const visits = (country: Country) => traffic[mode]?.[country.label] ?? 0;
  return [...countries].sort((a, b) =>
    score(b) - score(a) || (distinct.size ? visits(b) - visits(a) : 0) || a.label.localeCompare(b.label, 'en')
  );
}
