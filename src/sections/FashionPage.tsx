"use client";
import { MainLayout } from "@/src/layouts/MainLayout";
import { SectionWrapper } from "@/src/layouts/SectionWrapper";
import {
  AdvertisementSection,
} from "@/src/components/Advertisement";
import { ArticleCard } from "@/src/components/ArticleCard";
import { AdStoryGrid, EditorialAdSlot } from "@/src/components/AdStoryGrid";
import { CategoryHero } from "@/src/components/CategoryHero";
import { MoreArticles } from "./CategoryEditorialSections";
import { NewsletterSection } from "./NewsletterSection";
import { VideoSection } from "./VideoSection";
import {
  fashionCover,
  fashionFeatures,
  fashionSpotlight,
  fashionMore,
  fashionVideos,
  additionalFashion,
} from "@/src/data/categoryPages";
import "@/src/styles/category-pages.css";
import { EditorialOverflow, useEditorialQueue } from "@/src/components/EditorialQueue";

export function FashionPage() {
  const lead = useEditorialQueue('latest-fashion', 'lead', fashionFeatures.slice(0, 1));
  const cards = useEditorialQueue('latest-fashion', 'card', fashionFeatures.filter((_, index) => index === 1 || index === 4));
  const portraits = useEditorialQueue('latest-fashion', 'tall', fashionFeatures.slice(2, 4));
  const spotlight = useEditorialQueue('designer-spotlight', 'lead', fashionSpotlight.slice(2));
  const spotlightCards = useEditorialQueue('designer-spotlight', 'card', fashionSpotlight.slice(0, 2));
  return (
    <MainLayout category="fashion">
      {({ onSelectArticle, onSelectVideo }) => (
        <div className="category-page fashion-page">
          <AdvertisementSection wrapperClassName="category-top-showcase" />
          <CategoryHero
            kind="fashion"
            articles={[fashionCover, ...fashionSpotlight]}
            onSelectArticle={onSelectArticle}
          />
          <SectionWrapper id="latest-fashion" className="fashion-intro-section">
            <AdStoryGrid articles={[...lead.slice(0, 1), ...cards.slice(0, 2), ...portraits.slice(0, 2)]} category="fashion" onSelectArticle={onSelectArticle}>
            <div className="fashion-intro-grid">
              <div className="fashion-intro-lead">
                <ArticleCard
                  article={lead[0]}
                  editorial
                  variant="lead"
                  onClick={onSelectArticle}
                />
                <EditorialAdSlot icon="26bfa" />
              </div>
              <div className="fashion-intro-stack">
                <ArticleCard
                  article={cards[0]}
                  editorial
                  showExcerpt={false}
                  className="fashion-short-photo"
                  onClick={onSelectArticle}
                />
                <ArticleCard
                  article={portraits[0]}
                  editorial
                  showExcerpt={false}
                  className="fashion-tall-photo"
                  onClick={onSelectArticle}
                />
              </div>
              <div className="fashion-intro-stack">
                <ArticleCard
                  article={portraits[1]}
                  editorial
                  showExcerpt={false}
                  className="fashion-tall-photo"
                  onClick={onSelectArticle}
                />
                <ArticleCard
                  article={cards[1]}
                  editorial
                  showExcerpt={false}
                  className="fashion-short-photo"
                  onClick={onSelectArticle}
                />
              </div>
            </div>
            </AdStoryGrid>
            <EditorialOverflow groups={[{ position: 'lead', items: lead, shown: 1 }, { position: 'card', items: cards, shown: 2 }, { position: 'tall', items: portraits, shown: 2 }]} select={onSelectArticle} />
            <div className="category-divider" />
          </SectionWrapper>
          <SectionWrapper
            id="designer-spotlight"
            className="fashion-spotlight-section"
          >
            <div className="fashion-spotlight-grid">
              <div className="fashion-spotlight-pair">
                {spotlightCards.slice(0, 2).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    editorial
                    showExcerpt={false}
                    onClick={onSelectArticle}
                  />
                ))}
              </div>
              <ArticleCard
                article={spotlight[0]}
                editorial
                variant="lead"
                showExcerpt={false}
                onClick={onSelectArticle}
              />
            </div>
            <EditorialOverflow groups={[{ position: 'lead', items: spotlight, shown: 1 }, { position: 'card', items: spotlightCards, shown: 2 }]} select={onSelectArticle} />
            <div className="category-divider" />
          </SectionWrapper>
          <VideoSection
              section="fashion-videos"
              onSelectVideo={onSelectVideo}
              articles={fashionVideos}
              previousIcon="14e69"
              nextIcon="d06fc"
              playIcon="9d747"
            />
          <MoreArticles
            id="more-fashion"
            title="More in Fashion"
            articles={fashionMore}
            additional={additionalFashion}
            onSelectArticle={onSelectArticle}
          />
          <NewsletterSection />
        </div>
      )}
    </MainLayout>
  );
}
