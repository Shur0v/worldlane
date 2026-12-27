import { staticStories } from '@/src/editorial/catalog';
import { countries } from '@/src/utils/countryNavigation';
import { seedAdminWorkspace } from './adminWorkspace';
import { articleCatalog } from './articleCatalog';
import { categoryTopicNames } from './categoryTopics';
import type { SiteData } from './siteTypes';

export const previewWorkspace = seedAdminWorkspace();
export const previewCategories = previewWorkspace.records.filter(record => record.kind === 'category' && record.status === 'Active');
export const previewArticles = [...staticStories, ...new Map(articleCatalog.map(article => [article.id, article])).values()];

export const previewSite: SiteData = {
  articles: previewArticles,
  menus: previewWorkspace.menus.filter(item => item.visible),
  pages: [],
  settings: {},
  categories: previewCategories.map(({ title, fields }) => ({
    title, slug: fields.slug, topics: categoryTopicNames(fields.slug, fields.subcategories),
  })),
  placements: [], campaigns: [], jobs: [], issues: [], issuesChanged: false,
  suppressed: [], managedIds: [], contentModes: [],
};

export function pageMetadata(path: string) {
  if(path==='/') return {title:'Worldlane | Your Gateway to Global Opportunities',description:'Explore international study, work and migration resources by destination.'};
  const country=countries.find(c=>c.href===path);
  if(country) return {title:country.label+' | Worldlane',description:'Study and work in '+country.label+'. Explore official resources, preparation guides and reviewed opportunities.'};
  const page = previewWorkspace.pages.find(item => item.path === path);
  return { title: page?.seoTitle || 'WORLDLANE Magazine', description: page?.seoDescription || '' };
}
