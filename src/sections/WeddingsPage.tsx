"use client";
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

import { CategoryTopics } from "@/src/components/CategoryTopics";
import { AnimatedTitle } from "@/src/components/AnimatedTitle";
import { useState } from "react";
import { useDesignPreviewPath, useManagedPage } from "@/src/components/SiteProvider";
import { EditorialOverflow, useEditorialQueue } from "@/src/components/EditorialQueue";
import { useAutoSlides } from "@/src/hooks/useAutoSlides";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { AdvertisementSection } from "@/src/components/Advertisement";
import { ArticleCard } from "@/src/components/ArticleCard";
import { ImageCard } from "@/src/components/ImageCard";
import { ReadButton } from "@/src/components/ReadButton";
import { FeatureStory } from "@/src/components/FeatureStory";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { EditorialControls } from "@/src/components/EditorialControls";
import { MoreArticles } from "./CategoryEditorialSections";
import { VideoSection } from "./VideoSection";
import { NewsletterSection } from "./NewsletterSection";
import { weddingCover, weddingLatest, weddingPlanning, weddingMagazineCover,
  weddingMagazine, weddingVideos, weddingMore } from "@/src/data/weddingsPage";
import type { Article } from "@/src/data/articles";
import "@/src/styles/category-pages.css";
import "@/src/styles/editorial-pages.css";
import "@/src/styles/weddings-page.css";

function WeddingsHero({ onSelectArticle }: { onSelectArticle: (article: Article) => void }) {
  const stories = useEditorialQueue('hero', 'lead', [weddingCover, ...weddingLatest]);
  const [slide, setSlide] = useAutoSlides(stories.length);
  const story = stories[slide] || stories[0];
  const managedPage = useManagedPage();
  const reference = useDesignPreviewPath();
  return <SectionWrapper id="hero" className="category-hero weddings-hero">
    <h1>{managedPage?.content?.heading || "Weddings"}</h1>
    <CategoryTopics category="weddings" initialTopic="Wedding Designers" />
    {story && <article className="weddings-cover" {...websiteArticleAttributes(story)}>
      <button className="weddings-cover-photo" aria-label={`Read ${story.title}`} onClick={() => onSelectArticle(story)}>
        <ImageCard key={story.id} src={story.thumbnail?.src || story.heroImage} alt={story.thumbnail?.alt || story.title} objectPosition={reference ? story.heroPosition : undefined} aspectRatio="auto" priority sizes="(max-width: 1364px) 100vw, 1300px" />
      </button>
      <span className="category-watermark" aria-hidden="true" />
      <div className="weddings-cover-copy">
        <p>By. {story.byline}</p>
        <h2><button onClick={() => onSelectArticle(story)}><AnimatedTitle>{story.title}</AnimatedTitle></button></h2>
        <ReadButton className="editorial-cover-read" onClick={() => onSelectArticle(story)}>Read more</ReadButton>
      </div>
      <div className="hero-pagination" aria-label="Wedding cover stories">
        {stories.map((item, index) => <button key={item.id} aria-label={`Show wedding cover story ${index + 1}`} aria-pressed={slide === index} onClick={() => setSlide(index)} />)}
      </div>
    </article>}
    <div className="category-divider" />
  </SectionWrapper>;
}
export function WeddingsPage() {
  const [offset, setOffset] = useState(0);
  const queue = useEditorialQueue('latest-weddings', 'card', weddingLatest);
  const latest = queue.map((_, index) => queue[(offset + index) % queue.length]).slice(0, weddingLatest.length);
  const planning = useEditorialQueue('wedding-planning', 'lead', weddingPlanning);
  const planningCards = useEditorialQueue('wedding-planning', 'card', []);
  const magazineLead = useEditorialQueue('wedding-magazine', 'lead', [weddingMagazineCover]);
  const magazineCards = useEditorialQueue('wedding-magazine', 'card', weddingMagazine);
  return <MainLayout category="weddings">{({ onSelectArticle, onSelectVideo }) =>
    <div className="category-page editorial-category-page weddings-page">
      <AdvertisementSection wrapperClassName="category-top-showcase" />
      <WeddingsHero onSelectArticle={onSelectArticle} />
      <SectionWrapper id="latest-weddings" className="editorial-section weddings-latest">
        <EditorialHeading controls={<EditorialControls label="wedding stories" previousIcon="d6f38" nextIcon="a3a7a" onPrevious={() => setOffset((offset + queue.length - 1) % (queue.length || 1))} onNext={() => setOffset((offset + 1) % (queue.length || 1))} />}>Latest Videos</EditorialHeading>
        <div className="weddings-latest-grid">
          {latest.map(article => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} onClick={onSelectArticle} />)}
        </div>
      </SectionWrapper>
      <SectionWrapper id="wedding-planning" className="weddings-planning" innerClassName="weddings-planning-wrapper">
        <div className="weddings-planning-grid">
          {planning.slice(0, weddingPlanning.length).map(article => <FeatureStory key={article.id} article={article} onSelectArticle={onSelectArticle} />)}
        </div>
        <EditorialOverflow groups={[{ position: 'lead', items: planning, shown: weddingPlanning.length }, { position: 'card', items: planningCards, shown: 0 }]} select={onSelectArticle} />
      </SectionWrapper>
      <AdvertisementSection compact label={false} />
      <SectionWrapper id="wedding-magazine" className="editorial-section magazine-section editorial-magazine">
        <EditorialHeading>In the Magazine</EditorialHeading>
        <FeatureStory article={magazineLead[0]} onSelectArticle={onSelectArticle} />
        <div className="editorial-three">
          {magazineCards.slice(0, weddingMagazine.length).map(article => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} onClick={onSelectArticle} />)}
        </div>
        <EditorialOverflow groups={[{ position: 'lead', items: magazineLead, shown: 1 }, { position: 'card', items: magazineCards, shown: weddingMagazine.length }]} select={onSelectArticle} />
      </SectionWrapper>
      <VideoSection articles={weddingVideos} onSelectVideo={onSelectVideo} />
      <AdvertisementSection compact label={false} />
      <MoreArticles id="more-weddings" title="More in WORLDLANE People" articles={weddingMore} additional={[...weddingLatest, ...weddingPlanning]} onSelectArticle={onSelectArticle} />
      <NewsletterSection />
    </div>
  }</MainLayout>;
}
