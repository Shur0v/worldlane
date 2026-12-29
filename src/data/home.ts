import { homeImageFile } from '@/src/data/homeImageFile';
import { Article, ARTICLES } from './articles';
import { imageCrops } from './imageCrops';
import type { ArticleDestination } from './imagePositions';

export interface HomeArticle extends Article {
  managed?: boolean;
  flags?: boolean[];
  managedBlocks?: import('@/src/utils/adminArticles').AdminBlock[];
  readingLayout?: import('@/src/utils/articleNavigation').ArticleLayout;
  readingSections?: import('@/src/utils/adminArticles').ArticleSection[];
  coverAlt?: string;
  destination?: ArticleDestination;
  placementAt?: number;
  placementOrder?: number;
  placementBefore?: string;
  websiteSlot?: import('@/src/utils/websiteUpload').WebsiteSlot;
  shares?: { destination: ArticleDestination; placedAt: number; order: number }[];
  heroPosition?: string;
  isDemo?: boolean;
  detail?: {
    intro: string[];
    firstHeading: string;
    firstBody: string;
    galleryBody: string;
    secondHeading: string;
    secondBody: string;
  };
  galleryImages?: { src: string; alt: string }[];
  byline?: string;
  displayDate?: string;
  imageCrop?: { height: string; top: string; left?: string; width?: string };
  imageLayers?: { src: string; crop?: { height: string; top: string; left?: string; width?: string } }[];
}

function story(
  id: string,
  title: string,
  image: string,
  kicker: string,
  category: Article['category'] = 'fashion',
  extra: Partial<HomeArticle> = {},
): HomeArticle {
  const existing = ARTICLES.find((article) => article.id === id);
  return {
    slug: id,
    excerpt: '',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-28',
    readTime: '5 min read',
    tags: [],
    ...existing,
    id,
    title,
    heroImage: '/images/home/' + homeImageFile(image),
    kicker,
    category,
    categoryLabel: category,
    ...extra,
    imageCrop: imageCrops[homeImageFile(image)],
  };
}

