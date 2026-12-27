"use client";
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';

import { CategoryTopics } from "@/src/components/CategoryTopics";
import { AnimatedTitle } from "@/src/components/AnimatedTitle";
import { useManagedPage } from "@/src/components/SiteProvider";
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
import { MoreArticles } from "./CategoryEditorialSections";
import { BeautySection } from "./BeautySection";
import { VideoSection } from "./VideoSection";
import { NewsletterSection } from "./NewsletterSection";
import { MediaHeading, MediaStoryRow, rotate } from "./MediaEditorialSections";
import * as data from "@/src/data/mediaPages";
import "@/src/styles/category-pages.css";
import "@/src/styles/editorial-pages.css";
import "@/src/styles/media-pages.css";
export function StoriesPage() {
  const covers = useEditorialQueue('hero', 'lead', [
    data.storiesCover,
    data.storiesFeature,
    ...data.storiesTrends.slice(0, 2),
  ]);
  const [slide, setSlide] = useAutoSlides(covers.length);
  const cover = covers[slide] || covers[0];
  const managedPage = useManagedPage();
  const latestLead = useEditorialQueue('stories-latest', 'lead', data.storiesLatest.slice(3, 4));
  const latestCards = useEditorialQueue('stories-latest', 'card', data.storiesLatest.filter((_, index) => index !== 3));
  const trends = useEditorialQueue('stories-trends', 'card', data.storiesTrends);
  const classicLead = useEditorialQueue('stories-classics', 'lead', [data.storiesClassic]);
  const classics = useEditorialQueue('stories-classics', 'card', data.storiesClassics);
  const featured = useEditorialQueue('stories-feature', 'lead', [data.storiesFeature, ...data.storiesTrends]);
  const featuredCards = useEditorialQueue('stories-feature', 'card', []);
  return (
    <MainLayout category="stories">
      {({ onSelectArticle, onSelectVideo }) => (
        <div className="category-page editorial-category-page stories-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <SectionWrapper id="hero" className="category-hero media-hero stories-hero">
            <h1>{managedPage?.content?.heading || "Stories"}</h1>
            <CategoryTopics category="stories" />
            {cover && <article className="stories-cover" {...websiteArticleAttributes(cover)}>
              <button
                className="stories-cover-photo"
                onClick={() => onSelectArticle(cover)}
                aria-label={`Read ${cover.title}`}
              >
                <ImageCard
                  src={cover.thumbnail?.src || cover.heroImage}
                  alt={cover.thumbnail?.alt || cover.title}
                  crop={cover.imageCrop}
                  aspectRatio="auto"
                  priority
                />
              </button>
              <span className="category-watermark" aria-hidden="true" />
              <div className="stories-cover-copy">
                <p>By. {cover.byline}</p>
                <h2>
                  <button onClick={() => onSelectArticle(cover)}>
                    <AnimatedTitle>{cover.title}</AnimatedTitle>
                  </button>
                </h2>
                <ReadButton
                  className="editorial-cover-read"
                  onClick={() => onSelectArticle(cover)}
                >
                  Read more
                </ReadButton>
              </div>
              <div className="hero-pagination">
                {covers.map((a, i) => (
                  <button
                    key={a.id}
                    aria-label={`Show story ${i + 1}`}
                    aria-pressed={slide === i}
                    onClick={() => setSlide(i)}
                  />
                ))}
              </div>
            </article>}
            <div className="category-divider" />
          </SectionWrapper>
          <MediaHeading
            id="stories-latest"
            title="Latest Blog"
            className="stories-latest"
          >
            {(offset) => {
              const sides = rotate(latestCards, offset).slice(0, data.storiesLatest.length - 1);
              return (
                <><div className="stories-latest-grid">
                  <div className="stories-latest-list">
                    {sides.slice(0, 3).map((a) => (
                      <ArticleCard
                        key={a.id}
                        article={a}
                        editorial
                        variant="horizontal"
                        showExcerpt={false}
                        onClick={onSelectArticle}
                      />
                    ))}
                  </div>
                  <ArticleCard
                    article={latestLead[0]}
                    imagePosition="lead"
                    editorial
                    hideAuthor
                    showExcerpt={false}
                    className="stories-latest-lead"
                    onClick={onSelectArticle}
                  />
                  <div className="stories-latest-list">
                    {sides.slice(3).map((a) => (
                      <ArticleCard
                        key={a.id}
                        article={a}
                        editorial
                        variant="horizontal"
                        showExcerpt={false}
                        onClick={onSelectArticle}
                      />
                    ))}
                  </div>
                </div><EditorialOverflow groups={[{ position: 'lead', items: latestLead, shown: 1 }]} select={onSelectArticle} /></>
              );
            }}
          </MediaHeading>
          <MediaHeading
            id="stories-trends"
            title="Latest Blog"
            className="stories-trends"
          >
            {(offset) => (
              <MediaStoryRow
                articles={rotate(trends, offset).slice(0, data.storiesTrends.length)}
                onSelectArticle={onSelectArticle}
              />
            )}
          </MediaHeading>
          <AdvertisementSection compact label={false} />
          <SectionWrapper
            id="stories-classics"
            className="editorial-section classics-section"
          >
            <EditorialHeading>WORLDLANE Classics</EditorialHeading>
            <ArticleCard
              article={classicLead[0]}
              imagePosition="lead"
              editorial
              variant="horizontal"
              className="classics-lead"
              readLabel="Read the edit"
              onClick={onSelectArticle}
            />
            <MediaStoryRow
              articles={classics.slice(0, data.storiesClassics.length)}
              onSelectArticle={onSelectArticle}
            />
            <EditorialOverflow groups={[{ position: 'lead', items: classicLead, shown: 1 },
              { position: 'card', items: classics, shown: data.storiesClassics.length }]} select={onSelectArticle} />
          </SectionWrapper>
          <MediaHeading
            id="stories-feature"
            title="Latest Blog"
            className="stories-feature"
          >
            {(offset) => (
              <>
                <FeatureStory
                  article={rotate(featured, offset)[0]}
                  onSelectArticle={onSelectArticle}
                />
                <EditorialOverflow groups={[{ position: 'card', items: featuredCards, shown: 0 }]} select={onSelectArticle} />
                <div className="category-divider" />
              </>
            )}
          </MediaHeading>
          <VideoSection
            position="story"
            articles={data.storiesVideos}
            onSelectVideo={onSelectVideo}
            previousIcon="71c26"
            nextIcon="0f781"
            playIcon="9d747"
          />
          <BeautySection
            articles={data.storiesBeauty}
            adIcon="5a42e"
            onSelectArticle={onSelectArticle}
          />
          <MoreArticles
            id="more-stories"
            title="More in Fashion"
            articles={data.storiesMore}
            additional={[...data.storiesTrends, ...data.storiesClassics]}
            onSelectArticle={onSelectArticle}
          />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
