"use client";
import { websiteArticleAttributes } from '@/src/utils/websiteUpload';
import { CategoryTopics } from "@/src/components/CategoryTopics";

import { AnimatedTitle } from "@/src/components/AnimatedTitle";
import { useSite, useManagedPage } from "@/src/components/SiteProvider";
import { EditorialOverflow, useEditorialQueue } from "@/src/components/EditorialQueue";
import { MAGAZINE_IMAGE } from "@/src/data/imagePositions";
import { ImagePositionScope } from "@/src/components/ImagePositionScope";
import { useRef } from "react";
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
import { NewsletterSection } from "./NewsletterSection";
import {
  MediaHeading,
  MediaStoryRow,
  rotate,
} from "./MediaEditorialSections";
import * as data from "@/src/data/mediaPages";
import "@/src/styles/category-pages.css";
import "@/src/styles/editorial-pages.css";
import "@/src/styles/media-pages.css";
import "@/src/styles/managed-content.css";
export function MagazinePage() {
  const track = useRef<HTMLDivElement>(null);
  const site = useSite();
  const managedPage = useManagedPage();
  const coverStories = useEditorialQueue('magazine-covers', 'cover', data.magazineCovers);
  const coverStory = coverStories[0];
  const covers = useEditorialQueue('magazine-cover', 'cover', [data.magazineCover], undefined, [{ section: 'hero', position: 'lead' }]);
  const cover = covers[0] || coverStory;
  const editorialLead = useEditorialQueue('magazine-editorials', 'lead', data.magazineLatest.slice(1, 2));
  const editorialLeft = useEditorialQueue('magazine-editorials', 'card', data.magazineLatest.slice(0, 1));
  const editorialRight = useEditorialQueue('magazine-editorials', 'right', data.magazineLatest.slice(2));
  const magazineLead = useEditorialQueue('magazine-latest-videos', 'lead', [data.magazineLead]);
  const magazineCards = useEditorialQueue('magazine-latest-videos', 'card', data.magazineLeadCards);
  const featureLead = useEditorialQueue('in-magazine', 'lead', [data.magazineFeature]);
  const featureCovers = useEditorialQueue('in-magazine', 'cover', data.magazineFeatureCards);
  return (
    <MainLayout category="magazine">
      {({ onSelectArticle, onOpenSubscribe }) => (
        <div className="category-page editorial-category-page magazine-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <SectionWrapper id="magazine-cover" className="category-hero media-hero">
            <h1>{managedPage?.content?.heading || "Magazine"}</h1>
            <CategoryTopics category="magazine" initialTopic="Digital Edition" onSubscribe={onOpenSubscribe} />
            {cover && <article className="magazine-cover" {...websiteArticleAttributes(cover)}>
              <div className="magazine-cover-copy">
                <p>By. {cover.byline}</p>
                <h2>
                  <button onClick={() => onSelectArticle(cover)}>
                    <AnimatedTitle>{cover.title}</AnimatedTitle>
                  </button>
                </h2>
                <p className="media-cover-excerpt">
                  {cover.excerpt}
                </p>
                <ReadButton
                  className="editorial-cover-read"
                  onClick={() => onSelectArticle(cover)}
                >
                  Read more
                </ReadButton>
              </div>
              <button
                className="magazine-cover-photo"
                aria-label={`Read ${cover.title}`}
                onClick={() => onSelectArticle(cover)}
              >
                <ImageCard
                  src={cover.thumbnail?.src || cover.heroImage}
                  alt={cover.thumbnail?.alt || cover.title}
                  aspectRatio="auto"
                  useFrame={false}
                  priority
                />
              </button>
            </article>}
            <ImagePositionScope section="magazine-cover"><EditorialOverflow groups={[{ position: 'cover', items: covers, shown: 1 }]} select={onSelectArticle} /></ImagePositionScope>
            <div className="category-divider" />
          </SectionWrapper>
          {site?.issuesChanged && !!site.issues.length && <SectionWrapper id="issue-archive" className="editorial-section"><EditorialHeading>The magazine archive</EditorialHeading><div className="managed-issue-grid">{site.issues.map(issue => <article key={issue.id}>{issue.image && <ImageCard src={issue.image} alt={issue.title} aspectRatio="auto" frame={MAGAZINE_IMAGE} />}<h2>{issue.title}</h2><p>Issue {issue.fields.number} · {issue.fields.season}</p></article>)}</div></SectionWrapper>}
          {coverStory && <SectionWrapper
            id="magazine-covers"
            className="editorial-section magazine-covers"
          >
            <EditorialHeading
              controls={
                <EditorialControls
                  label="magazine covers"
                  previousIcon="d6f38"
                  nextIcon="a3a7a"
                  onPrevious={() =>
                    track.current?.scrollBy({ left: -383, behavior: "smooth" })
                  }
                  onNext={() =>
                    track.current?.scrollBy({ left: 383, behavior: "smooth" })
                  }
                />
              }
            >
              Latest Blog
            </EditorialHeading>
            <div className="magazine-covers-layout">
              <div className="magazine-intro" {...websiteArticleAttributes(coverStory)}>
                <p>By. {coverStory.byline}</p>
                <h3>
                  <button
                    onClick={() => onSelectArticle(coverStory)}
                  >
                    <AnimatedTitle>{coverStory.title}</AnimatedTitle>
                  </button>
                </h3>
                <p className="media-cover-excerpt">
                  {coverStory.excerpt}
                </p>
                <ReadButton
                  className="editorial-cover-read"
                  onClick={() => onSelectArticle(coverStory)}
                >
                  Read more
                </ReadButton>
              </div>
              <div className="magazine-cover-track no-scrollbar" ref={track}>
                {coverStories.map((a) => (
                  <button
                    key={a.id}
                    {...websiteArticleAttributes(a)}
                    onClick={() => onSelectArticle(a)}
                    aria-label={`Read ${a.title}`}
                  >
                    <ImageCard
                      src={a.thumbnail?.src || a.heroImage}
                      alt={a.thumbnail?.alt || a.title}
                      imagePosition="cover"
                      crop={a.imageCrop}
                      aspectRatio="auto"
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="category-divider" />
          </SectionWrapper>}
          <MediaHeading
            id="magazine-editorials"
            title="Latest Blog"
            className="magazine-latest"
          >
            {(offset) => {
              const positions = [
                ['card', rotate(editorialLeft, offset)[0]],
                ['lead', rotate(editorialLead, offset)[0]],
                ['right', rotate(editorialRight, offset)[0]],
              ] as const;
              return <><div className="magazine-latest-grid">
                {positions.map(([position, a]) => a && (
                  <ArticleCard
                    key={position}
                    article={a}
                    className={`magazine-editorial-${position}`}
                    imagePosition={position}
                    editorial
                    hideAuthor
                    showExcerpt={false}
                    onClick={onSelectArticle}
                  />
                ))}
              </div></>;
            }}
          </MediaHeading>
          <MediaHeading
            id="magazine-latest-videos"
            title="Latest Videos"
            className="culture-travel magazine-lead"
          >
            {(offset) => (
              <>
                <ArticleCard
                  article={magazineLead[0]}
                  imagePosition="lead"
                  editorial
                  variant="horizontal"
                  className="culture-travel-lead"
                  showExcerpt={false}
                  onClick={onSelectArticle}
                />
                <MediaStoryRow
                  articles={rotate(magazineCards, offset).slice(0, data.magazineLeadCards.length)}
                  onSelectArticle={onSelectArticle}
                />
                <EditorialOverflow groups={[{ position: 'lead', items: magazineLead, shown: 1 }]} select={onSelectArticle} />
              </>
            )}
          </MediaHeading>
          <SectionWrapper
            id="in-magazine"
            className="editorial-section magazine-section editorial-magazine"
          >
            <EditorialHeading>In the Magazine</EditorialHeading>
            <FeatureStory
              article={featureLead[0]}
              onSelectArticle={onSelectArticle}
            />
            <MediaStoryRow
              articles={featureCovers.slice(0, data.magazineFeatureCards.length)}
              imagePosition="cover"
              onSelectArticle={onSelectArticle}
            />
            <EditorialOverflow groups={[{ position: 'lead', items: featureLead, shown: 1 },
              { position: 'cover', items: featureCovers, shown: data.magazineFeatureCards.length }]} select={onSelectArticle} />
          </SectionWrapper>
          <AdvertisementSection compact label={false} />
          <MoreArticles
            id="more-magazine"
            title="More in Magazine"
            articles={data.magazineMore}
            additional={[...data.magazineLatest, ...data.magazineLeadCards]}
            onSelectArticle={onSelectArticle}
          />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
