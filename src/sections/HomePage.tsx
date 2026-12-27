'use client';
import React from 'react';
import { MainLayout } from '@/src/layouts/MainLayout';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { HeroSection } from '@/src/sections/HeroSection';
import { ReadNowSection } from '@/src/sections/ReadNowSection';
import { LatestFashionSection } from '@/src/sections/LatestFashionSection';
import { BeautySection } from '@/src/sections/BeautySection';
import { CultureSection } from '@/src/sections/CultureSection';
import { LifestyleSection } from '@/src/sections/LifestyleSection';
import { IconaPeopleSection } from '@/src/sections/IconaPeopleSection';
import { VideoSection } from '@/src/sections/VideoSection';
import { MagazineArchiveSection } from '@/src/sections/MagazineArchiveSection';
import { NewsletterSection } from '@/src/sections/NewsletterSection';
import { TopStoriesSection } from '@/src/sections/TopStoriesSection';
import { AdvertisementSection } from '@/src/components/Advertisement';
import { FeatureStory } from '@/src/components/FeatureStory';
import { useManagedPage, useSite } from '@/src/components/SiteProvider';
import { heroStories } from '@/src/data/home';
import type { HomeSection } from '@/src/data/homeSections';
import { visibleHomeSections } from '@/src/utils/homepage';
import { homeImageSection } from '@/src/data/imagePositions';
import { ImagePositionScope } from '@/src/components/ImagePositionScope';
import { useEditorialQueue, EditorialOverflow } from '@/src/components/EditorialQueue';
import { advertisementsEnabled } from '@/src/utils/advertising';
export function HomePage() {
  const page = useManagedPage('/');
  const site = useSite();
  const sequence = visibleHomeSections(page?.content?.sections, site?.placements || [])
    .filter(section => !section.startsWith('Advertisement') || advertisementsEnabled(site?.settings));
  const features = useEditorialQueue('feature-story', 'lead', [heroStories[2]], 'Feature story');
  return (
    <MainLayout>
      {({ onSelectArticle, onSelectVideo }) => (
        (() => {
          const sections: Record<HomeSection, React.ReactNode> = {
            'Cover stories': <HeroSection onSelectArticle={onSelectArticle} />,
            'Advertisement': <AdvertisementSection />,
            'Read now': <ReadNowSection onSelectArticle={onSelectArticle} />,
            'Latest fashion': <LatestFashionSection onSelectArticle={onSelectArticle} />,
            'Advertisement 2': <AdvertisementSection compact />,
            'WORLDLANE People': <IconaPeopleSection onSelectArticle={onSelectArticle} />,
            'Video': <VideoSection onSelectVideo={onSelectVideo} onSelectArticle={onSelectArticle} />,
            'Beauty': <BeautySection onSelectArticle={onSelectArticle} />,
            'Magazine archive': <MagazineArchiveSection onSelectArticle={onSelectArticle} />,
            'Culture': <CultureSection onSelectArticle={onSelectArticle} />,
            'Top stories': <TopStoriesSection onSelectArticle={onSelectArticle} />,
            'Feature story': <SectionWrapper className="editorial-feature-section"><FeatureStory article={features[0]} onSelectArticle={onSelectArticle} />
              <EditorialOverflow groups={[{ position: 'lead', items: features, shown: 1 }]} select={onSelectArticle} /></SectionWrapper>,
            'Lifestyle': <LifestyleSection onSelectArticle={onSelectArticle} />,
            'Newsletter': <NewsletterSection />,
          };
          return sequence.map(key => <ImagePositionScope key={key} section={homeImageSection(key)}><div data-home-section={key}>{sections[key]}</div></ImagePositionScope>);
        })()

      )}
    </MainLayout>
  );
}
