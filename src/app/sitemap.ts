import type { MetadataRoute } from 'next';
import { previewWorkspace } from '@/src/data/previewSite';
import { stories } from '@/src/editorial/catalog';
import { countries } from '@/src/utils/countryNavigation';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.PUBLIC_SITE_URL || 'http://localhost:3000';
  const paths = new Set([
    '/',
    '/opportunities',
    ...countries.map((c) => c.href),
    ...previewWorkspace.pages
      .map((page) => page.path)
      .filter(
        (path) => !path.startsWith('/admin') && path !== '/home' && path !== '/subscription/preferences',
      ),
    ...stories.map((article) => '/articles/' + article.slug),
  ]);
  return Array.from(paths, (path) => ({
    url: new URL(path === '/' ? '/' : path.replace(/\/$/, '') + '/', base).href,
  }));
}
