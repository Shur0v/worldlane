import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { previewCategories, previewWorkspace, previewSite } from '@/src/data/previewSite';
import { WebsiteViewFrame } from '@/src/components/WebsiteViewFrame';
import { destinationSections, imagePage } from '@/src/data/imagePositions';
import { categoryTopicSlug } from '@/src/data/categoryTopics';
import { HomePage } from '@/src/sections/HomePage';
import { FashionPage } from '@/src/sections/FashionPage';
import { EditorialCategoryPage } from '@/src/sections/EditorialCategoryPage';
import { PeoplePage } from '@/src/sections/PeoplePage';
import { WeddingsPage } from '@/src/sections/WeddingsPage';
import { MagazinePage } from '@/src/sections/MagazinePage';
import { VideoPage } from '@/src/sections/VideoPage';
import { StoriesPage } from '@/src/sections/StoriesPage';
import { GenericCategoryPage } from '@/src/sections/GenericCategoryPage';

export const metadata: Metadata = { title: 'Website preview | Worldlane', robots: { index: false, follow: false } };
const designs = { home: HomePage, fashion: FashionPage,
  beauty: () => <EditorialCategoryPage category="beauty" />,
  culture: () => <EditorialCategoryPage category="culture" />,
  lifestyle: () => <EditorialCategoryPage category="lifestyle" />,
  'icona-people': PeoplePage, weddings: WeddingsPage, magazine: MagazinePage, video: VideoPage, stories: StoriesPage };

export function generateStaticParams() {
  return previewCategories.map(item => ({ category: item.fields.slug }));
}

export default async function WebsitePage({ params }: { params: Promise<{ category: string }> }) {
  const slug = categoryTopicSlug((await params).category), workspace = previewWorkspace;
  const category = workspace.records.find(row => row.kind === 'category' && row.status === 'Active' && categoryTopicSlug(row.fields.slug) === slug);
  if (!category) notFound();
  const page = imagePage(slug);
  if (workspace.pages.some(item => item.path === page && !item.visible)) notFound();
  const site = previewSite, sections = destinationSections(category, workspace.pages, workspace.placements);
  const Design = Object.hasOwn(designs, slug) ? designs[slug as keyof typeof designs] : undefined;
  return <WebsiteViewFrame site={site} page={page} revision={workspace.revision || 0} sections={sections}>
    {Design ? <Design /> : <GenericCategoryPage title={category.title} description={category.description} category={slug}
      articles={site.articles.filter(article => article.category === slug)} />}
  </WebsiteViewFrame>;
}
