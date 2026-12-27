// Opt-in loopback demonstration only. These are synthetic test records.
import type { Opening } from './countryNavigation';

function sample(country: Opening['country'], sector: Opening['sector'], count: number): Opening[] {
  return Array.from({ length: count }, (_, i) => ({
    country, sector, id: String(i), verified: true, open: true,
  }));
}

export const demoOpenings = [
  ...sample('Canada', 'study', 12), ...sample('Canada', 'work', 2),
  ...sample('Germany', 'study', 6), ...sample('Germany', 'work', 18),
  ...sample('Japan', 'study', 2), ...sample('Japan', 'work', 11),
];
