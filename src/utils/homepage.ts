import { HOME_SECTIONS, homeSectionOrder } from '../data/homeSections';
import type { WorkspacePlacement } from '../data/adminWorkspace';
import type { HomeArticle } from '../data/home';

export function visibleHomeSections(sequence: string | undefined, placements: WorkspacePlacement[]) {
  return homeSectionOrder(sequence).filter(key =>
    !placements.some(placement => placement.title === HOME_SECTIONS[key].placement && !placement.enabled));
}

export function homepageLead(articles: HomeArticle[], placements: WorkspacePlacement[], title: string) {
  const placement = placements.find(item => item.title === title && item.enabled);
  return placement && articles.find(article => placement.articleId === article.id || placement.articleId === `catalog-${article.id}`);
}
