'use client';
import { countries } from '@/src/utils/countryNavigation';
import { selectStories, slotStories } from '@/src/editorial/catalog';
import { useAudience } from '@/src/hooks/useAudience';
import { createContext, useContext } from 'react';
import { usePathname } from 'next/navigation';
import type { SiteData } from '@/src/data/siteTypes';
import type { HomeArticle } from '@/src/data/home';
import type { Article } from '@/src/data/articles';
const SiteContext = createContext<SiteData | null>(null);
const DesignPathContext = createContext<string | null>(null);
const PagePathContext = createContext<string | null>(null);
function Publication({
  initial,
  children,
  path,
}: {
  initial: SiteData;
  children: React.ReactNode;
  path: string;
}) {
  const audience = useAudience(false);
  const country = countries.find((c) => c.href === path);
  const all = selectStories(audience.mode, undefined, audience.active);
  const pool = country ? selectStories(audience.mode, country, audience.active, audience.now) : all;
  const site: SiteData = { ...initial, articles: all, edition: { audience, country, pool } };
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}
export function SiteProvider({
  initial,
  children,
  designPath = null,
  pagePath = null,
}: {
  initial: SiteData;
  children: React.ReactNode;
  designPath?: string | null;
  pagePath?: string | null;
}) {
  const path = usePathname().replace(/\/$/, '') || '/';
  if (!designPath && !pagePath && !path.startsWith('/admin')) {
    return (
      <Publication path={path} initial={initial}>
        {children}
      </Publication>
    );
  }
  return (
    <SiteContext.Provider value={initial}>
      <PagePathContext.Provider value={pagePath}>
        <DesignPathContext.Provider value={designPath}>{children}</DesignPathContext.Provider>
      </PagePathContext.Provider>
    </SiteContext.Provider>
  );
}
export const useSite = () => useContext(SiteContext);
export const useDesignPreviewPath = () => useContext(DesignPathContext);
export function useSitePathname() {
  const pathname = usePathname().replace(/\/$/, '') || '/';
  const design = useDesignPreviewPath();
  return useContext(PagePathContext) ?? design ?? pathname;
}
export function useManagedArticle<T extends Article>(article: T | undefined): T | null {
  const site = useSite();
  if (!article) return null;
  if (site?.edition && !('scope' in article) && !(article as HomeArticle).managed) {
    return slotStories(site.edition.pool, article.id, 'fallback', [article])[0] as unknown as T;
  }
  if (site?.suppressed.includes(article.id)) return null;
  const resolved = site?.managedIds.includes(article.id)
    ? site.articles.find((item) => item.id === article.id) || article
    : article;
  return (
    (article as HomeArticle).websiteSlot
      ? { ...resolved, websiteSlot: (article as HomeArticle).websiteSlot }
      : resolved
  ) as T;
}
export function usePublishedStories<T extends Article>(articles: T[], includeFeatured = false): T[] {
  const site = useSite();
  const pathname = useSitePathname();
  const visible = articles
    .filter((article) => !site?.suppressed.includes(article.id))
    .map(
      (article) =>
        (site?.managedIds.includes(article.id)
          ? site.articles.find((item) => item.id === article.id) || article
          : article) as T,
    );
  if (!includeFeatured || !site) return visible;
  const known = new Set(visible.map((article) => article.id));
  const category = pathname === '/icona-people' ? 'people' : pathname.slice(1);
  const promoted = site.articles.filter(
    (article) =>
      !known.has(article.id) &&
      (pathname === '/'
        ? article.flags?.[0]
        : pathname === '/stories'
          ? article.flags?.[4]
          : article.category === category && article.flags?.[1]),
  );
  return [...(promoted as T[]), ...visible];
}
export function useManagedPage(path?: string) {
  const site = useSite(),
    pathname = useSitePathname();
  const page = site?.pages.find((page) => page.path === (path || pathname));
  if (!page && site?.edition?.country && (!path || path === pathname)) {
    return {
      path: pathname,
      visible: true,
      content: { heading: site.edition.country.label } as Record<string, string>,
    };
  }
  return page;
}
export function usePlacement(article: HomeArticle | undefined, placement?: string) {
  const pathname = useSitePathname();
  const site = useSite();
  const selected = pathname === '/' ? site?.placements.find((item) => item.title === placement) : undefined;
  const resolved = useManagedArticle(article);
  if (!selected) return resolved;
  return selected.enabled
    ? site?.articles.find(
        (item) => item.id === selected.articleId || `catalog-${item.id}` === selected.articleId,
      ) || resolved
    : null;
}
