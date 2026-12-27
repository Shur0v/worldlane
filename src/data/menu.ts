export interface NavItem {
  label: string;
  href: string;
  category?: string;
  badge?: string;
}

export const TICKER_ITEMS = [
  'FREE TO READ . ALWAYS',
  'ISSUE 14 - THE MONSOON EDIT',
  'DHAKA . SYLHET. CHATTOGRAM',
  'NEW STORIES EVERY THURSDAY',
  'ENGLISH LANGUAGE . BANGLADESH MADE',
  'FREE TO READ . ALWAYS',
];

// Keep the catalog order stable for the existing workspace page and menu IDs.
export const CATEGORY_PAGE_ITEMS: NavItem[] = [
  { label: 'FASHION', href: '/fashion', category: 'fashion' },
  { label: 'BEAUTY', href: '/beauty', category: 'beauty' },
  { label: 'CULTURE', href: '/culture', category: 'culture' },
  { label: 'LIFESTYLE', href: '/lifestyle', category: 'lifestyle' },
  { label: 'WORLDLANE PEOPLE', href: '/icona-people', category: 'people' },
  { label: 'WEDDINGS', href: '/weddings', category: 'weddings' },
  { label: 'MAGAZINE', href: '/magazine', category: 'magazine' },
  { label: 'VIDEO', href: '/video', category: 'video' },
  { label: 'STORIES', href: '/stories', category: 'stories' },
];

export function magazineFirst<T extends { href: string; group?: string }>(items: T[]): T[] {
  const main = (item: T) => !item.group || item.group === 'Main navigation';
  const first = items.findIndex(main);
  const magazine = items.findIndex(item => main(item) && item.href === '/magazine');
  if (magazine <= first) return items;
  return [...items.slice(0, first), items[magazine], ...items.slice(first, magazine), ...items.slice(magazine + 1)];
}

export const MAIN_NAV_ITEMS = magazineFirst(CATEGORY_PAGE_ITEMS);

export const FOOTER_COLUMNS = [
  {
    title: 'SECTIONS',
    links: [
      { label: 'Fashion & Runway', href: '#fashion' },
      { label: 'Beauty & Wellness', href: '/beauty' },
      { label: 'Arts & Culture', href: '/culture' },
      { label: 'Lifestyle & Escapes', href: '/lifestyle' },
      { label: 'Worldlane People Interviews', href: '#icona-people' },
      { label: 'Bridal & Weddings', href: '/weddings' },
      { label: 'Cinematic Video Archive', href: '/video' },
    ],
  },
  {
    title: 'THE MAGAZINE',
    links: [
      { label: 'Current Issue (Issue 14)', href: '/magazine' },
      { label: 'Print Subscriptions', href: '/subscription' },
      { label: 'Digital Archive (Issues 1–13)', href: '/magazine' },
      { label: 'Stockists & Bookshops', href: '#stockists' },
      { label: 'Order Back Copies', href: '#order' },
      { label: 'Editorial Masthead', href: '#masthead' },
    ],
  },
  {
    title: 'COMPANY & PRESS',
    links: [
      { label: 'About Worldlane Magazine', href: '/about' },
      { label: 'Editorial Integrity Policy', href: '#editorial-policy' },
      { label: 'Careers & Fellowships', href: '/career' },
      { label: 'Press Kit & Media Pack', href: '#press' },
      { label: 'Advertising & Brand Partnerships', href: '#advertising' },
      { label: 'Contact The Editors', href: '#contact' },
    ],
  },
];

export const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://instagram.com', label: '@worldlanemagazine' },
  { name: 'X / Twitter', href: 'https://x.com', label: '@worldlanemagazine' },
  { name: 'YouTube', href: 'https://youtube.com', label: 'Worldlane Films' },
  { name: 'LinkedIn', href: 'https://linkedin.com', label: 'Worldlane Media' },
  { name: 'Spotify', href: 'https://spotify.com', label: 'Worldlane Soundtracks' },
];

export const COMPANY_NAV_ITEMS: NavItem[] = [
  { label: "ADVERTIZE", href: "/advertize" },
  { label: "SUBMIT STORY", href: "/submit-story" },
  { label: "CONTACT", href: "/contact" },
  { label: "CAREER", href: "/career" },
  { label: "SUBSCRIPTION", href: "/subscription" },
];
