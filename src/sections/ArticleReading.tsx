import type { ReactNode } from 'react';
import { ArticleDetailHeader, ArticleDetailPhoto, type ArticleHeadingFields } from '@/src/components/ArticleDetailHeader';
import { ArticleDetailBody } from './ArticleDetailBody';
import { readingPhotos } from '@/src/editorial/readingPhotos';
import type { Story } from '@/src/editorial/catalog';
import type { HomeArticle } from '@/src/data/home';
import type { ArticleLayout } from '@/src/utils/articleNavigation';
import '@/src/styles/article-detail.css';

export function ArticleReading({ article, layout, headingFields, coverControls, body, sidebar, before, after, fullWidth, preview }: {
  article: HomeArticle;
  layout: ArticleLayout;
  headingFields?: ArticleHeadingFields;
  coverControls?: ReactNode;
  body?: ReactNode;
  sidebar?: ReactNode;
  before?: ReactNode;
  after?: ReactNode;
  fullWidth?: boolean;
  preview?: boolean;
}) {
  if ('scope' in article && !preview) article = readingPhotos(article as Story);
  const heading = <ArticleDetailHeader article={article} layout={layout} fields={headingFields} />;
  const cover = <ArticleDetailPhoto article={article} layout={layout} controls={coverControls} />;
  return <div className="article-reading-viewport">
    <article className={`article-detail article-detail--${layout}`} data-article-layout={layout}>
      {before}
      {layout === 3 && <section className="article-immersive"><div className="detail-wrapper">{cover}{heading}</div></section>}
      {layout === 2 && <section className="article-split-intro"><div className="detail-wrapper article-split-header">{cover}{heading}</div></section>}
      <section className="article-reading-section">
        <div className="detail-wrapper">
          <div className={layout === 2 || fullWidth ? 'article-reading-wide' : 'article-reading-grid'}>
            <div className="article-main-column">
              {layout === 1 && <div className="article-stacked-intro">{heading}{cover}</div>}
              {body ?? <ArticleDetailBody article={article} wide={layout === 2} preview={preview} />}
            </div>
            {layout !== 2 && sidebar}
          </div>
        </div>
      </section>
      {after}
    </article>
  </div>;
}
