'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { imageSections, type ImageSize } from '@/src/data/imagePositions';
import { useDesignPreviewPath, useSite, useSitePathname } from './SiteProvider';

const ImageSectionContext = createContext<{ section: string; exact?: boolean } | undefined>(undefined);

export function ImagePositionScope({ section, exact, children }: { section?: string; exact?: boolean; children: ReactNode }) {
  const inherited = useContext(ImageSectionContext);
  const current = section || inherited?.section;
  return <ImageSectionContext.Provider value={current ? { section: current, exact: exact ?? (inherited?.section === current && inherited.exact) } : undefined}>{children}</ImageSectionContext.Provider>;
}

export function useImageSection(keys: string[]) {
  const page = useSitePathname();
  const inherited = useContext(ImageSectionContext);
  const definitions = imageSections(page);
  if (inherited) return inherited.section;
  return keys.find(key => definitions.some(section => section.id === key))
    || (keys.includes('category-hero') && (page === '/magazine' ? 'magazine-cover' : 'hero')) || undefined;
}

export function useImageFrame(sectionId?: string, positionId?: string): ImageSize | undefined {
  const site = useSite();
  const page = useSitePathname();
  const reference = useDesignPreviewPath();
  const scope = useContext(ImageSectionContext);
  // The original CSS sizes public sections. Topic and overflow cards use the reference ratio explicitly.
  if (reference || !scope?.exact) return undefined;
  const topics = site?.categories.find(category => `/${category.slug === 'people' ? 'icona-people' : category.slug}` === page)?.topics;
  const section = imageSections(page, topics).find(item => item.id === (sectionId || scope?.section));
  if (!section) return undefined;
  const position = section.positions.find(item => item.id === positionId)
    || section.positions.find(item => item.id === 'card') || section.positions[0];
  return position.size;
}
