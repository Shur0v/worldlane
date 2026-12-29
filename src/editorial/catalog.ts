import { homeImageFile } from '@/src/data/homeImageFile';
import type { HomeArticle } from '@/src/data/home';
import { countries, type Audience, type Country } from '@/src/utils/countryNavigation';
import { guides } from './guides';
import { featurePhotos } from './readingPhotos';
import resources from './destinations.json';
import entries from './listings.json';
import canadaGuides from './canada-guides.json';
import campuses from './canada-campuses.json';
import jobs from './canada-jobs.json';
import study from './canada-study.json';
import usGuides from './usa-guides.json';
import usCampuses from './usa-campuses.json';
import usStudy from './usa-study.json';
import usJobs from './usa-careers.json';
import seasonal from './usa-seasonal.json';
import jpStudy from './japan-study.json';
import jpJobs from './japan-jobs.json';
import jpGuides from './japan-guides.json';
import { prefectures } from './japan';
import { validateListing, visibleTo, type Listing, type Scope } from './engine';

export const listings = (entries as unknown[]).filter(
  (row): row is Listing => !validateListing(row as Listing, countries) && (row as Listing).status !== 'draft',
);
export const editionDate = '2026-12-28';
export type Story = HomeArticle & {
  scope: Scope;
  destinationName?: Country['label'];
  source?: { name: string; url: string };
  listing?: Listing;
};
const photos = ['d6210', '1f6a5', '9cd24', '80ac6', 'fc216', '7ff62', 'c5788', '48acd', '16b06', 'e609b'];
export function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
function article(
  slug: string,
  title: string,
  scope: Scope,
  topic: string,
  intro: string,
  first: string,
  second: string,
  index: number,
  layout: 1 | 2 | 3,
  country?: Country,
  source?: Story['source'],
  listing?: Listing,
): Story {
  const date = listing?.reviewed.slice(0, 10) || (/^(usa|japan)-/.test(slug) ? '2026-12-29' : editionDate);
  const cover = featurePhotos(slug)?.[0];
  const photo = (n: number) => '/images/home/' + homeImageFile(photos[(index + n) % photos.length]);
  return {
    id: 'wl-' + slug,
    slug,
    scope,
    destinationName: country?.label,
    source,
    listing,
    title,
    excerpt: intro,
    content: [intro, first, second].join('\n\n'),
    category: 'home',
    categoryLabel: topic,
    kicker: topic,
    byline: 'Worldlane Editorial',
    authorId: 'icona-editorial',
    publishedAt: date,
    displayDate: new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    readTime:
      Math.max(2, Math.ceil(([intro, first, second].join(' ').split(/\s+/).length + 240) / 220)) +
      ' min read',
    readingLayout: layout,
    heroImage: cover?.src ?? photo(0),
    coverAlt: cover?.alt,
    galleryImages: [1, 2, 3].map((n) => ({ src: photo(n), alt: '' })),
    tags: [
      topic,
      scope,
      country?.label || '',
      source?.name || '',
      ...(listing
        ? [listing.organization, listing.location, listing.kind, ...Object.values(listing.terms)]
        : []),
    ],
    detail: {
      intro: [intro],
      firstHeading: listing ? 'Requirements' : source ? 'Where to start' : 'What to check',
      firstBody: first,
      galleryBody: listing
        ? Object.entries(listing.terms)
            .map(([k, v]) => k + ' — ' + v)
            .join(' · ')
        : '',
      secondHeading: listing ? 'How to apply' : 'Your next step',
      secondBody: second,
    },
  };
}
export const preparation = guides.map(([scope, topic, title, intro, first, second], i) =>
  article(
    slugify(title),
    title,
    scope,
    topic,
    intro,
    first,
    second,
    i,
    scope === 'both' || scope === 'mixed' ? 1 : 2,
  ),
);
export const directories = countries.flatMap((country, i) =>
  (['study', 'work'] as const).map((sector, j) => {
    const resource = resources[country.label][sector];
    const study = sector === 'study';
    const place =
      country.label === 'UAE'
        ? 'the UAE'
        : ['United Kingdom', 'United States'].includes(country.label)
          ? 'the ' + country.label
          : country.label;
    const title =
      (study ? 'Study in ' : 'Work in ') +
      place +
      (study ? ' — where to find programs' : ' — where to start your search');
    return article(
      slugify(sector + '-in-' + country.label),
      title,
      sector,
      study ? 'Study directory' : 'Work directory',
      resource.text,
      'Start with ' +
        resource.name +
        '. ' +
        (study
          ? 'Save the exact course page and the intake you want. Compare the entry criteria, funding options and deadlines published by the institution.'
          : 'Save the job reference, work location and employer name. Compare the vacancy with the original employer notice and check who may apply.'),
      'Use the destination authority below to check the route for your passport and current residence. This directory is a starting point. It does not confirm a live opening or eligibility.',
      i + j,
      3,
      country,
      resource,
    );
  }),
);
const canada = countries.find((c) => c.label === 'Canada')!;
const usa = countries.find((c) => c.label === 'United States')!;
const japan = countries.find((c) => c.label === 'Japan')!;
export const japanListings = [...jpStudy, ...jpJobs] as Listing[];
export const usListings = [...usStudy, ...usJobs, ...seasonal] as Listing[];
export const canadaListings = [...study, ...jobs] as Listing[];
function countryGuides(country: Country, data: typeof canadaGuides): Story[] {
  return data.map((entry, index) => {
    const story = article(
      (country === japan ? 'japan-' : country === usa ? 'usa-' : 'canada-') + slugify(entry.title),
      entry.title,
      entry.scope === 'study' ? 'study' : 'work',
      entry.topic,
      entry.lead,
      entry.body,
      entry.next,
      index,
      ([1, 2, 3] as const)[index % 3],
      country,
      { name: new URL(entry.url).hostname.replace(/^www\./, ''), url: entry.url },
    );
    return {
      ...story,
      detail: { ...story.detail!, firstHeading: entry.heading, secondHeading: entry.action },
      tags: [...story.tags, 'Bangladesh', entry.body, entry.next],
    };
  });
}
const canadaStories = countryGuides(canada, [...canadaGuides, ...campuses]);
const usStories = countryGuides(usa, [...usGuides, ...usCampuses]);
const japanStories = countryGuides(japan, [...jpGuides, ...prefectures]);

