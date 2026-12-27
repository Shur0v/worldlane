export interface Issue {
  id: string;
  issueNumber: number;
  title: string;
  subtitle: string;
  coverImage: string;
  seasonYear: string;
  pageCount: number;
  featuredStory: string;
  description: string;
  isCurrent: boolean;
}

export const ISSUES: Issue[] = [
  {
    id: 'issue-14',
    issueNumber: 14,
    title: 'The Monsoon Edit',
    subtitle: 'Rains, Rivers & The Resurgence of Contemporary Craft',
    coverImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    seasonYear: 'Monsoon 2026',
    pageCount: 224,
    featuredStory: 'The New Guard of Dhaka Style',
    description: 'An exploration of sensory beauty during the rains of Bengal: muslin weaves, contemporary poetry, and the designers rewriting the codes of eveningwear.',
    isCurrent: true,
  },
  {
    id: 'issue-13',
    issueNumber: 13,
    title: 'The Artisans of Bengal',
    subtitle: 'From Heritage Looms to Global Runways',
    coverImage: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    seasonYear: 'Spring 2026',
    pageCount: 208,
    featuredStory: 'Preserving Jamdani in the Digital Century',
    description: 'Master weavers along the Shitalakshya River meet world-renowned fashion innovators in a tribute to living craftsmanship.',
    isCurrent: false,
  },
  {
    id: 'issue-12',
    issueNumber: 12,
    title: 'Dhaka Nocturne',
    subtitle: 'Nightlife, Cinema & Architecture After Dusk',
    coverImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    seasonYear: 'Winter 2025',
    pageCount: 196,
    featuredStory: 'Architects of the Twilight City',
    description: 'A visual celebration of Dhaka when the dusk settles: brutalist shadows, vibrant rooftop culture, and midnight tea culture.',
    isCurrent: false,
  },
  {
    id: 'issue-11',
    issueNumber: 11,
    title: 'The Golden Fiber',
    subtitle: 'Sustainable Luxury & Jute Futures',
    coverImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    seasonYear: 'Autumn 2025',
    pageCount: 212,
    featuredStory: 'Beyond Burlap: The Haute Couture Fiber',
    description: 'Investigating how sustainable luxury fashion houses are turning to organic jute and hand-spun silks.',
    isCurrent: false,
  },
];
