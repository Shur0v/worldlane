import type { ArticleLayout } from './articleNavigation';
import type { ArticleDestination, VideoFormat } from '@/src/data/imagePositions';

export type AdminImage = { src: string; name: string; design?: number; alt?: string; width?: number; height?: number };
export type AdminBlock = { id: string; title: string; description: string; images: AdminImage[]; layout: 'row' | 'grid' };
export type TextSection = { id: string; kind: 'paragraph' | 'heading'; text: string };
export type ImageAlignment = 'full' | 'left' | 'right';
export type ImageSection = { id: string; kind: 'image'; image: AdminImage | null; alignment?: ImageAlignment };
export type ArticleSection =
  | TextSection
  | ImageSection
  | { id: string; kind: 'intro' | 'text'; text: TextSection[] }
  | { id: string; kind: 'gallery'; images: [ImageSection, ImageSection] }
  | { id: string; kind: 'split'; side: 'left' | 'right'; photo: ImageSection; text: TextSection[] }
  | { id: string; kind: 'break' };

export type AdminArticle = {
  id: string;
  title: string;
  writer: string;
  readTime: string;
  subtitle: string;
  excerpt?: string;
  description: string;
  categories: string[];
  categoryId?: string;
  subcategories: string[];
  cover: AdminImage | null;
  thumbnail?: AdminImage;
  destination?: ArticleDestination;
  websitePlacement?: import('./websiteUpload').WebsitePlacement;
  video?: { src: string; format: VideoFormat };
  blocks: AdminBlock[];
  sections?: ArticleSection[];
  readingLayout?: ArticleLayout;
  status: 'Draft' | 'Published' | 'Scheduled';
  publishDate: string;
  editorialDate?: string;
  visibility: 'Public' | 'Private';
  features: boolean[];
  updatedAt?: string;
  // Bundled articles may link to their static public page.
  publicPath?: string;
};

export const ADMIN_FEATURES = [
  'Feature on homepage', 'Feature in category', 'Editor’s pick',
  'Show in trending stories', 'Show in stories carousel',
];
export const ARTICLE_MIN_WORDS = 50;
export const ARTICLE_MAX_SECTIONS = 500;

export const paragraphsOf = (text: string) => text.replace(/\r\n?/g, '\n').split(/\n[\t ]*\n+/).map(part => part.trim()).filter(Boolean);

export function articleSections(article: AdminArticle): ArticleSection[] {
  if (article.sections) return article.sections;
  const paragraphs = (text: string, key: string): ArticleSection[] => paragraphsOf(text)
    .map((value, index) => ({ id: `${key}-p${index}`, kind: 'paragraph', text: value }));
  return [
    ...paragraphs(article.description, 'intro'),
    ...article.blocks.flatMap((block, index): ArticleSection[] => [
      ...(block.title.trim() ? [{ id: `block-${index}-heading`, kind: 'heading' as const, text: block.title }] : []),
      ...paragraphs(block.description, `block-${index}`),
      ...block.images.filter(image => image.design === undefined).map((image, i) => ({ id: `block-${index}-image-${i}`, kind: 'image' as const, image })),
    ]),
  ];
}

export function sectionText(section: ArticleSection): TextSection[] {
  if (section.kind === 'paragraph' || section.kind === 'heading') return [section];
  return section.kind === 'intro' || section.kind === 'text' || section.kind === 'split' ? section.text : [];
}

export function sectionImages(section: ArticleSection): ImageSection[] {
  if (section.kind === 'image') return [section];
  if (section.kind === 'gallery') return section.images;
  return section.kind === 'split' ? [section.photo] : [];
}

export function articlePartCount(sections: ArticleSection[]) {
  return sections.reduce((count, row) => count + 1 + (row.kind === 'split' ? row.text.length + 1
    : row.kind === 'intro' || row.kind === 'text' ? row.text.length : row.kind === 'gallery' ? row.images.length : 0), 0);
}