export function listingArticle(item: Listing) {
  return article(
    'opening-' + item.id,
    item.title,
    item.audience,
    item.country === 'Japan'
      ? item.kind === 'intake'
        ? 'University intakes'
        : item.terms.Type || 'Technology jobs'
      : item.kind,
    item.summary,
    item.requirements,
    item.instructions,
    Math.max(0, canadaListings.indexOf(item), usListings.indexOf(item), japanListings.indexOf(item)),
    3,
    countries.find((c) => c.label === item.country),
    { name: item.organization, url: item.source },
    item,
  );
}
export const stories = [...directories, ...preparation];
export const staticStories = [
  ...stories,
  ...canadaStories,
  ...canadaListings.map(listingArticle),
  ...usStories,
  ...usListings.map(listingArticle),
  ...japanStories,
  ...japanListings.map(listingArticle),
  ...listings.filter((i) => !validateListing(i, countries) && i.status === 'approved').map(listingArticle),
];

export function selectStories(
  mode: Audience,
  country: Country | undefined,
  active: Listing[],
  now: number | null = null,
) {
  if (country?.label === 'Canada' || country?.label === 'United States' || country?.label === 'Japan') {
    const guides =
      country.label === 'Japan' ? japanStories : country.label === 'Canada' ? canadaStories : usStories;
    const upcoming =
      country.label === 'Japan' && now
        ? japanListings
            .filter((item) => item.kind === 'intake' && Date.parse(item.opens) > now)
            .map((item) => ({
              ...listingArticle(item),
              listing: undefined,
              kicker: 'Upcoming intakes',
              categoryLabel: 'Upcoming intakes',
            }))
        : [];
    const local = active.filter((a) => a.country === country.label);
    // Alternate news, guidance and campus references in the existing slots.
    const groups = [
      guides.filter((a) => a.scope === 'study' && a.kicker !== 'Campus directory'),
      local.filter((a) => a.audience === 'work').map(listingArticle),
      local.filter((a) => a.audience === 'study').map(listingArticle),
      guides.filter((a) => a.scope === 'work'),
      upcoming,
      guides.filter((a) => a.kicker === 'Campus directory'),
      directories.filter((a) => a.destinationName === country.label),
    ];
    return Array.from({ length: Math.max(...groups.map((g) => g.length)) }, (_, i) =>
      groups.flatMap((g) => (g[i] && visibleTo(g[i].scope, mode) ? [g[i]] : [])),
    ).flat();
  }
  const items = [
    ...active
      .filter(
        (item) =>
          !canadaListings.includes(item) && !usListings.includes(item) && !japanListings.includes(item),
      )
      .map(listingArticle),
    ...stories,
  ].filter(
    (a) =>
      visibleTo(a.scope, mode) && (!country || !a.destinationName || a.destinationName === country.label),
  );
  if (country) return items;
  // Rotate the directory leads through the general guides.
  const local = items.filter((a) => a.source && !a.listing);
  const general = items.filter((a) => !a.source);
  return [
    ...items.filter((a) => a.listing),
    ...Array.from({ length: Math.max(local.length, general.length) }, (_, i) => [local[i], general[i]])
      .flat()
      .filter(Boolean),
  ];
}

