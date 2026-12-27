'use client';

import { AnimatedTitle } from './AnimatedTitle';
import { usePlacement } from './SiteProvider';
import React from 'react';
import { ImageCard } from './ImageCard';
import { Article } from '@/src/data/articles';
import { HomeArticle } from '@/src/data/home';
import { formatEditorialDate } from '@/src/utils/date';
import { useImageFrame } from './ImagePositionScope';
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

export function FeatureStory({
  article: originalArticle,
  onSelectArticle,
  children,
  placement,
  imagePosition = 'lead',
}: {
  article?: HomeArticle;
  onSelectArticle: (article: Article) => void;
  children?: React.ReactNode;
  placement?: string;
  imagePosition?: string;
}) {
  const article = usePlacement(originalArticle, placement);
  const frame = useImageFrame(undefined, imagePosition);
  if (!article) return null;
  return (
    <article className="feature-story" {...websiteArticleAttributes(article)}>
      <div className="feature-photo">
        <button
          onClick={() => onSelectArticle(article)}
          aria-label={`Read ${article.title}`}
        >
          <ImageCard
            src={article.thumbnail?.src || article.heroImage}
            alt={article.thumbnail?.alt || article.coverAlt || article.title}
            imagePosition={imagePosition}
            frame={frame}
            aspectRatio="auto"
            className="feature-image"
            crop={article.imageCrop}
            priority
          />
        </button>
        {children}
      </div>
      <div className="feature-copy">
        <div className="feature-byline">
          <span>By {article.byline || (article.managed ? 'WORLDLANE Editorial' : 'Sara Hussain')}</span>
          <time dateTime={article.editorialDate || article.publishedAt}>{article.displayDate || (article.managed ? formatEditorialDate(article.editorialDate || article.publishedAt) : '8 August 2026')}</time>
        </div>
        <h3>
          <button onClick={() => onSelectArticle(article)}>
            <AnimatedTitle>{article.title}</AnimatedTitle>
          </button>
        </h3>
      </div>
    </article>
  );
}
