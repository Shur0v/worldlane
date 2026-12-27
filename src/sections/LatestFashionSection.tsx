'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { Article } from '@/src/data/articles';
import { fashion } from '@/src/data/home';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function LatestFashionSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const stories = useEditorialQueue('latest-fashion', 'card', fashion, 'Latest fashion');
  return (
    <SectionWrapper id="fashion" className="editorial-section fashion-section">
      <EditorialHeading>Latest in Fashion</EditorialHeading>
      <div className="editorial-three">
        {stories.slice(0, fashion.length).map(article => (
          <ArticleCard
            key={article.id}
            editorial
            article={article}
            onClick={onSelectArticle}
            showExcerpt={false}
          />
        ))}
      </div>
      <EditorialOverflow groups={[{ position: 'card', items: stories, shown: fashion.length }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
