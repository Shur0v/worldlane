import { categoryTopicNames, categoryTopicSlug } from './categoryTopics';
import { HOME_SECTIONS, HOME_SECTION_ORDER, type HomeSection } from './homeSections';
import type { WorkspacePage, WorkspacePlacement, WorkspaceRecord } from './adminWorkspace';
import { visibleHomeSections } from '../utils/homepage';

export type ImageSize = readonly [width: number, height: number];
export type ImageRule = { preset: 'square' | 'magazine' } | { preset: 'custom'; width: number; height: number };
export type ImageRules = Record<string, ImageRule>;
export type ArticleDestination = { page: string; section: string; position: string };
export type VideoFormat = 'story' | 'content';
export type ImagePosition = { id: string; label: string; size: ImageSize; featured?: boolean; video?: VideoFormat; legacy?: boolean };
export type ImageSectionDefinition = {
  id: string;
  label: string;
  positions: readonly ImagePosition[];
  kind: 'article' | 'issue' | 'image';
};

export const SQUARE_IMAGE: ImageSize = [1254, 1254];
export const MAGAZINE_IMAGE: ImageSize = [1365, 2048];
export const ARTICLE_COVERS: Record<1 | 2 | 3, ImageSize> = { 1: [894, 616], 2: [628, 517], 3: [1920, 826] };
export const ARTICLE_IMAGES = {
  single: [1200, 900], galleryLeft: [558, 332], galleryRight: [320, 332], split: [427, 494], wideSplit: [630, 494],
} as const satisfies Record<string, ImageSize>;

const card: ImagePosition = { id: 'card', label: 'Story cards', size: [400, 268] };
const sized = (position: ImagePosition, size: ImageSize, label: string = position.label): ImagePosition => ({ ...position, size, label });
const role = (id: string, label: string, size: ImageSize): ImagePosition => ({ id, label, size });
const legacy = (position: ImagePosition): ImagePosition => ({ ...position, legacy: true });
const managedCard: ImagePosition = { ...card, size: [600, 400] };
const wide: ImagePosition = { id: 'lead', label: 'Wide lead', size: [1300, 616], featured: true };
const square: ImagePosition = { id: 'square', label: 'Square cards', size: SQUARE_IMAGE };
const magazine: ImagePosition = { id: 'cover', label: 'Magazine covers', size: MAGAZINE_IMAGE };
export const VIDEO_FORMATS = {
  story: { id: 'story', label: 'Story Video', size: [1080, 1920], video: 'story' },
  content: { id: 'content', label: 'Content Video', size: [1920, 1080], video: 'content' },
} as const satisfies Record<VideoFormat, ImagePosition>;
const photo = (size: ImageSize): ImagePosition => ({ id: 'photo', label: 'Section images', size });
const section = (id: string, label: string, positions: readonly ImagePosition[] = [card], kind: ImageSectionDefinition['kind'] = 'article'): ImageSectionDefinition =>
  ({ id, label, positions, kind });

