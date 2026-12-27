'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { Article } from '@/src/data/articles';
import { topStories } from '@/src/data/home';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function TopStoriesSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const leadCount = Math.ceil(topStories.length / 3);
  const leads = useEditorialQueue('top-stories', 'card', topStories.filter((_, index) => index % 3 === 0), 'Top stories');
  const minis = useEditorialQueue('top-stories', 'mini', topStories.filter((_, index) => index % 3 !== 0));
  return (
    <SectionWrapper
      id="stories"
      className="editorial-section top-stories-section"
    >
      <EditorialHeading>Top Stories</EditorialHeading>
      <div className="editorial-three">
        {Array.from({ length: leadCount }, (_, index) => index).map((index) => (
          <div className="top-stories-column" key={index}>
            <ArticleCard
              editorial
              article={leads[index]}
              imagePosition="card"
              variant="lead"
              onClick={onSelectArticle}
              showExcerpt
            />
            {minis.slice(index * 2, index * 2 + 2).map((article) => (
              <ArticleCard
                key={article.id}
                editorial
                variant="horizontal"
                className="mini-story"
                article={article}
                onClick={onSelectArticle}
                hideAuthor
                showExcerpt={false}
              />
            ))}
          </div>
        ))}
      </div>
      <EditorialOverflow groups={[{ position: 'card', items: leads, shown: leadCount }, { position: 'mini', items: minis, shown: topStories.length - leadCount }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
