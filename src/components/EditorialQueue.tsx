'use client';

import { slotStories } from '@/src/editorial/catalog';
import { useState } from 'react';
import { useDesignPreviewPath, useSite, useSitePathname } from './SiteProvider';
import { ArticleCard } from './ArticleCard';
import { ImagePositionScope } from './ImagePositionScope';
import { categoryPath, editorialPlacementOrder } from '@/src/utils/contentPolicy';
import { HOME_SECTIONS, type HomeSection } from '@/src/data/homeSections';
import { homeImageSection, topicImageSection, type ArticleDestination } from '@/src/data/imagePositions';
import { homepageLead } from '@/src/utils/homepage';
import type { HomeArticle } from '@/src/data/home';
import type { Article } from '@/src/data/articles';
import { useWebsiteView } from './WebsiteViewContext';
import { insertWebsiteArticles, sameDestination } from '@/src/utils/websiteUpload';

const homeSections = Object.keys(HOME_SECTIONS) as HomeSection[];
const latestSections: Record<string, string> = {
  '/icona-people': 'people-latest', '/stories': 'stories-latest', '/magazine': 'magazine-editorials', '/video': 'latest-videos',
};
const homeByCategory: Record<string, string> = {
  fashion: 'latest-fashion', beauty: 'beauty', culture: 'culture', lifestyle: 'lifestyle', people: 'icona-people', magazine: 'magazine-archive',
};

function legacyMatches(article: HomeArticle, page: string, section: string, position: string) {
  if (!article.managed) return false;
  if (article.destination) return false;
  if (section.startsWith('topic:')) return categoryPath(article.category) === page && article.tags.some(tag => topicImageSection(tag) === section)
    && (page === '/icona-people' ? position === 'square' : page === '/video' ? article.videoFormat === position : position === 'card');
  if (page === '/') {
    const home = homeSections.find(name => homeImageSection(name) === section);
    if (!home) return false;
    const expectedPosition = section === 'cover-stories' || section === 'feature-story' ? 'lead' : section === 'icona-people' ? 'square' : section === 'video' ? 'content' : 'card';
    if (expectedPosition !== position) return false;
    return article.category === 'home' && article.tags.includes(HOME_SECTIONS[home].title)
      || section === 'cover-stories' && !!article.flags?.[0]
      || section === 'top-stories' && !!article.flags?.[3]
      || section === 'video' && !!article.videoUrl && article.videoFormat !== 'story'
      || homeByCategory[article.category] === section;
  }
  if (page === '/video') return section === 'latest-videos' && position === 'content' && !!article.videoUrl && article.videoFormat !== 'story';
  if (section === 'hero') return position === 'lead' && categoryPath(article.category) === page && !!article.flags?.[1];
  const latest = latestSections[page] || (['/fashion', '/beauty', '/culture', '/lifestyle', '/weddings'].includes(page) ? `latest-${page.slice(1)}` : 'latest');
  return section === latest && (page === '/icona-people' ? position === 'square' : position === 'card')
    && (categoryPath(article.category) === page || page === '/stories' && !!article.flags?.[4]);
}

export function useEditorialQueue(section: string, position: string, samples: readonly HomeArticle[], pinName?: string, previous: Pick<ArticleDestination, 'section' | 'position'>[] = []) {
  const site = useSite();
  const page = useSitePathname();
  const design = useDesignPreviewPath();
  const website = useWebsiteView();
  if (!site || design) return [...samples];
  if (site.edition && !website) return slotStories(site.edition.pool,section,position,samples,page);
  const originals = samples.filter(article => !site.suppressed.includes(article.id));
  const revised = new Map(site.articles.filter(article => article.managed).map(article => [article.id, article]));
  const real = editorialPlacementOrder(site.articles, { page, section, position }, site.settings.dedicatedContentFirst === 'true',
    site.articles.filter(article => legacyMatches(article, page, section, position)
      || previous.some(old => legacyMatches(article, page, old.section, old.position))), previous);
  const pin = pinName && page === '/' ? homepageLead(site.articles, site.placements, pinName) : undefined;
  const candidates = [...(pin ? [pin] : []), ...real, ...originals.map(article => revised.get(article.id) || article)];
  const known = new Set<string>();
  const destination = { page, section, position };
  let ordered = insertWebsiteArticles(candidates.filter(article => !known.has(article.id) && !!known.add(article.id)), destination);
  const draft = website?.draft;
  if (draft && sameDestination(draft.destination, destination)) {
    ordered = ordered.filter(item => item.id !== draft.id);
    const at = ordered.findIndex(item => item.id === draft.websitePlacement?.beforeId);
    ordered.splice(at < 0 ? 0 : at, 0, draft);
  }
  const definition = website?.sections.find(item => item.id === section && item.kind === 'article');
  const role = definition?.positions.find(item => item.id === position && !item.video && !item.legacy);
  if (!website || !definition || !role) return ordered;
  return ordered.map(article => ({ ...article, websiteSlot: {
    destination, beforeId: article.id, revision: website.revision,
    label: `${definition.label} / ${role.label}`, size: role.size,
    topic: section.startsWith('topic:') ? article.tags[0] : undefined,
  } }));
}

export function EditorialOverflow({ groups, select }: {
  groups: { position: string; items: HomeArticle[]; shown: number }[];
  select: (article: Article) => void;
}) {
  const [visible, setVisible] = useState(0);
  const items = groups.flatMap(group => group.items.slice(group.shown).filter(article => article.managed || article.shares?.length)
    .map(article => ({ article, position: group.position })));
  if (!items.length) return null;
  return <div className="editorial-overflow">
    {visible > 0 && <div className="editorial-three">{items.slice(0, visible).map(({ article, position }) =>
      <ImagePositionScope key={`${position}-${article.id}`} section={undefined} exact>
        <ArticleCard editorial article={article} imagePosition={position} onClick={select} />
      </ImagePositionScope>)}</div>}
    {visible < items.length && <div className="category-load-more"><button type="button" onClick={() => setVisible(count => count + 6)}>Load more</button></div>}
  </div>;
}
