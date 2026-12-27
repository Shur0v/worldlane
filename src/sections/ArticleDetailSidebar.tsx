import React from 'react';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialAdReplacement } from '@/src/components/AdStoryGrid';
import { Advertisement, useAdvertisementsEnabled } from '@/src/components/Advertisement';
import { useSite } from '@/src/components/SiteProvider';
import { selectAdReplacement } from '@/src/utils/advertising';
import type { Article } from '@/src/data/articles';
import { topStories } from '@/src/data/home';

const featured = [4, 5, 7].map(index => topStories[index]);
export function relatedSidebarStories(current: Article, published: Article[]) {
  const stories = published.filter(article =>
    article.id !== current.id && article.slug !== current.slug && featured.some(story => story.id === article.id),
  );
  const replacement = selectAdReplacement(published, stories, current.category, current);
  return { stories, replacement };
}

export function ArticleDetailSidebar({ currentArticle, onSelectArticle, preview }: {
  currentArticle: Article;
  onSelectArticle: (article: Article) => void;
  preview?: boolean;
}) {
  const enabled = useAdvertisementsEnabled();
  const site=useSite();
  const published = site?.articles || [];
  const related=site?.edition?.pool.filter(a=>a.slug!==currentArticle.slug && !a.destinationName).slice(0,3);
  const { stories, replacement } = enabled ? { stories: related || featured, replacement: undefined } : relatedSidebarStories(currentArticle, published);
  if (!enabled && !stories.length && !replacement) return null;
  const adClass = 'article-sidebar-showcase';

  return (
    <aside className="article-sidebar" aria-label="More editorial stories" inert={preview}>
      {enabled ? <Advertisement className={adClass} icon="f0d1b" /> : replacement &&
        <EditorialAdReplacement className={adClass} article={replacement} onSelectArticle={onSelectArticle} />}
      {stories.length > 0 && <div className="article-sidebar-stories">
        {stories.map(article => (
          <ArticleCard key={article.id} editorial variant="horizontal" className="mini-story"
            article={article} onClick={onSelectArticle} hideAuthor showExcerpt={false} />
        ))}
      </div>}
    </aside>
  );
}
