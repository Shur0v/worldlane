import React from 'react';
import { CategoryLabel } from './CategoryLabel';
import { ImageCard } from './ImageCard';
import type { HomeArticle } from '@/src/data/home';
import { detailContent } from '@/src/data/articleDetails';
import type { ArticleLayout } from '@/src/utils/articleNavigation';
import { ARTICLE_COVERS } from '@/src/data/imagePositions';
import { useDesignPreviewPath } from './SiteProvider';

export type ArticleHeadingFields = { title: React.ReactNode; deck: React.ReactNode; writer: React.ReactNode; date?: React.ReactNode };

export function ArticleDetailHeader({ article, layout, fields }: { article: HomeArticle; layout: ArticleLayout; fields?: ArticleHeadingFields }) {
  const detail = detailContent(article);
  return <header className={`article-heading article-heading--${layout}`}>
    <div className="article-heading-copy">
      {(detail.kicker || detail.readTime) && <div className="article-meta">{detail.kicker && <CategoryLabel label={detail.kicker} className="editorial-kicker" />}<span>{detail.readTime}</span></div>}
      {fields ? <div className="article-heading-title">{fields.title}</div> : detail.title && <h1>{detail.title}</h1>}
      {fields ? <div className="article-deck">{fields.deck}</div> : detail.excerpt && <p className="article-deck">{detail.excerpt}</p>}
    </div>
    {(fields || detail.author || detail.date) && <div className="article-author">
      {fields ? <div className="article-author-name">{fields.writer}</div> : detail.author && <p>By. {detail.author}</p>}
      {fields?.date ?? (detail.date && <time dateTime={article.editorialDate || article.publishedAt}>{detail.date}</time>)}
    </div>}
  </header>;
}

export function ArticleDetailPhoto({ article, layout, controls }: { article: HomeArticle; layout: ArticleLayout; controls?: React.ReactNode }) {
  const isCover = article.id === 'sara-tendulkar' && !article.managed;
  const reference = useDesignPreviewPath();
  const crops = { 1: {height:'181.41%', top:'-13.53%', left:'-0.04%'}, 2: {height:'151.84%', top:'-14.5%', left:'0.08%'}, 3: {height:'101.24%', top:'-0.06%', left:'0.06%', width:'119.97%'} };
  if (!article.heroImage && !controls) return null;
  return <div className={`article-cover article-cover--${layout}`} style={layout === 3 ? undefined : { aspectRatio: ARTICLE_COVERS[layout].join(' / ') }}>
    {article.heroImage && <ImageCard key={article.id} src={reference && isCover && layout === 3 ? '/images/home/ec214.webp' : article.heroImage} alt={article.coverAlt || article.title} aspectRatio="auto" priority sizes={layout === 3 ? '100vw' : '(max-width: 767px) 100vw, 900px'} className="article-cover-image" crop={isCover ? crops[layout] : undefined} useFrame={false} />}
    {isCover && <span className="article-watermark article-watermark--large" aria-hidden="true" style={{maskImage:'url(/images/branding/worldlane-logo.svg)'}} />}
    {controls}
  </div>;
}
