import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  const base = process.env.PUBLIC_SITE_URL || 'http://localhost:3000';
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/subscription/preferences/'] }, sitemap: new URL('/sitemap.xml', base).href };
}