// The order here only selects stories. Layouts, media and ad positions stay with the templates.
const homeTopics: Record<string, string[]> = {
  'read-now:lead': ['Planning', 'Admissions', 'Vacancies'],
  'read-now:card': ['Languages', 'Interviews'],
  'read-now:landscape': ['Preparation'],
  'latest-fashion:card': ['Scholarships', 'Contracts', 'Research', 'Training', 'Tuition', 'Skills'],
  'icona-people:lead': ['Verification'],
  'icona-people:square': ['Documents', 'References', 'Recruitment', 'Deadlines'],
  'culture:lead': ['Languages', 'Credentials'],
  'culture:card': ['References', 'Training', 'Skills', 'Documents', 'Applications'],
  'beauty:card': ['Applications', 'Recruitment', 'Deadlines', 'References', 'Skills'],
  'beauty:portrait': ['Documents', 'Preparation'],
  'feature-story:lead': ['Research', 'Credentials'],
  'lifestyle:card': ['Housing', 'Costs', 'Residence', 'Verification'],
};
export function slotStories(
  pool: Story[],
  section: string,
  position: string,
  samples: readonly HomeArticle[],
  page = '',
) {
  if (!pool.length) return [];
  if (section.startsWith('topic:')) {
    const topic = decodeURIComponent(section.slice(6));
    if (position === 'story') return [];
    return pool.filter((a) =>
      topic === 'open opportunities' ? !!a.listing : a.kicker?.toLowerCase() === topic,
    );
  }
  const first = ['cover-stories', 'hero', 'magazine-cover'].includes(section);
  const seed = Array.from(section + position).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 0);
  const offset = first ? 0 : seed % pool.length;
  const topics = page === '/' ? homeTopics[section + ':' + position] : undefined;
  const preferred = (topics || []).flatMap((topic) => pool.filter((item) => item.kicker === topic));
  const ordered = [
    ...preferred,
    ...[...pool.slice(offset), ...pool.slice(0, offset)].filter((item) => !preferred.includes(item)),
  ];
  return samples.map((sample, i) => {
    const story = ordered[i % ordered.length];
    let kicker = story.kicker;
    if (section === 'read-now' && kicker === 'Preparation') kicker = 'Application preparation';
    if (section === 'beauty' && position === 'portrait' && kicker === 'Interviews')
      kicker = 'International interview preparation';
    // Keep the slot's framing for stock artwork only.
    const featured = featurePhotos(story.slug)?.[0];
    return {
      ...sample,
      ...story,
      kicker,
      id: story.id + '-' + i,
      heroImage: featured?.src ?? sample.heroImage,
      thumbnail: featured ?? sample.thumbnail,
      imageCrop: featured ? undefined : sample.imageCrop,
      imageLayers: featured ? undefined : sample.imageLayers,
      videoUrl: sample.videoUrl,
    };
  });
}
