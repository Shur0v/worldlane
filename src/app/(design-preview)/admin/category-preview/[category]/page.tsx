import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { previewCategories, previewWorkspace } from '@/src/data/previewSite';
import { SiteProvider } from '@/src/components/SiteProvider';
import { articleCatalog } from '@/src/data/articleCatalog';
import { categoryTopicNames, categoryTopicSlug } from '@/src/data/categoryTopics';
import { COMPANY_NAV_ITEMS, MAIN_NAV_ITEMS } from '@/src/data/menu';
import type { SiteData } from '@/src/data/siteTypes';
import { categoryPath } from '@/src/utils/contentPolicy';
import { HomePage } from '@/src/sections/HomePage';
import { FashionPage } from '@/src/sections/FashionPage';
import { EditorialCategoryPage } from '@/src/sections/EditorialCategoryPage';
import { PeoplePage } from '@/src/sections/PeoplePage';
import { WeddingsPage } from '@/src/sections/WeddingsPage';
import { MagazinePage } from '@/src/sections/MagazinePage';
import { VideoPage } from '@/src/sections/VideoPage';
import { StoriesPage } from '@/src/sections/StoriesPage';
import { GenericCategoryPage } from '@/src/sections/GenericCategoryPage';

export const metadata: Metadata = {
  title: 'Category design preview | Worldlane',
  robots: { index: false, follow: false },
};

const designs = {
  home: HomePage,
  fashion: FashionPage,
  beauty: () => <EditorialCategoryPage category="beauty" />,
  culture: () => <EditorialCategoryPage category="culture" />,
  lifestyle: () => <EditorialCategoryPage category="lifestyle" />,
  'icona-people': PeoplePage,
  weddings: WeddingsPage,
  magazine: MagazinePage,
  video: VideoPage,
  stories: StoriesPage,
};
const designArticles = Array.from(new Map(articleCatalog.filter(article => !article.isDemo)
  .map(article => [article.id, article])).values());
const designSite: SiteData = {
  articles: designArticles,
  menus: [
    ...MAIN_NAV_ITEMS.map(item => ({ ...item, id: item.href, group: 'Main navigation', visible: true })),
    ...COMPANY_NAV_ITEMS.map(item => ({ ...item, id: item.href, group: 'Company', visible: true })),
  ],
  settings: {}, pages: [], categories: [], placements: [], campaigns: [], jobs: [],
  issues: [], issuesChanged: false, suppressed: [], managedIds: [], contentModes: [],
};

export function generateStaticParams() {
  return previewCategories.map(item => ({ category: item.fields.slug }));
}

export default async function CategoryDesignPage({ params }: { params: Promise<{ category: string }> }) {
  const slug = categoryTopicSlug((await params).category);
  const Design = Object.hasOwn(designs, slug) ? designs[slug as keyof typeof designs] : undefined;
  if (Design) return <SiteProvider initial={designSite} designPath={categoryPath(slug)}><Design /></SiteProvider>;

  const category = previewWorkspace.records.find(row => row.kind === 'category' && row.status === 'Active' && row.fields.slug === slug);
  if (!category) notFound();
  const topics = categoryTopicNames(slug, category.fields.subcategories);
  return <SiteProvider initial={{ ...designSite, categories: [{ title: category.title, slug, topics }] }} designPath={categoryPath(slug)}>
    <GenericCategoryPage title={category.title} description={category.description} category={slug} articles={designArticles.slice(0, 3)} />
  </SiteProvider>;
}
