'use client';
import { createContext, useContext } from 'react';
import type { HomeArticle } from '@/src/data/home';
import type { ImageSectionDefinition } from '@/src/data/imagePositions';
import type { WebsitePlacement } from '@/src/utils/websiteUpload';

export type WebsiteViewState = {
  revision: number; sections: ImageSectionDefinition[];
  draft?: HomeArticle & { websitePlacement?: WebsitePlacement };
};
export const WebsiteViewContext = createContext<WebsiteViewState | null>(null);
export const useWebsiteView = () => useContext(WebsiteViewContext);
