"use client";
import React from "react";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { ArticleCard } from "@/src/components/ArticleCard";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { Article } from "@/src/data/articles";
import { beauty } from "@/src/data/home";
import { AdStoryGrid, EditorialAdSlot } from "@/src/components/AdStoryGrid";
import { useEditorialQueue, EditorialOverflow } from "@/src/components/EditorialQueue";
import type { HomeArticle } from "@/src/data/home";
export function BeautySection({
  onSelectArticle,
  articles = beauty,
  adIcon,
}: {
  onSelectArticle: (article: Article) => void;
  articles?: Article[];
  adIcon?: string;
}) {
  const stories = articles as HomeArticle[];
  const list = useEditorialQueue('beauty', 'card', stories.slice(0, 3), 'Beauty edit');
  const portraits = useEditorialQueue('beauty', 'portrait', stories.slice(3));
  return (
    <SectionWrapper id="beauty" className="editorial-section beauty-section">
      <EditorialHeading>Beauty</EditorialHeading>
      <AdStoryGrid articles={[...list.slice(0, 3), ...portraits.slice(0, stories.length - 3)]} category="beauty" onSelectArticle={onSelectArticle}>
      <div className="beauty-grid">
        <div className="beauty-list">
          {list.slice(0, 3).map((article) => (
            <ArticleCard
              key={article.id}
              editorial
              variant="horizontal"
              article={article}
              onClick={onSelectArticle}
              showExcerpt={false}
              readLabel="Read the guide"
            />
          ))}
        </div>
        <div className="beauty-right">
          <div className="editorial-two">
            {portraits.slice(0, stories.length - 3).map((article) => (
              <ArticleCard
                key={article.id}
                editorial
                article={article}
                onClick={onSelectArticle}
                showExcerpt={false}
                readLabel="Read the guide"
              />
            ))}
          </div>
          <EditorialAdSlot icon={adIcon} />
        </div>
      </div>
      </AdStoryGrid>
      <EditorialOverflow groups={[{ position: 'card', items: list, shown: 3 }, { position: 'portrait', items: portraits, shown: stories.length - 3 }]} select={onSelectArticle} />
    </SectionWrapper>
  );
}
