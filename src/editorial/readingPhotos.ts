import type { Story } from './catalog';
import visuals from './article-visuals.json';

const catalog: Record<string, string[][]> = visuals;

// Covers belong to their stories, including when a story moves between card slots.
export function featurePhotos(slug: string) {
  return catalog[slug]?.map(([file, alt]) => ({ src: '/images/editorial/' + file, alt }));
}

export function readingPhotos(article: Story) {
  const pictures = featurePhotos(article.slug);
  if (!pictures?.length) return article;
  const [cover, ...galleryImages] = pictures;
  return { ...article, heroImage: cover.src, coverAlt: cover.alt, galleryImages };
}
