'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { AdStoryGrid, EditorialAdSlot } from '@/src/components/AdStoryGrid';
import { Article } from '@/src/data/articles';
import { living } from '@/src/data/home';
import { SocialIcons } from '@/src/components/SocialIcons';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function LifestyleSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const queue = useEditorialQueue('lifestyle', 'card', living, 'Lifestyle');
  const stories = queue.slice(0, living.length);
  const social = <div><p>Follow us</p><SocialIcons variant="design" /></div>;
  return (
    <SectionWrapper id="lifestyle" className="editorial-section living-section">
      <EditorialHeading>Teen Vogue</EditorialHeading>
      <AdStoryGrid articles={stories} category="lifestyle" onSelectArticle={onSelectArticle}>
      <div className="living-grid">
        <div className="living-list">
          {stories.map(article => (
            <ArticleCard
              key={article.id}
              editorial
              article={article}
              variant="horizontal"
              onClick={onSelectArticle}
              hideAuthor
            />
          ))}
        </div>
        <div className="living-aside">
          <EditorialAdSlot />
          {social}
        </div>
      </div>
      </AdStoryGrid>
      <EditorialOverflow groups={[{ position: 'card', items: queue, shown: living.length }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
