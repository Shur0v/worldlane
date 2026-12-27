import { HOME_CATEGORY } from './homeSections';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export const CATEGORIES: Category[] = [
  {
    id: HOME_CATEGORY,
    name: 'Home',
    slug: HOME_CATEGORY,
    description: 'Editorial sections and story placements on the WORLDLANE homepage.',
    count: 0,
  },
  {
    id: 'fashion',
    name: 'Fashion',
    slug: 'fashion',
    description: 'High fashion, bespoke tailoring, runway dispatches, and the evolving Dhaka aesthetic.',
    count: 38,
  },
  {
    id: 'beauty',
    name: 'Beauty',
    slug: 'beauty',
    description: 'Conscious wellness, timeless South Asian beauty rituals, artisanal fragrances, and skincare.',
    count: 24,
  },
  {
    id: 'culture',
    name: 'Culture',
    slug: 'culture',
    description: 'Contemporary art, architecture, music, literature, and the creative spirit of Bengal.',
    count: 42,
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Living well: heritage escapes, culinary arts, interior design, and conscious luxury.',
    count: 29,
  },
  {
    id: 'people',
    name: 'Worldlane People',
    slug: 'icona-people',
    description: 'Conversations with pioneers, designers, visionaries, and changemakers redefining our times.',
    count: 19,
  },
  {
    id: 'weddings',
    name: 'Weddings',
    slug: 'weddings',
    description: 'Heirloom couture, iconic venues, royal heritage, and breathtaking celebratory moments.',
    count: 22,
  },
  {
    id: 'magazine',
    name: 'Magazine',
    slug: 'magazine',
    description: 'The physical & digital quarterly print issues of Worldlane. Curated, archived, collectible.',
    count: 14,
  },
  {
    id: 'video',
    name: 'Video',
    slug: 'video',
    description: 'Short documentaries, runway archives, atelier intimate profiles, and visual essays.',
    count: 16,
  },
  {
    id: 'stories',
    name: 'Stories',
    slug: 'stories',
    description: 'Long-form editorial essays, personal reflections, and investigative narratives.',
    count: 31,
  },
];