export function visibleArticleSections(sections: ArticleSection[]) {
  const hasText = (part: TextSection) => !!part.text.trim();
  const content = sections.flatMap((row): ArticleSection[] => {
    switch (row.kind) {
      case 'intro':
      case 'text':
      case 'split': {
        const text = row.text.filter(hasText);
        return text.length || row.kind === 'split' && row.photo.image ? [{ ...row, text }] : [];
      }
      case 'image': return row.image ? [row] : [];
      case 'gallery': return row.images.some(slot => slot.image) ? [row] : [];
      case 'break': return [row];
      default: return hasText(row) ? [row] : [];
    }
  });
  return content.filter((row, index) => row.kind !== 'break' || index > 0 && index < content.length - 1);
}

export function articleBody(sections: ArticleSection[]) {
  return sections.flatMap(sectionText).flatMap(section => section.kind === 'paragraph' && section.text.trim() ? [section.text.trim()] : []).join('\n\n');
}

const segmenter = new Intl.Segmenter(['bn', 'en'], { granularity: 'word' });
export function articleWordCount(sections: ArticleSection[]) {
  let count = 0;
  for (const { isWordLike } of segmenter.segment(articleBody(sections))) if (isWordLike) count++;
  return count;
}

export function articleReadTime(words: number) {
  return words > 0 ? `${Math.ceil(words / 220)} min read` : '';
}

export const normalizedCategory = (name?: string) => name === 'People & Voices' ? 'Worldlane People' : name;

export const publicationFields = {
  category: 'Choose a main category before publishing.',
  title: 'Write a headline before publishing.',
  writer: 'Enter the writer’s name before publishing.',
  cover: 'Upload an article cover before publishing.',
  body: 'Write at least 50 words in the article body before publishing.',
} as const;
export function missingPublicationFields(article: AdminArticle, validCategory: boolean, words: number) {
  return (Object.keys(publicationFields) as (keyof typeof publicationFields)[]).filter(key => !({
    category: validCategory, title: !!article.title.trim(), writer: !!article.writer.trim(),
    cover: !!article.cover?.src, body: words >= ARTICLE_MIN_WORDS,
  })[key]);
}

export function createArticleTemplate(layout: ArticleLayout): ArticleSection[] {
  const paragraph = (id: string): TextSection => ({ id, kind: 'paragraph', text: '' });
  const heading = (id: string): TextSection => ({ id, kind: 'heading', text: '' });
  const photo = (id: string): ImageSection => ({ id, kind: 'image', image: null });
  return [
    { id: 'opening', kind: 'intro', text: [paragraph('first-paragraph'), paragraph('opening-context'), paragraph('opening-details')] },
    { id: 'editorial-break', kind: 'break' },
    { id: 'first-section', kind: 'text', text: [heading('first-section-title'), paragraph('first-section-copy')] },
    { id: 'photo-pair', kind: 'gallery', images: [photo('gallery-left'), photo('gallery-right')] },
    paragraph('after-gallery'),
    { id: 'portrait-section', kind: 'split', side: 'right', photo: photo('portrait'), text: [heading('portrait-title'), paragraph('portrait-copy')] },
    ...(layout === 2 ? [
      paragraph('closing-copy'),
      { id: 'closing-section', kind: 'text' as const, text: [heading('closing-title'), paragraph('closing-section-copy')] },
    ] : []),
  ];
}

export function createAdminArticle(): AdminArticle {
  return {
    id: crypto.randomUUID(), title: '', writer: '', readTime: '', subtitle: '', description: '',
    categories: [], subcategories: [], cover: null, blocks: [], sections: createArticleTemplate(1),
    readingLayout: 1, status: 'Draft', visibility: 'Public', publishDate: '', features: [false, false, false, false, false],
  };
}

export { listAdminArticles, saveAdminArticle } from './studioPreview';
