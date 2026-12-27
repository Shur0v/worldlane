import type { ArticleDestination, ImageSize } from '@/src/data/imagePositions';
import type { HomeArticle } from '@/src/data/home';

export const WEBSITE_VIEW_PREFIX = '/admin/website-view';
export const WEBSITE_EMPTY_POSITION = '$start';
export type WebsitePlacement = { beforeId: string; revision: number };
export type WebsiteSlot = {
  destination: ArticleDestination; beforeId: string; revision: number;
  label: string; size: ImageSize; topic?: string;
};
export const sameDestination = (a?: ArticleDestination, b?: ArticleDestination) => !!a && !!b
  && a.page === b.page && a.section === b.section && a.position === b.position;
export const websiteViewHref = (page: string) => `${WEBSITE_VIEW_PREFIX}/${encodeURIComponent(page === '/' ? 'home' : page.slice(1))}`;

// An explicit insertion changes only this image role. Older insertions are replayed
// first so a later insertion before one of them remains stable after copy edits.
export function insertWebsiteArticles(items: HomeArticle[], destination: ArticleDestination) {
  const result = [...items];
  const insertions = items.filter(item => item.placementBefore && sameDestination(item.destination, destination))
    .sort((a, b) => (a.placementAt || 0) - (b.placementAt || 0) || (a.placementOrder || 0) - (b.placementOrder || 0));
  for (const item of insertions) {
    const anchor = result.findIndex(other => other.id === item.placementBefore);
    if (anchor < 0 || item.id === item.placementBefore) continue;
    result.splice(result.findIndex(other => other.id === item.id), 1);
    result.splice(result.findIndex(other => other.id === item.placementBefore), 0, item);
  }
  return result;
}

export const websiteArticleAttributes = (article?: HomeArticle) => article?.websiteSlot
  ? { 'data-website-slot': JSON.stringify(article.websiteSlot), 'data-website-draft': article.id === 'website-upload-draft' ? 'true' : undefined,
    tabIndex: 0, 'aria-label': `Upload here: ${article.websiteSlot.label}` }
  : {};

export function writingGuidance(size: ImageSize) {
  const ratio = size[0] / size[1];
  return { headline: ratio > 1.8 ? [5, 12] : ratio < 0.9 ? [5, 14] : [6, 16], introduction: [20, 40] };
}
