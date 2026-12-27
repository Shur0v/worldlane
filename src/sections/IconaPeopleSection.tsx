'use client';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { Article } from '@/src/data/articles';
import { classics } from '@/src/data/home';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
export function IconaPeopleSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const leads = useEditorialQueue('icona-people', 'lead', classics.slice(0, 1), 'WORLDLANE People');
  const stories = useEditorialQueue('icona-people', 'square', classics.slice(1));
  return (
    <SectionWrapper
      id="icona-people"
      className="editorial-section classics-section"
    >
      <EditorialHeading>Worldlane Classics</EditorialHeading>
      <ArticleCard
        editorial
        article={leads[0]}
        variant="horizontal"
        className="classics-lead"
        onClick={onSelectArticle}
        readLabel="Read the edit"
      />
      <div className="editorial-three">
        {stories.slice(0, classics.length - 1).map((article) => (
          <ArticleCard
            key={article.id}
            editorial
            article={article}
            imagePosition="square"
            onClick={onSelectArticle}
            showExcerpt={false}
          />
        ))}
      </div>
      <EditorialOverflow groups={[{ position: 'square', items: stories, shown: classics.length - 1 }, { position: 'lead', items: leads, shown: 1 }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
