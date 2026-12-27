import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { previewArticles } from '@/src/data/previewSite';
import { detailContent } from '@/src/data/articleDetails';
import { ArticleDetailPage } from '@/src/sections/ArticleDetailPage';
import { ArticleLayoutFromUrl } from '@/src/sections/ArticleLayoutFromUrl';

const findArticle = (slug: string) => previewArticles.find((article) => article.slug === slug);
type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...new Set(previewArticles.map((article) => article.slug))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = findArticle((await params).slug);
  if (!article) return { title: 'Story not found | WORLDLANE' };
  const detail = detailContent(article);
  return {
    title: `${detail.title} | WORLDLANE`,
    description: detail.excerpt,
    robots: 'scope' in article && !('listing' in article && article.listing) ? undefined : { index: false },
    alternates: process.env.PUBLIC_SITE_URL
      ? { canonical: new URL('/articles/' + article.slug + '/', process.env.PUBLIC_SITE_URL).href }
      : undefined,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  return (
    <>
      {'scope' in article && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: article.title,
              description: article.excerpt,
              datePublished: article.publishedAt,
              author: { '@type': 'Organization', name: 'Worldlane Editorial' },
              ...(process.env.PUBLIC_SITE_URL
                ? { image: new URL(article.heroImage, process.env.PUBLIC_SITE_URL).href }
                : {}),
            }).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <Suspense fallback={<ArticleDetailPage article={article} layout={article.readingLayout || 1} />}>
        <ArticleLayoutFromUrl article={article} />
      </Suspense>
    </>
  );
}
