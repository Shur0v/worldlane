import { articleDestinationKey, destinationSections, imagePage, type ArticleDestination, type ImageSize, type VideoFormat } from './imagePositions';
import type { AdminWorkspace } from './adminWorkspace';

export type ArticleShare = {
  articleId: string;
  destination: ArticleDestination;
  placedAt: number;
  order: number;
  artwork: string;
  size: ImageSize;
};
export type ShareTarget = { destination: ArticleDestination; pageLabel: string; sectionLabel: string; positionLabel: string; ratio: ImageSize; size: ImageSize; video?: VideoFormat };
export type ShareOptions = {
  revision: number;
  articles: { id: string; title: string; size?: ImageSize; reason?: string }[];
  targets: ShareTarget[];
  existing: { articleId: string; destination: ArticleDestination; label: string; reason?: string }[];
};
export const sharePairKey = (articleId: string, destination: ArticleDestination) => JSON.stringify([articleId, articleDestinationKey(destination)]);
export function matchingArtwork([width, height]: ImageSize, [targetWidth, targetHeight]: ImageSize) {
  return Math.abs(width / height / (targetWidth / targetHeight) - 1) <= .005;
}

export function validVideoSource(src: string) {
  if (src.startsWith('blob:') || /^\/videos\/[\w.-]+\.(?:mp4|webm)$/i.test(src)) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && !url.username && !url.password && /\.(mp4|webm)$/i.test(url.pathname);
  } catch { return false; }
}

export function acceptsSharedMedia(target: ShareTarget, article: { videoUrl?: string; videoFormat?: VideoFormat }) {
  return !target.video || !!article.videoUrl && validVideoSource(article.videoUrl) && (!article.videoFormat || target.video === article.videoFormat);
}

export function shareTargets(workspace: AdminWorkspace, includeLegacy = false): ShareTarget[] {
  return workspace.records.filter(row => row.kind === 'category').flatMap(category => {
    const page = imagePage(category.fields.slug);
    return destinationSections(category, workspace.pages, workspace.placements).filter(section => section.kind === 'article').flatMap(section =>
      section.positions.filter(position => includeLegacy || !position.legacy).map(position => ({
          destination: { page, section: section.id, position: position.id },
          pageLabel: category.title,
          sectionLabel: section.label,
          positionLabel: position.label,
          ratio: position.size,
          size: position.size,
          video: position.video,
      })));
  });
}