export const MAGAZINE_ARCHIVE = section('issue-archive', 'Magazine Archive', [magazine], 'issue');
export const homeImageSection = (name: HomeSection) => name.toLowerCase().replaceAll(' ', '-');
const beautyPositions = [sized(card, [220, 259], 'Story list'), role('portrait', 'Portrait cards', [301, 384])];
const videoCarousel = (format: VideoFormat) => [sized(VIDEO_FORMATS[format], [463, 823], VIDEO_FORMATS[format].label)];
const homeSections = HOME_SECTION_ORDER.map(name => {
  const label = HOME_SECTIONS[name].title;
  const id = homeImageSection(name);
  if (name === 'Newsletter') return section(id, label, [photo([700, 460])], 'image');
  if (!HOME_SECTIONS[name].placement) return section(id, name, [photo([1300, 200])], 'image');
  if (name === 'Cover stories') return section(id, label, [wide]);
  if (name === 'Feature story') return section(id, label, [wide]);
  if (name === 'Read now') return section(id, label, [
    { ...wide, label: 'Lead story', size: [667, 581] },
    { ...card, label: 'Portrait story', size: [285, 369] },
    { ...card, id: 'landscape', label: 'Landscape story', size: [276, 162] },
  ]);
  if (name === 'WORLDLANE People') return section(id, label, [sized(wide, [660, 400], 'Classics lead'), sized(square, card.size, 'Story cards')]);
  if (name === 'Top stories') return section(id, label, [sized(card, [400, 367], 'Column lead'), role('mini', 'Small portrait', [110, 162])]);
  if (name === 'Beauty') return section(id, label, beautyPositions);
  if (name === 'Culture') return section(id, label, [sized(wide, [616, 400], 'Centre lead'), sized(card, [301, 192], 'Side cards')]);
  if (name === 'Lifestyle') return section(id, label, [sized(card, [420, 300], 'Story list')]);
  if (name === 'Video') return section(id, label, videoCarousel('content'));
  if (name === 'Magazine archive') return section(id, label, [wide, card, legacy(sized(magazine, card.size, 'Cover story cards'))]);
  return section(id, label);
});
const hero = (size: ImageSize = wide.size) => section('hero', 'Cover stories', [{ ...wide, size }]);
const rows = (...items: [id: string, label: string, positions?: readonly ImagePosition[]][]) =>
  items.map(([id, label, positions]) => section(id, label, positions));
