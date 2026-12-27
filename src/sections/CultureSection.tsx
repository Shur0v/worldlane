'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { Article } from '@/src/data/articles';
import { culture } from '@/src/data/home';
import { AdStoryGrid, EditorialAdSlot } from '@/src/components/AdStoryGrid';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function CultureSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const leads = useEditorialQueue('culture', 'lead', [culture[2]], 'Culture spotlight');
  const sides = useEditorialQueue('culture', 'card', culture.filter((_, index) => index !== 2));
  const card = (index: number) => (
    <ArticleCard
      editorial
      article={index === 2 ? leads[0] : sides[index < 2 ? index : index - 1]}
      imagePosition="card"
      onClick={onSelectArticle}
      showExcerpt={index === 2}
      variant={index === 2 ? 'lead' : 'standard'}
    />
  );
  return (
    <SectionWrapper id="culture" className="editorial-section culture-section">
      <EditorialHeading>Culture &amp; Lifestyle</EditorialHeading>
      <AdStoryGrid articles={[...leads.slice(0, 1), ...sides.slice(0, 4)]} category="culture" onSelectArticle={onSelectArticle}>
      <div className="culture-grid">
        <div className="culture-side">
          {card(0)}
          {card(1)}
        </div>
        <div className="culture-center">
          {card(2)}
          <EditorialAdSlot />
        </div>
        <div className="culture-side">
          {card(3)}
          {card(4)}
        </div>
      </div>
      </AdStoryGrid>
      <EditorialOverflow groups={[{ position: 'card', items: sides, shown: culture.length - 1 }, { position: 'lead', items: leads, shown: 1 }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
