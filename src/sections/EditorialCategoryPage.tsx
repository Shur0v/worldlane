"use client";
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

import { CategoryTopics } from "@/src/components/CategoryTopics";
import { AnimatedTitle } from "@/src/components/AnimatedTitle";
import { useState } from "react";
import { useManagedPage } from "@/src/components/SiteProvider";
import { useEditorialQueue, EditorialOverflow } from "@/src/components/EditorialQueue";
import { useAutoSlides } from "@/src/hooks/useAutoSlides";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import { AdvertisementSection } from "@/src/components/Advertisement";
import { AdStoryGrid, EditorialAdSlot } from "@/src/components/AdStoryGrid";
import { ArticleCard } from "@/src/components/ArticleCard";
import { ImageCard } from "@/src/components/ImageCard";
import { ReadButton } from "@/src/components/ReadButton";
import { FeatureStory } from "@/src/components/FeatureStory";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { EditorialControls } from "@/src/components/EditorialControls";
import { MoreArticles } from "./CategoryEditorialSections";
import { VideoSection } from "./VideoSection";
import { NewsletterSection } from "./NewsletterSection";
import { editorialPages, type EditorialCategory } from "@/src/data/editorialPages";
import type { Article } from "@/src/data/articles";
import type { HomeArticle } from "@/src/data/home";
import "@/src/styles/category-pages.css";
import "@/src/styles/editorial-pages.css";

