"use client";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import {
  Advertisement,
  AdvertisementSection,
  useAdvertisementsEnabled,
} from "@/src/components/Advertisement";
import { AdStoryGrid, EditorialAdSlot } from "@/src/components/AdStoryGrid";
import { ArticleCard } from "@/src/components/ArticleCard";
import { CategoryHero } from "@/src/components/CategoryHero";
import { EditorialHeading } from "@/src/components/EditorialHeading";
import { FeatureStory } from "@/src/components/FeatureStory";
import {
  MoreArticles,
  FeaturedEditorial,
  LatestPeople,
  PeopleVideoEditorial,
} from "./CategoryEditorialSections";
import { NewsletterSection } from "./NewsletterSection";
import { VideoSection } from "./VideoSection";
import {
  peopleHero,
  peopleLatest,
  peopleLatestLead,
  peopleVideoStories,
  peopleClassics,
  peopleMagazineHero,
  peopleMagazine,
  peopleCulture,
  peopleBlogHero,
  peopleMore,
  peopleVideos,
  additionalPeople,
} from "@/src/data/categoryPages";
import "@/src/styles/category-pages.css";
import { EditorialOverflow, useEditorialQueue } from "@/src/components/EditorialQueue";

export function PeoplePage() {
  const adsEnabled = useAdvertisementsEnabled();
  const classicLeads = useEditorialQueue('people-classics', 'lead', peopleClassics.slice(0, 1));
  const classics = useEditorialQueue('people-classics', 'square', peopleClassics.slice(1));
  const magazineLead = useEditorialQueue('people-magazine', 'lead', [peopleMagazineHero]);
  const magazineCards = useEditorialQueue('people-magazine', 'cover', peopleMagazine);
  const cultureLead = useEditorialQueue('people-culture', 'lead', peopleCulture.slice(2, 3));
  const cultureCards = useEditorialQueue('people-culture', 'square', peopleCulture.filter((_, index) => index !== 2));
  return (
    <MainLayout category="people">
      {({ onSelectArticle, onSelectVideo }) => (
        <div className="category-page people-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <CategoryHero
            kind="people"
            articles={[
              peopleHero,
              peopleMagazineHero,
              peopleBlogHero,
              peopleLatestLead,
            ]}
            onSelectArticle={onSelectArticle}
          />
          <LatestPeople
            articles={peopleLatest}
            lead={peopleLatestLead}
            onSelectArticle={onSelectArticle}
          />
          <PeopleVideoEditorial
            articles={peopleVideoStories}
            onSelectArticle={onSelectArticle}
          />
          <SectionWrapper
            id="people-classics"
            className="editorial-section classics-section"
          >
            <EditorialHeading>Worldlane Classics</EditorialHeading>
            <ArticleCard
              editorial
              article={classicLeads[0]}
              variant="horizontal"
              className="classics-lead"
              onClick={onSelectArticle}
              readLabel="Read the edit"
            />
            <div className="editorial-three">
              {classics.slice(0, peopleClassics.length - 1).map((article) => (
                <ArticleCard
                  key={article.id}
                  editorial
                  article={article}
                  imagePosition="square"
                  showExcerpt={false}
                  onClick={onSelectArticle}
                />
              ))}
            </div>
            <EditorialOverflow groups={[{ position: 'square', items: classics, shown: peopleClassics.length - 1 }, { position: 'lead', items: classicLeads, shown: 1 }]} select={onSelectArticle} />
          </SectionWrapper>
          <SectionWrapper
            id="people-magazine"
            className="editorial-section magazine-section"
          >
            <EditorialHeading>In the Magazine</EditorialHeading>
            <FeatureStory
              article={magazineLead[0]}
              onSelectArticle={onSelectArticle}
            />
            <div className="editorial-three">
              {magazineCards.slice(0, peopleMagazine.length).map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  imagePosition="cover"
                  editorial
                  showExcerpt={false}
                  onClick={onSelectArticle}
                />
              ))}
            </div>
            <EditorialOverflow groups={[{ position: 'lead', items: magazineLead, shown: 1 }, { position: 'cover', items: magazineCards, shown: peopleMagazine.length }]} select={onSelectArticle} />
          </SectionWrapper>
          <SectionWrapper
            id="people-culture"
            className="editorial-section people-culture"
          >
            <EditorialHeading>Culture &amp; Lifestyle</EditorialHeading>
            <AdStoryGrid articles={[...cultureLead.slice(0, 1), ...cultureCards.slice(0, peopleCulture.length - 1)]} category="people" onSelectArticle={onSelectArticle}>
            <div className="people-culture-grid">
              <div className="people-culture-side">
                {cultureCards.slice(0, 2).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    imagePosition="square"
                    editorial
                    showExcerpt={false}
                    onClick={onSelectArticle}
                  />
                ))}
              </div>
              <div className="people-culture-lead">
                <ArticleCard
                  article={cultureLead[0]}
                  editorial
                  variant="lead"
                  className="copy-above-photo"
                  onClick={onSelectArticle}
                />
                <EditorialAdSlot icon="d5039" />
              </div>
              <div className="people-culture-side">
                {cultureCards.slice(2, peopleCulture.length - 1).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    imagePosition="square"
                    editorial
                    showExcerpt={false}
                    onClick={onSelectArticle}
                  />
                ))}
              </div>
            </div>
            </AdStoryGrid>
            <EditorialOverflow groups={[{ position: 'lead', items: cultureLead, shown: 1 }, { position: 'square', items: cultureCards, shown: peopleCulture.length - 1 }]} select={onSelectArticle} />
            <div className="category-divider" />
          </SectionWrapper>
          {adsEnabled && <SectionWrapper className="people-mid-showcase">
            <Advertisement icon="f0d1b" />
          </SectionWrapper>}
          <FeaturedEditorial
            id="people-latest-feature"
            title="Latest Blog"
            articles={[peopleBlogHero, peopleMagazineHero, peopleHero]}
            onSelectArticle={onSelectArticle}
          />
            <VideoSection
              section="people-videos"
              onSelectVideo={onSelectVideo}
              articles={peopleVideos}
              previousIcon="14e69"
              nextIcon="3e6e9"
              playIcon="9d747"
            />
          <MoreArticles
            id="more-people"
            title="More in Worldlane People"
            articles={peopleMore}
            additional={additionalPeople}
            onSelectArticle={onSelectArticle}
          />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
