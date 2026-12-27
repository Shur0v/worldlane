'use client';

import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import type { Article } from '@/src/data/articles';
import { selectAdReplacement } from '@/src/utils/advertising';
import { articleHref } from '@/src/utils/articleNavigation';
import { Advertisement, EditorialShowcaseFrame, useAdvertisementsEnabled } from './Advertisement';
import { AnimatedTitle } from './AnimatedTitle';
import { CategoryLabel } from './CategoryLabel';
import { ImageCard } from './ImageCard';
import { ReadActionContent } from './ReadButton';
import { useSite } from './SiteProvider';

const AdReplacementContext = createContext<{ article: Article; select: (article: Article) => void } | undefined>(undefined);

export function AdStoryGrid({
  articles,
  category,
  onSelectArticle,
  children,
}: {
  articles: readonly Article[];
  category: string;
  onSelectArticle: (article: Article) => void;
  children: ReactNode;
}) {
  const enabled = useAdvertisementsEnabled();
  const published = useSite()?.articles || [];
  const article = enabled ? undefined : selectAdReplacement(published, articles, category);
  return <AdReplacementContext.Provider value={article ? { article, select: onSelectArticle } : undefined}>
    {children}
  </AdReplacementContext.Provider>;
}

export function EditorialAdSlot(props: ComponentProps<typeof Advertisement>) {
  const replacement = useContext(AdReplacementContext);
  if (useAdvertisementsEnabled()) return <Advertisement {...props} />;
  if (!replacement) return null;
  return <EditorialAdReplacement article={replacement.article} onSelectArticle={replacement.select} {...props} />;
}

export function EditorialAdReplacement({ article, onSelectArticle, className, label, preview }: {
  article: Article;
  onSelectArticle: (article: Article) => void;
  className?: string;
  label?: boolean;
  preview?: boolean;
}) {
  return (
    <EditorialShowcaseFrame className={className} label={label ? 'Read Next' : undefined} preview={preview}>
      <a className="editorial-ad-replacement read-action" href={articleHref(article.slug)} aria-label={`Read ${article.title}`}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelectArticle(article);
        }}>
        <div className="editorial-ad-card">
          <ImageCard src={article.thumbnail?.src || article.heroImage} alt={article.thumbnail?.alt || article.title}
            className="editorial-ad-card-image" aspectRatio="auto" useFrame={false} />
          <div className="editorial-ad-card-copy">
            <CategoryLabel label={article.kicker || article.categoryLabel} className="editorial-kicker" />
            <h3><AnimatedTitle>{article.title}</AnimatedTitle></h3>
            <ReadActionContent>Read more</ReadActionContent>
          </div>
        </div>
      </a>
    </EditorialShowcaseFrame>
  );
}
