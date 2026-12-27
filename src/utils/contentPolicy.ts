import type { HomeArticle } from '@/src/data/home';
import type { ArticleDestination } from '@/src/data/imagePositions';

export function editorialPlacementOrder(articles: HomeArticle[], destination: ArticleDestination, dedicatedFirst: boolean, legacy: HomeArticle[] = [], previous: Pick<ArticleDestination, 'section' | 'position'>[] = []) {
  const positions = [destination, ...previous];
  const same = (entry?: ArticleDestination) => entry?.page === destination.page
    && positions.some(position => entry.section === position.section && entry.position === position.position);
  const entries = new Map<string, { article: HomeArticle; direct: boolean; at: number; order: number }>();
  for (const article of legacy) entries.set(article.id, { article, direct: true, at: Date.parse(article.publishedAt) || 0, order: 0 });
  for (const article of articles) {
    if (same(article.destination)) {
      entries.set(article.id, { article, direct: true, at: article.placementAt || 0, order: article.placementOrder || 0 });
      continue;
    }
    const share = article.shares?.find(item => same(item.destination));
    if (share && !entries.has(article.id)) entries.set(article.id, { article, direct: false, at: share.placedAt, order: share.order });
  }
  return [...entries.values()].sort((a, b) => (dedicatedFirst ? Number(b.direct) - Number(a.direct) : 0)
    || b.at - a.at || b.order - a.order || a.article.id.localeCompare(b.article.id)).map(entry => entry.article);
}

export function categoryPath(category: string) {
  if (category === 'home') return '/';
  return `/${category === 'people' ? 'icona-people' : category}`;
}

// Preserve the historical list of paths that have received managed content.
export function activatedContentPaths(articles: HomeArticle[], previous: string[] = []) {
  const paths = new Set(previous);
  for (const article of articles.filter(article => article.managed)) {
    paths.add('/');
    paths.add(categoryPath(article.category));
    if (article.flags?.[4]) paths.add('/stories');
    if (article.videoUrl) paths.add('/video');
  }
  return [...paths];
}