type Select = (article: Article) => void;
function EditorialHero({ category, onSelectArticle }: { category: EditorialCategory; onSelectArticle: Select }) {
  const page = editorialPages[category];
  const beautyCover = category === 'beauty';
  const slides = useEditorialQueue('hero', 'lead', beautyCover ? [page.cover] : category === 'culture' ? [page.cover, ...page.latest, page.feature] : [page.cover, ...page.latest]);
  const [slide, setSlide] = useAutoSlides(slides.length);
  const story = slides[slide] || slides[0];
  const managedPage = useManagedPage();
  const arrow = category === "lifestyle" ? "14e69" : "d6f38";
  const meta = <p className="editorial-cover-meta"><span>● {story?.kicker}</span><span>By {story?.byline}</span></p>;
  const title = story && <h2><button onClick={() => onSelectArticle(story)}><AnimatedTitle>{story.title}</AnimatedTitle></button></h2>;
  const photo = story && <button className="editorial-cover-photo" aria-label={`Read ${story.title}`} onClick={() => onSelectArticle(story)}>
    <ImageCard key={story.id} src={story.thumbnail?.src || story.heroImage} alt={story.thumbnail?.alt || story.title} aspectRatio="auto" crop={story.imageCrop} priority sizes="(max-width: 1364px) 100vw, 1300px" />
  </button>;
  const dots = <div className="hero-pagination" aria-label="Cover stories">{slides.map((item, index) =>
    <button key={item.id} aria-label={`Show cover story ${index + 1}`} aria-pressed={slide === index} onClick={() => setSlide(index)} />
  )}</div>;
  return <SectionWrapper id="hero" className={`category-hero editorial-hero editorial-hero--${category}`}>
    <h1>{managedPage?.content?.heading || page.title}</h1>
    <CategoryTopics category={category} initialTopic={page.activeTopic} arrow={arrow} />
    {story && <article className="editorial-cover" {...websiteArticleAttributes(story)}>
      {photo}
      <div className="editorial-cover-copy">{meta}{title}{category !== "lifestyle" && <ReadButton className="editorial-cover-read" onClick={() => onSelectArticle(story)}>Read the cover story</ReadButton>}</div>
      {slides.length > 1 && dots}
    </article>}
    <div className="category-divider" />
  </SectionWrapper>;
}
function Latest({ category, onSelectArticle }: { category: EditorialCategory; onSelectArticle: Select }) {
  const page = editorialPages[category];
  const [offset, setOffset] = useState(0);
  const lead = useEditorialQueue(`latest-${category}`, 'lead', category === 'beauty' ? page.latest.slice(0, 1) : []);
  const cards = useEditorialQueue(`latest-${category}`, 'card', category === 'beauty' ? page.latest.slice(1) : page.latest);
  const ordered = cards.map((_, index) => cards[(index + offset) % cards.length]).slice(0, page.latest.length - Number(category === 'beauty'));
  const controls = category === "beauty" || !cards.length ? undefined : <EditorialControls label={`latest ${category} stories`} onPrevious={() => setOffset((offset + cards.length - 1) % cards.length)} onNext={() => setOffset((offset + 1) % cards.length)} previousIcon={category === "lifestyle" ? "14e69" : "d6f38"} nextIcon={category === "lifestyle" ? "3e6e9" : "a3a7a"} />;
  const grid = <div className="editorial-three">
    {ordered.map((article, index) => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} className={category === "lifestyle" && index === 1 ? "copy-above-photo" : ""} onClick={onSelectArticle} />)}
    {category === "culture" && <EditorialAdSlot icon="be8ae" className="culture-latest-showcase" />}
  </div>;
  return <SectionWrapper id={`latest-${category}`} className={`editorial-section editorial-latest editorial-latest--${category}`}>
    <EditorialHeading controls={controls}>{category === "beauty" ? "Latest in Beauty" : "Latest Videos"}</EditorialHeading>
    {category === "beauty" ? <div className="beauty-latest-grid">
      <ArticleCard article={lead[0]} editorial variant="lead" showExcerpt={false} onClick={onSelectArticle} />
      <div className="beauty-latest-list">{ordered.map(article => <ArticleCard key={article.id} article={article} editorial variant="horizontal" showExcerpt={false} onClick={onSelectArticle} />)}</div>
    </div> : category === "culture" ? (
      <AdStoryGrid articles={ordered} category={category} onSelectArticle={onSelectArticle}>{grid}</AdStoryGrid>
    ) : grid}
    {category === 'beauty' && <EditorialOverflow groups={[{ position: 'lead', items: lead, shown: 1 }, { position: 'card', items: cards, shown: ordered.length }]} select={onSelectArticle} />}
  </SectionWrapper>;
}
function StoryRow({ stories, onSelectArticle, hideAuthor = false }: { stories: HomeArticle[]; onSelectArticle: Select; hideAuthor?: boolean }) {
  return <div className="editorial-three">{stories.map(article => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} hideAuthor={hideAuthor} onClick={onSelectArticle} />)}</div>;
}
export function EditorialCategoryPage({ category }: { category: EditorialCategory }) {
  const page = editorialPages[category];
  const features = useEditorialQueue(`features-${category}`, 'card', category === 'culture' ? editorialPages.culture.classics
    : category === 'lifestyle' ? page.features.filter((_, index) => index !== 2) : page.features);
  const featuresLead = useEditorialQueue(`features-${category}`, 'lead', [category === 'culture' ? editorialPages.culture.classic : category === 'lifestyle' ? page.features[2] : page.feature]);
  const travel = useEditorialQueue('culture-travel', 'lead', [page.feature]);
  const travelCards = useEditorialQueue('culture-travel', 'card', page.features);
  const lifestyleLead = useEditorialQueue('lifestyle-feature', 'lead', [page.feature]);
  return <MainLayout category={category}>{({ onSelectArticle, onSelectVideo }) =>
    <div className={`category-page editorial-category-page ${category}-page`}>
      <AdvertisementSection wrapperClassName="category-top-showcase" />
      <EditorialHero category={category} onSelectArticle={onSelectArticle} />
      <Latest category={category} onSelectArticle={onSelectArticle} />
      {category === "beauty" && <>
        <AdvertisementSection compact label={false} />
        <SectionWrapper id="features-beauty" className="editorial-section magazine-section editorial-magazine">
          <EditorialHeading>In the Magazine</EditorialHeading>
          <FeatureStory article={featuresLead[0]} onSelectArticle={onSelectArticle} />
          <StoryRow stories={features.slice(0, page.features.length)} onSelectArticle={onSelectArticle} />
          <EditorialOverflow groups={[{ position: 'lead', items: featuresLead, shown: 1 }, { position: 'card', items: features, shown: page.features.length }]} select={onSelectArticle} />
        </SectionWrapper>
      </>}
      {category === "culture" && <>
        <SectionWrapper id="features-culture" className="editorial-section classics-section">
          <EditorialHeading>WORLDLANE Classics</EditorialHeading>
          <ArticleCard article={featuresLead[0]} editorial variant="horizontal" className="classics-lead" readLabel="Read the edit" onClick={onSelectArticle} />
          <StoryRow stories={features.slice(0, editorialPages.culture.classics.length)} onSelectArticle={onSelectArticle} />
          <EditorialOverflow groups={[{ position: 'card', items: features, shown: editorialPages.culture.classics.length }, { position: 'lead', items: featuresLead, shown: 1 }]} select={onSelectArticle} />
        </SectionWrapper>
        <AdvertisementSection wrapperClassName="editorial-labeled-showcase" />
        <SectionWrapper id="culture-travel" className="editorial-section culture-travel">
          <ArticleCard article={travel[0]} editorial variant="horizontal" imagePosition="lead" showExcerpt={false} className="culture-travel-lead" onClick={onSelectArticle} />
          <StoryRow stories={travelCards.slice(0, page.features.length)} onSelectArticle={onSelectArticle} />
          <EditorialOverflow groups={[{ position: 'lead', items: travel, shown: 1 }, { position: 'card', items: travelCards, shown: page.features.length }]} select={onSelectArticle} />
        </SectionWrapper>
        <AdvertisementSection compact label={false} />
      </>}
      {category === "lifestyle" && <>
        <SectionWrapper id="lifestyle-feature" className="lifestyle-feature">
          <FeatureStory article={lifestyleLead[0]} onSelectArticle={onSelectArticle} />
          <EditorialOverflow groups={[{ position: 'lead', items: lifestyleLead, shown: 1 }]} select={onSelectArticle} />
          <div className="category-divider" />
        </SectionWrapper>
        <SectionWrapper id="features-lifestyle" className="editorial-section lifestyle-culture">
          <EditorialHeading>Culture &amp; Lifestyle</EditorialHeading>
          <AdStoryGrid articles={[...featuresLead.slice(0, 1), ...features.slice(0, page.features.length - 1)]} category={category} onSelectArticle={onSelectArticle}>
          <div className="people-culture-grid">
            <div className="people-culture-side">{features.slice(0, 2).map(article => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} onClick={onSelectArticle} />)}</div>
            <div className="people-culture-lead"><ArticleCard article={featuresLead[0]} editorial variant="lead" onClick={onSelectArticle} /><EditorialAdSlot icon="a5020" /></div>
            <div className="people-culture-side">{features.slice(2, page.features.length - 1).map(article => <ArticleCard key={article.id} article={article} editorial showExcerpt={false} onClick={onSelectArticle} />)}</div>
          </div>
          </AdStoryGrid>
          <EditorialOverflow groups={[{ position: 'lead', items: featuresLead, shown: 1 }, { position: 'card', items: features, shown: page.features.length - 1 }]} select={onSelectArticle} />
          <div className="category-divider" />
        </SectionWrapper>
      </>}
      <VideoSection articles={page.videos} onSelectVideo={onSelectVideo} previousIcon={category === "lifestyle" ? "14e69" : "d6f38"} nextIcon={category === "lifestyle" ? "3e6e9" : "a3a7a"} playIcon={category === "lifestyle" ? "d3f9b" : "b615f"} />
      {category === "lifestyle" && <AdvertisementSection compact label={false} />}
      <MoreArticles id={`more-${category}`} title={`More in ${page.title}`} articles={page.more} additional={page.latest} onSelectArticle={onSelectArticle} />
      <NewsletterSection />
    </div>
  }</MainLayout>;
}