export const heroStories = [
  story(
    'sara-tendulkar',
    'Sara Tendulkar: “I’d like to believe that romantic soulmates exist”',
    'd6210',
    'In conversation',
    'people',
    {
      byline: 'Sara Hussain',
      displayDate: '8 August 2026',
      imageCrop: { height: '263.8%', top: '-24.89%' },
    },
  ),
  story(
    'spring-trends',
    'Forget Paris—Buyers, Tastemakers, and Trend Forecasters Are Saying Spring 2027 Trends Start in This City',
    '1f6a5',
    'Fashion',
    'fashion',
    {
      byline: 'Sara Hussain',
      displayDate: '8 August 2026',
      imageCrop: { height: '118.71%', top: '-3.01%' },
    },
  ),
  story(
    'fashion-person',
    "I'm a Fashion Person, and These Are the Clothes I Want to Wear From Aligne, Tibi, Vince, COS, and Soft Goat",
    '3c395',
    'Style',
    'fashion',
    {
      byline: 'Sara Hussain',
      displayDate: '8 August 2026',
      imageCrop: { height: '211.04%', top: '0.07%' },
    },
  ),
  story(
    'cover-dhaka-style',
    'The New Guard of Dhaka Style',
    '25e10',
    'Cover Story',
  ),
];
export const readNow = [
  story(
    'cover-dhaka-style',
    'The New Guard of Dhaka Style',
    '25e10',
    'Cover Story',
  ),
  story(
    'sander-lak-cfda',
    'Sander Lak Joins CFDA Calendar Ahead of NYFW',
    'a3550',
    'Fashion',
    'fashion',
    { byline: 'Ari Stark' },
  ),
  story(
    'faces-defining-new-era',
    'The Faces Defining a New Era',
    'bfa3b',
    'People',
    'people',
  ),
];
export const fashion = [
  story(
    'young-bangladeshi-designers',
    'Young Bangladeshi designers are looking beyond nostalgia in transforming familiar textiles and techniques into clothes made for now.',
    '8e8ed',
    'Runway',
    'fashion',
    { byline: 'Zara Ahmed' },
  ),
  story(
    'building-jewellery-wardrobe',
    'Building your jewellery wardrobe? Here’s how to choose pieces that will take you from desk-to-dinner',
    '6a575',
    'Style',
    'fashion',
    { byline: 'Nabila Rahman' },
  ),
  story(
    'style-tennis-sneakers-dresses',
    '6 chic ways to style tennis sneakers with dresses and skirts',
    '347ba',
    'Beauty',
    'fashion',
    { byline: 'Tania Islam' },
  ),
];
export const classics = [
  story(
    'being-chic',
    "You can't just buy your way into being ‘chic’ actually",
    '0b282',
    'Style',
    'fashion',
    {
      byline: 'Nabila Rahman',
      excerpt:
        'Designers, stylists and image-makers creating a visual language that feels unmistakably local and entirely contemporary.',
      imageCrop: { height: '247.5%', top: '-29.74%' },
    },
  ),
  story(
    'modern-jamdani',
    'How a younger generation is bringing jamdani, handloom and artisanal techniques into contemporary wardrobes.',
    '93225',
    'Design',
    'fashion',
    { displayDate: 'Apr 20, 2026' },
  ),
  story(
    'sculptural-gold',
    'Sculptural gold, heirloom references and modern forms are changing how jewellery is worn in Dhaka.',
    '38f44',
    'Jewellery',
  ),
  story(
    'modern-rituals',
    'A considered edit of products, rituals and ideas finding their way into modern routines.',
    '8f5d6',
    'Beauty',
    'beauty',
    { displayDate: 'Jun 1, 2026', imageCrop: { height: '119.16%', top: '0%' } },
  ),
];
export const beauty = [
  story(
    'style-permission',
    'Style Becomes Interesting When It Stops Asking for Permission',
    '22b7b',
    'The Interview',
    'beauty',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'beauty-standards',
    'A leading Bangladeshi model reflects on beauty standards, visibility and what she wants the next generation to inherit',
    '612b3',
    'In Her Words',
    'beauty',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'dhaka-creative',
    'Inside the world of a Dhaka creative whose work moves effortlessly between fashion, art and design',
    'b1a5e',
    'Profile',
    'beauty',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'fall-shirts',
    'Mary Kate and Ashley Are Backing This Tasteful Shirt Trend for Fall',
    '278f1',
    'In Her Words',
    'beauty',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'next-generation',
    'A leading Bangladeshi model reflects on beauty standards, visibility and what she wants the next generation to inherit',
    '9085c',
    'In Her Words',
    'beauty',
    { byline: 'WORLDLANE Conversations' },
  ),
];
export const magazine = [
  story(
    'fall-trends',
    'Just So You Know, the Most Stylish People Will Be Wearing These 5 Trends Come Fall',
    '80ac6',
    'Runway',
    'fashion',
    { byline: 'Zara Ahmed' },
  ),
  story(
    'bag-trends',
    'These Are the 5 Biggest Bag Trends of 2026, Period',
    '07987',
    'Style',
    'fashion',
    { byline: 'Nabila Rahman' },
  ),
  story(
    'bridal-runway',
    "Sheer, Slinky, and Barely There—Copenhagen's Chicest Runway Trend Is Coming for Bridal",
    '1080d',
    'Beauty',
    'weddings',
    { byline: 'Tania Islam' },
  ),
];
export const culture = [
  story(
    'social-rhythm',
    "The restaurants, private gatherings, galleries and creative spaces shaping the city's new social rhythm",
    '238b4',
    'Culture',
    'culture',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'making-traditions',
    "Meet the artisans and designers ensuring Bangladesh's extraordinary making traditions continue to evolve rather than simply survive.",
    'c96b2',
    'Craft',
    'culture',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'hosting',
    'The New Rules of Hosting',
    '7e767',
    'Society',
    'lifestyle',
    {
      byline: 'WORLDLANE Conversations',
      excerpt:
        'Beautiful tables, intimate guest lists and considered details. Entertaining at home is having a quieter renaissance.',
    },
  ),
  story(
    'collectors',
    'Why a younger generation of Bangladeshi collectors is turning its attention toward contemporary artists from the region.',
    'fadcb',
    'Art',
    'culture',
    { byline: 'WORLDLANE Conversations' },
  ),
  story(
    'urban-living',
    'Designers are combining local materials, craftsmanship and restrained modernism to rethink sophisticated urban living.',
    'dcbb6',
    'Design',
    'lifestyle',
    {
      byline: 'WORLDLANE Conversations',
      imageCrop: { height: '235.73%', top: '-29.44%' },
    },
  ),
];
export const topStories = [
  story(
    'understated-beauty',
    'The treatments, specialists and routines behind a more understated approach to beauty.',
    '134b5',
    'Skin',
    'beauty',
    {
      byline: 'Yusuf Karim',
      excerpt:
        'Emerging startups are securing big funding as investors bet on technology, sustainability, and high-growth innovative models.',
    },
  ),
  story(
    'beauty-routines',
    'The treatments, specialists and routines behind a more understated approach to beauty.',
    '3a333',
    'Beauty Notes',
    'beauty',
  ),
  story(
    'evening-fragrance',
    'Five fragrances with enough presence for an evening out, without arriving before you',
    'e1da4',
    'Beauty Notes',
    'beauty',
  ),
  story(
    'five-fragrances',
    'Five fragrances with enough presence for an evening out, without arriving before you do.',
    'beddf',
    'Fragrance',
    'beauty',
    {
      byline: 'Diana Foster',
      excerpt:
        'Emerging startups are securing big funding as investors bet on technology, sustainability, and high-growth innovative models.',
    },
  ),
  story(
    'fragrance-notes',
    'Five fragrances with enough presence for an evening out, without arriving before you',
    'd098f',
    'Beauty Notes',
    'beauty',
  ),
  story(
    'dressing-table',
    'What Is Actually Worth Having on Your Dressing Table?',
    '8bbe7',
    'Beauty Notes',
    'beauty',
  ),
  story(
    'buying-less',
    'Our editors make the case for buying less and choosing better.',
    '03f41',
    'Beauty Notes',
    'beauty',
    {
      byline: 'David Kim',
      displayDate: 'Jun 12, 2026',
      excerpt:
        'Emerging startups are securing big funding as investors bet on technology, sustainability, and high-growth innovative models.',
    },
  ),
  story(
    'editors-table',
    'What Is Actually Worth Having on Your Dressing Table?',
    'c0d8c',
    'Beauty Notes',
    'beauty',
  ),
  story(
    'treatments',
    'The treatments, specialists and routines behind a more understated approach to beauty.',
    'e4506',
    'Beauty Notes',
    'beauty',
  ),
];
export const living = [
  story(
    'dining-now',
    'Where Dhaka Is Dining Now',
    '0a71e',
    'Dining',
    'lifestyle',
    {
      excerpt:
        "From discreet new addresses to established rooms worth returning to, WORLDLANE selects the tables currently defining the city's dining scene.",
    },
  ),
  story(
    'leave-the-city',
    'Five Beautiful Reasons to Leave the City',
    'cfc87',
    'Escapes',
    'lifestyle',
    {
      excerpt:
        'Tea country, quiet beaches and private retreats for when Dhaka begins to feel a little too close.',
    },
  ),
  story(
    'collectors-home',
    "Inside a Collector's Dhaka Home",
    '7666a',
    'Interiors',
    'lifestyle',
    {
      excerpt:
        'Art, objects and memories come together in a residence where nothing feels chosen simply to impress.',
    },
  ),
];
export const homeFilms: HomeArticle[] = [
  { ...fashion[1], id: 'jewellery-film', slug: 'jewellery-film', heroImage: '/images/home/117f3.png', category: 'video', categoryLabel: 'Video', videoUrl: '/videos/vid1.mp4', isDemo: true },
  { ...fashion[0], id: 'runway-film', slug: 'runway-film', title: 'The latest from the runway', heroImage: '/images/home/656e3.webp', category: 'video', categoryLabel: 'Video', videoUrl: '/videos/vid2.mp4', isDemo: true },
  { ...fashion[2], id: 'backstage-film', slug: 'backstage-film', title: 'Behind the curtain', heroImage: '/images/home/10797.png', category: 'video', categoryLabel: 'Video', videoUrl: '/videos/vid3.mp4', isDemo: true },
];
export const homeArticles = [
  ...new Map(
    [
      ...heroStories,
      ...readNow,
      ...fashion,
      ...classics,
      ...beauty,
      ...magazine,
      ...culture,
      ...topStories,
      ...living,
      ...homeFilms,
    ].map((article) => [article.id, article]),
  ).values(),
];
