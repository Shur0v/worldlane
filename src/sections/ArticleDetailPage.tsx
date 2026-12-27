'use client';
import React from 'react';
import { MainLayout } from '@/src/layouts/MainLayout';
import { AdvertisementSection } from '@/src/components/Advertisement';
import { ArticleReading } from './ArticleReading';
import { ArticleDetailSidebar } from './ArticleDetailSidebar';
import { ReadMoreSection } from './ReadMoreSection';
import { NewsletterSection } from './NewsletterSection';
import type { HomeArticle } from '@/src/data/home';
import type { ArticleLayout } from '@/src/utils/articleNavigation';
import type { Article } from '@/src/data/articles';
import type { ComponentProps } from 'react';

export function ArticleStory({ onSelectArticle, ...props }: Omit<ComponentProps<typeof ArticleReading>, 'after' | 'sidebar'> & {
  onSelectArticle?: (article: Article) => void;
}) {
  const { article, layout, preview } = props;
  const select = onSelectArticle ?? (() => {});
  const after = <>
    {layout === 1 && <ReadMoreSection current={article.slug} onSelectArticle={select} />}
    <AdvertisementSection compact />
    {layout === 2 ? <ReadMoreSection current={article.slug} onSelectArticle={select} /> : <NewsletterSection preview={preview} />}
  </>;
  return <ArticleReading {...props}
    sidebar={<ArticleDetailSidebar currentArticle={article} onSelectArticle={select} preview={preview} />}
    before={<>{layout === 2 && <AdvertisementSection compact preview={preview} />}{props.before}</>}
    after={preview ? <div className="article-preview-extras" inert>{after}</div> : after}
  />;
}

export function ArticleDetailPage({ article, layout }: { article: HomeArticle; layout: ArticleLayout }) {
  return <MainLayout category={article.category}>{({onSelectArticle}) => <ArticleStory article={article} layout={layout} onSelectArticle={onSelectArticle}
    before={article.videoFormat && article.videoUrl ? <section className="detail-wrapper">
      <video src={article.videoUrl} poster={article.thumbnail?.src || article.heroImage} controls playsInline preload="none"
        aria-label={article.title} style={{ display: 'block', margin: '2rem auto', width: '100%', maxHeight: '70vh' }} />
    </section> : undefined} />}</MainLayout>;
}
