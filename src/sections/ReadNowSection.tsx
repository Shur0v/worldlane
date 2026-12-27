'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { AdStoryGrid, EditorialAdSlot } from '@/src/components/AdStoryGrid';
import { Article } from '@/src/data/articles';
import { readNow } from '@/src/data/home';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function ReadNowSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const leads = useEditorialQueue('read-now', 'lead', readNow.slice(0, 1), 'Read now');
  const portraits = useEditorialQueue('read-now', 'card', readNow.slice(1, 2)).filter(item => item.id !== leads[0]?.id);
  const landscapes = useEditorialQueue('read-now', 'landscape', readNow.slice(2))
    .filter(item => item.id !== leads[0]?.id && item.id !== portraits[0]?.id);
  return (
    <SectionWrapper
      id="read-now"
      className="editorial-section read-now-section"
    >
      <EditorialHeading>Read Now</EditorialHeading>
      <AdStoryGrid articles={[...leads, ...portraits, ...landscapes]} category={readNow[0].category} onSelectArticle={onSelectArticle}>
      <div className="read-now-grid">
        <ArticleCard
          editorial
          article={leads[0]}
          variant="lead"
          onClick={onSelectArticle}
          readLabel="Read the cover story"
        />
        <div className="read-now-side">
          <ArticleCard
            editorial
            article={portraits[0]}
            imagePosition="card"
            variant="horizontal"
            onClick={onSelectArticle}
            showExcerpt={false}
          />
          <div className="read-now-bottom">
            <ArticleCard
              editorial
              article={landscapes[0]}
              imagePosition="landscape"
              onClick={onSelectArticle}
              showExcerpt={false}
            />
            <EditorialAdSlot className="read-now-showcase" />
          </div>
        </div>
      </div>
      </AdStoryGrid>
      <EditorialOverflow groups={[{ position: 'lead', items: leads, shown: 1 },
        { position: 'card', items: portraits, shown: 1 }, { position: 'landscape', items: landscapes, shown: 1 }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