const editorialSections: Record<string, ImageSectionDefinition[]> = {
  '/': homeSections,
  '/fashion': [hero(), ...rows(
    ['latest-fashion', 'Latest Fashion', [sized(wide, [616, 589], 'Lead story'), sized(card, [301, 220], 'Landscape cards'), role('tall', 'Portrait cards', [301, 360])]],
    ['designer-spotlight', 'Designer Spotlight', [sized(wide, [616, 662], 'Lead portrait'), sized(card, [301, 355], 'Portrait cards')]],
    ['fashion-videos', 'Fashion Videos', videoCarousel('content')],
    ['more-fashion', 'More in Fashion'],
  )],
  '/beauty': [hero([674, 723]), ...rows(
    ['latest-beauty', 'Latest in Beauty', [sized(wide, [688, 481], 'Lead story'), sized(card, [153, 174], 'Story list')]],
    ['features-beauty', 'Beauty Features', [wide, card]],
    ['more-beauty', 'More in Beauty'],
    ['video', 'Beauty Videos', videoCarousel('content')],
  )],
  '/culture': [hero([1300, 811]), ...rows(
    ['latest-culture', 'Latest in Culture', [sized(card, [465, 435])]],
    ['features-culture', 'Culture Features', [sized(wide, [660, 400], 'Classics lead'), card]],
    ['culture-travel', 'Culture & Travel', [sized(wide, [860, 348]), card]],
    ['more-culture', 'More in Culture'],
    ['video', 'Culture Videos', videoCarousel('content')],
  )],
  '/lifestyle': [hero([1300, 563]), ...rows(
    ['latest-lifestyle', 'Latest in Lifestyle', [sized(card, [400, 435])]],
    ['lifestyle-feature', 'Lifestyle Feature', [wide]],
    ['features-lifestyle', 'Lifestyle Features', [sized(wide, [616, 346], 'Centre lead'), sized(card, [301, 192], 'Side cards')]],
    ['more-lifestyle', 'More in Lifestyle'],
    ['video', 'Lifestyle Videos', videoCarousel('content')],
  )],
  '/icona-people': [hero(), ...rows(
    ['people-latest', 'Latest in WORLDLANE People', [sized(wide, [506, 454], 'Centre lead'), sized(square, [153, 174], 'Story list')]],
    ['people-video-editorial', 'Video Editorial', [sized(card, [400, 435])]],
    ['people-classics', 'WORLDLANE Classics', [sized(wide, [660, 400], 'Classics lead'), sized(square, card.size, 'Story cards')]],
    ['people-magazine', 'In the Magazine', [wide, sized(magazine, card.size, 'Story cards')]],
    ['people-culture', 'Culture & Society', [sized(wide, [616, 306], 'Centre lead'), sized(square, [301, 192], 'Side cards')]],
    ['people-latest-feature', 'People & Voices', [wide, legacy(sized(square, card.size, 'Story cards'))]],
    ['people-videos', 'People Videos', videoCarousel('content')],
    ['more-people', 'More in WORLDLANE People', [sized(square, card.size, 'Story cards')]],
  )],
  '/weddings': [hero(), ...rows(
    ['latest-weddings', 'Real Weddings', [sized(card, [406, 393])]],
    ['wedding-planning', 'Wedding Planning', [sized(wide, [650, 616], 'Planning feature'), legacy(card)]],
    ['wedding-magazine', 'In the Magazine', [wide, card]],
    ['video', 'Wedding Videos', videoCarousel('content')],
    ['more-weddings', 'More in Weddings'],
  )],
  '/magazine': [
    section('magazine-cover', 'Magazine Cover Story', [{ id: 'cover', label: 'Cover image panel', size: [769, 616], featured: true }]),
    section('hero', 'Additional Cover Stories', [legacy(wide)]),
    section('magazine-covers', 'Digital Covers', [sized(magazine, [351, 496], 'Cover strip')]),
    MAGAZINE_ARCHIVE,
    ...rows(
      ['magazine-editorials', 'Magazine Editorials', [sized(wide, [651, 498], 'Centre lead'), sized(card, [283, 300], 'Left card'), role('right', 'Right card', [280, 300])]],
      ['magazine-latest-videos', 'Latest Videos', [sized(wide, [860, 348]), card]],
      ['in-magazine', 'In the Magazine', [wide, sized(magazine, card.size, 'Story cards')]],
      ['more-magazine', 'More in Magazine'],
    ),
  ],
  '/video': [
    section('hero', 'Video Covers', [sized(VIDEO_FORMATS.story, [629, 823])]),
    ...[
      ['latest-videos', 'Latest Videos'],
      ['off-the-cuff', 'Off the Cuff'],
      ['in-the-bag', 'In the Bag'],
      ['icona-world', 'WORLDLANE World'],
      ['life-in-looks', 'Life in Looks'],
      ['now-serving', 'Now Serving'],
      ['diary-of-a-model', 'Diary of a Model'],
    ].map(([id, label]) => section(id, label, [sized(VIDEO_FORMATS.content, [406, 310])])),
    section('video-archive', 'Video Archive', [sized(VIDEO_FORMATS.story, [406, 607])]),
  ],
  '/stories': [hero(), ...rows(
    ['stories-latest', 'Latest Stories', [sized(wide, [457, 454], 'Centre lead'), sized(card, [153, 174], 'Story list')]],
    ['stories-trends', 'Trending Stories'],
    ['stories-classics', 'Classics', [sized(wide, [660, 400], 'Classics lead'), card]],
    ['stories-feature', 'Featured Stories', [wide, legacy(card)]],
    ['more-stories', 'More Stories'],
    ['video', 'Story Videos', videoCarousel('story')],
    ['beauty', 'Beauty', beautyPositions],
  )],
};
const companySections: Record<string, ImageSectionDefinition[]> = {
  '/about': [section('about-hero', 'About Hero', [photo([1920, 826])], 'image'), section('about-body', 'About Photography', [photo([620, 450])], 'image'), section('about-videos', 'Videos', [photo([640, 360])], 'image'), section('about-latest', 'Latest Stories', [card], 'image')],
  '/career': [section('career-work', 'Working at WORLDLANE', [photo([600, 450])], 'image'), section('career-create', 'Create with WORLDLANE', [photo([400, 500])], 'image')],
  '/subscription': [section('subscription-content', 'Subscription Images', [photo([600, 450])], 'image')],
  '/submit-story': [section('submission-photos', 'Submission Photography', [photo([400, 500])], 'image')],
  '/advertize': [section('submission-photos', 'Advertising Photography', [photo([400, 500])], 'image')],
  '/contact': [],
};
const companyHeroSizes: Record<string, ImageSize> = {
  '/contact': [1920, 576], '/career': [1920, 513], '/subscription': [1920, 638],
  '/advertize': [1920, 669], '/submit-story': [1920, 537],
};
export const COMPANY_IMAGE_PAGES = Object.keys(companySections);
const utilitySections = [
  section('newsletter', 'Newsletter', [photo([700, 460])], 'image'),
  section('advertisement', 'Advertisement', [photo([1300, 200])], 'image'),
];

