export const HOME_CATEGORY = 'home';

// Keys are stored in Pages & Navigation and in existing homepage placements.
export const HOME_SECTIONS = {
  'Cover stories': { title: 'Cover Stories', placement: 'Cover story' },
  Advertisement: { title: 'Advertisement', placement: null },
  'Read now': { title: 'Read Now', placement: 'Read now' },
  'Latest fashion': { title: 'Latest in Fashion', placement: 'Latest fashion' },
  'Advertisement 2': { title: 'Advertisement 2', placement: null },
  'WORLDLANE People': { title: 'Worldlane Classics', placement: 'WORLDLANE People' },
  Video: { title: 'Latest Videos', placement: 'Video spotlight' },
  Beauty: { title: 'Beauty', placement: 'Beauty edit' },
  'Magazine archive': { title: 'In the Magazine', placement: 'Magazine feature' },
  Culture: { title: 'Culture & Lifestyle', placement: 'Culture spotlight' },
  'Top stories': { title: 'Top Stories', placement: 'Top stories' },
  'Feature story': { title: 'Feature Story', placement: 'Feature story' },
  Lifestyle: { title: 'Teen Vogue', placement: 'Lifestyle' },
  Newsletter: { title: 'Newsletter', placement: null },
} as const;

export type HomeSection = keyof typeof HOME_SECTIONS;
export const HOME_SECTION_ORDER = Object.keys(HOME_SECTIONS) as HomeSection[];
export const LEGACY_HOME_SECTION_ORDER = HOME_SECTION_ORDER.filter(key => key !== 'Advertisement 2').join('\n');

export function homeSectionOrder(value?: string): HomeSection[] {
  if (value === undefined) return [...HOME_SECTION_ORDER];
  return [...new Set(value.split(/\r?\n/).map(line => line.trim()).filter((key): key is HomeSection => Object.hasOwn(HOME_SECTIONS, key)))];
}

export function homeSectionTopics(): string[] {
  return Object.values(HOME_SECTIONS).flatMap(section => section.placement ? [section.title] : []);
}
