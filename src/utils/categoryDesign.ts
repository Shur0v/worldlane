import { CATEGORIES } from '@/src/data/categories';
import { categoryTopicSlug } from '@/src/data/categoryTopics';
import { categoryPath } from './contentPolicy';

export const CATEGORY_DESIGN_PREFIX = '/admin/category-preview';

export function categoryDesignHref(slug: string) {
  return `${CATEGORY_DESIGN_PREFIX}/${encodeURIComponent(categoryTopicSlug(slug))}`;
}

export function categoryDesignLink(href: string) {
  const [path, fragment] = href.split('#', 2);
  if (path === '/subscription') return '#subscribe';
  const category = CATEGORIES.find(item => path === categoryPath(item.slug) || path === `/${item.slug}`);
  return category ? categoryDesignHref(category.slug) + (fragment ? `#${fragment}` : '') : undefined;
}