export function imagePage(slug: string) {
  return slug === 'home' ? '/' : `/${categoryTopicSlug(slug)}`;
}

export function topicImageSection(topic: string) {
  return `topic:${encodeURIComponent(topic.trim().toLowerCase())}`;
}

export function imageSections(page: string, topics: readonly string[] = []): ImageSectionDefinition[] {
  const base = Object.hasOwn(companySections, page) ? [
    ...(companyHeroSizes[page] ? [section('company-hero', 'Page Hero', [photo(companyHeroSizes[page])], 'image')] : []),
    ...companySections[page],
  ] : Object.hasOwn(editorialSections, page) ? editorialSections[page] : [
    hero(), section('latest', 'Latest Stories', [managedCard]),
  ];
  const collection = [...base, ...utilitySections.filter(item => !base.some(entry => entry.id === item.id))];
  if (page !== '/' && !Object.hasOwn(companySections, page)) {
    for (const topic of topics) {
      if (page === '/magazine' && topic === 'Subscribe') continue;
      collection.push(section(topicImageSection(topic), topic, page === '/video' ? [VIDEO_FORMATS.content, VIDEO_FORMATS.story] : [page === '/icona-people' ? square : managedCard]));
    }
  }
  return collection;
}

export const imageRuleKey = (page: string, section: string, position?: string) =>
  position ? `${page}|${section}|${position}` : `${page}|${section}`;

export function validImageRule(rule: unknown): rule is ImageRule {
  if (!rule || typeof rule !== 'object' || !('preset' in rule)) return false;
  if (rule.preset === 'square' || rule.preset === 'magazine') return Object.keys(rule).length === 1;
  if (rule.preset !== 'custom' || !('width' in rule) || !('height' in rule) || Object.keys(rule).length !== 3) return false;
  const { width, height } = rule;
  return typeof width === 'number' && typeof height === 'number' && Number.isSafeInteger(width) && Number.isSafeInteger(height)
    && width >= 1 && height >= 1 && width / height >= 0.25 && width / height <= 4;
}

export function destinationSections(category: WorkspaceRecord, pages: WorkspacePage[], placements: WorkspacePlacement[]) {
  const pathname = imagePage(category.fields.slug);
  const page = pages.find(item => item.path === pathname);
  if (page?.visible === false || category.status !== 'Active') return [];
  const sections = imageSections(pathname, categoryTopicNames(category.fields.slug, category.fields.subcategories));
  if (pathname === '/') {
    const shown = new Set(visibleHomeSections(page?.content?.sections, placements).map(homeImageSection));
    return sections.filter(item => item.kind === 'article' && shown.has(item.id));
  }
  const sequence = page?.content?.sections;
  const allowed = sequence && sequence !== 'Cover\nLatest stories\nFeatured stories\nRelated content\nNewsletter'
    ? new Set(sequence.split('\n').map(key => key.trim())) : undefined;
  const heroVisible = allowed?.has('hero') || allowed?.has('category-hero') || allowed?.has('magazine-cover');
  return sections.filter(item => item.kind !== 'image' && (!allowed || allowed.has(item.id)
    || (item.id === 'hero' || item.id === 'magazine-cover' || item.id.startsWith('topic:')) && heroVisible
    || (item.kind === 'issue' && allowed.has('magazine-covers'))));
}

export function articleDestinationKey(destination: ArticleDestination) {
  return imageRuleKey(destination.page, destination.section, destination.position);
}
