'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { FeatureStory } from '@/src/components/FeatureStory';
import { Article } from '@/src/data/articles';
import { heroStories, magazine } from '@/src/data/home';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function MagazineArchiveSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const lead = useEditorialQueue('magazine-archive', 'lead', [heroStories[1]], 'Magazine feature');
  const stories = useEditorialQueue('magazine-archive', 'card', magazine, 'Wedding stories', [{ section: 'magazine-archive', position: 'cover' }]);
  return (
    <SectionWrapper
      id="magazine"
      className="editorial-section magazine-section"
    >
      <EditorialHeading>In the Magazine</EditorialHeading>
      <FeatureStory
        article={lead[0]}
        onSelectArticle={onSelectArticle}
      />
      <div id="weddings" className="editorial-three">
        {stories.slice(0, magazine.length).map(article => (
          <ArticleCard
            key={article.id}
            editorial
            article={article}
            imagePosition="card"
            onClick={onSelectArticle}
            showExcerpt={false}
          />
        ))}
      </div>
      <EditorialOverflow groups={[{ position: 'lead', items: lead, shown: 1 }, { position: 'card', items: stories, shown: magazine.length }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
