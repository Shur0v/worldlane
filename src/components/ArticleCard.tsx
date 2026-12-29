'use client';

import { AnimatedTitle } from './AnimatedTitle';
import { usePlacement } from './SiteProvider';

import React from 'react';
import Image from 'next/image';
import { Article } from '@/src/data/articles';
import { CategoryLabel } from './CategoryLabel';
import { AuthorInfo } from './AuthorInfo';
import { ImageCard } from './ImageCard';
import { useImageFrame } from './ImagePositionScope';
import { cn } from '@/src/utils/cn';
import { ReadButton, ReadActionContent } from './ReadButton';
import type { HomeArticle } from '@/src/data/home';
import { formatEditorialDate } from '@/src/utils/date';
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

interface ArticleCardProps {
  article?: Article;
  variant?: 'standard' | 'horizontal' | 'compact' | 'lead';
  aspectRatio?: '4/3' | '16/9' | '3/4' | '1/1';
  className?: string;
  onClick?: (article: Article) => void;
  showExcerpt?: boolean;
  editorial?: boolean;
  hideAuthor?: boolean;
  readLabel?: string;
  placement?: string;
  imagePosition?: string;
}

export function ArticleCard({
  article: originalArticle,
  variant = 'standard',
  aspectRatio = '4/3',
  className,
  onClick,
  showExcerpt = true,
  editorial = false,
  hideAuthor = false,
  readLabel = 'Read more',
  placement,
  imagePosition,
}: ArticleCardProps) {
  const managedArticle = usePlacement(originalArticle as HomeArticle | undefined, placement);
  const frame = useImageFrame(undefined, imagePosition || (variant === 'lead' ? 'lead' : 'card'));
  if (!managedArticle) return null;
  const article = managedArticle;
  const photo = article.thumbnail || { src: article.heroImage, alt: article.coverAlt };
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick(article);
    }
  };

  if (editorial) {
    const item = article as HomeArticle;
    return (
      <article
        {...websiteArticleAttributes(article as HomeArticle)}
        className={cn(
          'editorial-card',
          `editorial-card--${variant}`,
          className,
        )}
      >
        <button
          className="editorial-image-button"
          style={frame ? { aspectRatio: `${frame[0]} / ${frame[1]}`, height: 'auto', minHeight: 0 } : undefined}
          onClick={() => onClick?.(article)}
          aria-label={`Read ${article.title}`}
        >
          <ImageCard
            src={photo.src}
            alt={photo.alt || article.title}
            aspectRatio="auto"
            className="editorial-image"
            crop={item.imageCrop}
            frame={frame}
            useFrame={false}
          />
          {!item.thumbnail && item.imageLayers?.map((layer) => (
            <ImageCard key={layer.src} src={layer.src} alt="" aspectRatio="auto" className="editorial-image-layer" crop={layer.crop} decorative />
          ))}
          {article.id === 'bridal-runway' && !item.managed && (
            <Image
              className="bridal-overlay"
              src="/images/home/a7e20.webp"
              alt=""
              width={600}
              height={600}
            />
          )}
        </button>
        <div className="editorial-copy">
          <CategoryLabel
            label={article.kicker || article.categoryLabel}
            className="editorial-kicker"
          />
          <h3>
            <button onClick={() => onClick?.(article)}><AnimatedTitle>{article.title}</AnimatedTitle></button>
          </h3>
          {showExcerpt && article.excerpt && (
            <p className="editorial-excerpt">{article.excerpt}</p>
          )}
          {!hideAuthor && (
            <p className="editorial-byline">
              <i>By {item.byline || 'WORLDLANE Editorial'}</i>
              <span aria-hidden="true">•</span>
              <span>{item.displayDate || (item.managed ? formatEditorialDate(item.editorialDate || item.publishedAt) : 'Jun 28, 2026')}</span>
            </p>
          )}
          <ReadButton className="editorial-read" onClick={() => onClick?.(article)}>
            {readLabel}
          </ReadButton>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article {...websiteArticleAttributes(article as HomeArticle)}
        onClick={handleClick}
        className={cn(
          'story-card group cursor-pointer grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pb-6 border-b border-neutral-200/80 dark:border-neutral-800 last:border-b-0 transition-colors',
          className,
        )}
      >
        <div className="sm:col-span-5 relative w-full overflow-hidden">
          <ImageCard
            src={photo.src}
            alt={photo.alt || article.title}
            aspectRatio={aspectRatio}
            categoryHint={article.categoryLabel}
            frame={frame}
            useFrame={false}
          />
        </div>
        <div className="sm:col-span-7 flex flex-col justify-between h-full pt-1">
          <div>
            <div className="flex items-center justify-between mb-2">
              <CategoryLabel label={article.kicker || article.categoryLabel} />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline underline-offset-4 decoration-1 decoration-neutral-400 leading-snug">
              <AnimatedTitle>{article.title}</AnimatedTitle>
            </h3>
            {showExcerpt && (
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                {article.excerpt}
              </p>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <AuthorInfo
              authorId={article.authorId}
              publishedAt={article.editorialDate || article.publishedAt}
            />
            <span className="read-action inline-flex items-center text-xs font-serif italic text-neutral-900 dark:text-neutral-100">
              <ReadActionContent>Read more</ReadActionContent>
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article {...websiteArticleAttributes(article as HomeArticle)}
        onClick={handleClick}
        className={cn(
          'story-card group cursor-pointer flex flex-col pt-3 pb-4 border-b border-neutral-200/80 dark:border-neutral-800 last:border-b-0',
          className,
        )}
      >
        <div className="mb-2">
          <CategoryLabel label={article.kicker || article.categoryLabel} />
        </div>
        <h4 className="font-display text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline underline-offset-4 decoration-1 decoration-neutral-400 leading-snug">
          <AnimatedTitle>{article.title}</AnimatedTitle>
        </h4>
        <div className="mt-2">
          <AuthorInfo
            authorId={article.authorId}
            publishedAt={article.editorialDate || article.publishedAt}
          />
        </div>
      </article>
    );
  }

  // Standard Variant (used in Latest In Fashion, Beauty, Culture grids)
  return (
    <article {...websiteArticleAttributes(article as HomeArticle)}
      onClick={handleClick}
      className={cn('story-card group cursor-pointer flex flex-col', className)}
    >
      <div className="relative w-full overflow-hidden mb-3">
        <ImageCard
          src={photo.src}
          alt={photo.alt || article.title}
          aspectRatio={aspectRatio}
          categoryHint={article.categoryLabel}
          frame={frame}
          useFrame={false}
        />
      </div>

      <div className="flex flex-col flex-grow">
        <div className="mb-2">
          <CategoryLabel label={article.kicker || article.categoryLabel} />
        </div>

        <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline underline-offset-4 decoration-1 decoration-neutral-400 leading-snug line-clamp-2">
          <AnimatedTitle>{article.title}</AnimatedTitle>
        </h3>

        {showExcerpt && (
          <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>
        )}

        <div className="mt-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between">
          <AuthorInfo
            authorId={article.authorId}
            publishedAt={article.editorialDate || article.publishedAt}
          />
          <span className="read-action text-xs font-serif italic text-neutral-800 dark:text-neutral-200">
            <ReadActionContent>Read</ReadActionContent>
          </span>
        </div>
      </div>
    </article>
  );
}
