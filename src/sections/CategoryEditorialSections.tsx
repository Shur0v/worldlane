"use client";
import React, { useState } from "react";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { ArticleCard } from "@/src/components/ArticleCard";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { EditorialControls } from "@/src/components/EditorialControls";
import { FeatureStory } from "@/src/components/FeatureStory";
import { AdStoryGrid, EditorialAdSlot } from "@/src/components/AdStoryGrid";
import type { Article } from "@/src/data/articles";
import type { HomeArticle } from "@/src/data/home";
import { useSite } from "@/src/components/SiteProvider";
import { demoArticles } from "@/src/data/demoArticles";
import { EditorialOverflow, useEditorialQueue } from "@/src/components/EditorialQueue";

type Select = (article: Article) => void;
export function MoreArticles({
  title,
  articles,
  additional,
  onSelectArticle,
  id,
}: {
  title: string;
  articles: HomeArticle[];
  additional: HomeArticle[];
  onSelectArticle: Select;
  id: string;
}) {
  const [count, setCount] = useState(0);
  const site = useSite();
  const position = id === 'more-people' ? 'square' : 'card';
  const queue = useEditorialQueue(id, position, articles);
  const known = new Set([...queue, ...additional].map(article => article.id));
  const extras = site?.edition ? site.edition.pool.filter(item=>!queue.some(current=>current.slug===item.slug)) : [...additional, ...(site?.articles || demoArticles).filter(article => !known.has(article.id)
    && !article.destination && (id.includes('stories') || article.category === articles[0]?.category))];
  const extraStories = [...queue.slice(articles.length).filter(article => article.managed || article.shares?.length), ...extras.filter(article => !site?.suppressed.includes(article.id))];
  const items = [...queue.slice(0, articles.length), ...extraStories.slice(0, count)];
  return (
    <SectionWrapper id={id} className="editorial-section category-more">
      <EditorialHeading>{title}</EditorialHeading>
      <div className="category-more-rows">
        {Array.from({ length: Math.ceil(items.length / 3) }, (_, row) => (
          <div className="editorial-three" key={row}>
            {items.slice(row * 3, row * 3 + 3).map((article, index) => (
              <ArticleCard
                key={`${article.id}-${index}`}
                article={article}
                imagePosition={position}
                editorial
                showExcerpt={false}
                onClick={onSelectArticle}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="category-load-more">
        <button
          onClick={() => setCount(count + 6)}
          disabled={count >= extraStories.length}
        >
          {count >= extraStories.length ? "All stories loaded" : "Load more"}
        </button>
        <span className="sr-only" role="status">
          Showing {items.length} stories
        </span>
      </div>
    </SectionWrapper>
  );
}
export function FeaturedEditorial({
  id,
  title,
  articles,
  onSelectArticle,
}: {
  id: string;
  title: string;
  articles: HomeArticle[];
  onSelectArticle: Select;
}) {
  const [index, setIndex] = useState(0);
  const leads = useEditorialQueue(id, 'lead', articles);
  const cards = useEditorialQueue(id, 'square', []);
  return (
    <SectionWrapper id={id} className="editorial-section category-featured">
      <EditorialHeading
        controls={
          <EditorialControls
            label={title}
            onPrevious={() =>
              setIndex((index + leads.length - 1) % (leads.length || 1))
            }
            onNext={() => setIndex((index + 1) % (leads.length || 1))}
          />
        }
      >
        {title}
      </EditorialHeading>
      <FeatureStory
        article={leads[index] || leads[0]}
        onSelectArticle={onSelectArticle}
      />
      <EditorialOverflow groups={[{ position: 'square', items: cards, shown: 0 }]} select={onSelectArticle} />
      <div className="category-divider" />
    </SectionWrapper>
  );
}
export function LatestPeople({
  articles,
  lead,
  onSelectArticle,
}: {
  articles: HomeArticle[];
  lead: HomeArticle;
  onSelectArticle: Select;
}) {
  const [index, setIndex] = useState(0);
  const leads = useEditorialQueue('people-latest', 'lead', [lead]);
  const stories = useEditorialQueue('people-latest', 'square', articles);
  const count = Math.max(leads.length, stories.length, 1);
  const current = leads[index % leads.length];
  const cards = stories.map((_, i) => stories[(i + index) % stories.length]).slice(0, articles.length);
  return (
    <SectionWrapper
      id="people-latest"
      className="editorial-section people-latest"
    >
      <EditorialHeading
        controls={
          <EditorialControls
            label="latest blogs"
            onPrevious={() =>
              setIndex((index + count - 1) % count)
            }
            onNext={() => setIndex((index + 1) % count)}
          />
        }
      >
        Latest Blog
      </EditorialHeading>
      <AdStoryGrid articles={current ? [current, ...cards] : cards} category="people" onSelectArticle={onSelectArticle}>
      <div className="people-latest-grid">
        <div className="people-latest-list">
          {cards.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              imagePosition="square"
              editorial
              variant="horizontal"
              showExcerpt={false}
              onClick={onSelectArticle}
            />
          ))}
        </div>
        <ArticleCard
          article={current}
          imagePosition="lead"
          editorial
          variant="lead"
          className="people-latest-lead"
          showExcerpt={false}
          onClick={onSelectArticle}
        />
        <EditorialAdSlot className="people-latest-showcase" icon="f0d1b" />
      </div>
      </AdStoryGrid>
    </SectionWrapper>
  );
}
export function PeopleVideoEditorial({
  articles,
  onSelectArticle,
}: {
  articles: HomeArticle[];
  onSelectArticle: Select;
}) {
  const [offset, setOffset] = useState(0);
  const stories = useEditorialQueue('people-video-editorial', 'card', articles);
  const ordered = articles.slice(0, stories.length).map((_, index) => stories[(index + offset) % stories.length]);
  return (
    <SectionWrapper id="people-video-editorial" className="editorial-section people-video-editorial">
      <EditorialHeading
        controls={
          <EditorialControls
            label="video stories"
            onPrevious={() =>
              setOffset((offset + stories.length - 1) % (stories.length || 1))
            }
            onNext={() => setOffset((offset + 1) % (stories.length || 1))}
          />
        }
      >
        Latest Videos
      </EditorialHeading>
      <div className="editorial-three">
        {ordered.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            editorial
            showExcerpt={false}
            className={index !== 1 ? "copy-above-photo" : ""}
            onClick={onSelectArticle}
          />
        ))}
      </div>
    </SectionWrapper>
  );
}
