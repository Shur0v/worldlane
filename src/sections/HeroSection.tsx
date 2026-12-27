'use client';
import React from 'react';
import { useAutoSlides } from '@/src/hooks/useAutoSlides';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { FeatureStory } from '@/src/components/FeatureStory';
import { HomeHeadline } from '@/src/components/HomeHeadline';
import { heroStories } from '@/src/data/home';
import { Article } from '@/src/data/articles';
import { useManagedPage, useSite } from '@/src/components/SiteProvider';
import { useEditorialQueue } from '@/src/components/EditorialQueue';
export function HeroSection({
  onSelectArticle,
}: {
  onSelectArticle: (article: Article) => void;
}) {
  const stories = useEditorialQueue('cover-stories', 'lead', heroStories, 'Cover story');
  const page = useManagedPage('/');
  const site = useSite();
  const mode = site?.edition?.audience.mode;
  const [active, setActive] = useAutoSlides(stories.length);
  return (
    <SectionWrapper className="home-hero">
      <div className="hero-intro">
        <HomeHeadline title={page?.content?.heading || site?.settings.tagline || (mode === "study" ? "Your guide to studying abroad" : mode === "work" ? "Your guide to working abroad" : "Your Gateway to Global Opportunities")} />
        <p>{page?.content?.intro || (mode === 'study' ? 'Explore programs, funding and admission requirements.' : mode === 'work' ? 'Explore employers, skills and international hiring.' : 'Explore study and work opportunities around the world.')}</p>
      </div>
      {stories.length > 0 && <FeatureStory
        article={stories[active]}
        onSelectArticle={onSelectArticle}
      >
        <div className="hero-pagination" aria-label="Featured stories">
          {stories.map((story, index) => (
            <button
              key={story.id}
              aria-label={`Go to slide ${index + 1}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      </FeatureStory>}
    </SectionWrapper>
  );
}
