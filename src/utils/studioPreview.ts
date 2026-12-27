import { recordFromEditor, seedAdminWorkspace, type AdminWorkspace } from '@/src/data/adminWorkspace';
import { acceptsSharedMedia, matchingArtwork, sharePairKey, shareTargets, type ShareOptions } from '@/src/data/articleSharing';
import type { ArticleDestination, ImageSize } from '@/src/data/imagePositions';
import type { AdminArticle } from './adminArticles';
import { readImageSize } from './localMedia';

let workspace: AdminWorkspace | undefined;
const editors = new Map<string, AdminArticle>();

function currentWorkspace() {
  return workspace ??= seedAdminWorkspace();
}

export async function loadWorkspace() {
  return structuredClone(currentWorkspace());
}

export async function persistWorkspace(value: AdminWorkspace) {
  workspace = structuredClone(value);
  return structuredClone(workspace);
}

export async function listAdminArticles(id?: string) {
  return structuredClone([...editors.values()].filter(article => !id || article.id === id));
}

export async function saveAdminArticle(input: AdminArticle) {
  const updatedAt = new Date().toISOString();
  if (input.status === 'Scheduled' && !(Date.parse(input.publishDate) > Date.now())) {
    throw Error('Choose a future publication date and time.');
  }

  const article = structuredClone({ ...input, updatedAt });
  const state = currentWorkspace();
  const previous = state.records.find(row => row.id === article.id);
  const record = recordFromEditor(article);
  record.date ||= updatedAt.slice(0, 10);
  record.fields = {
    ...record.fields, visibility: article.visibility, publishDate: article.publishDate,
    slug: previous?.fields.slug || record.fields.slug,
    thumbnail: article.thumbnail?.src || '', videoUrl: article.video?.src || '',
    videoFormat: article.video?.format || '',
  };
  editors.set(article.id, article);
  workspace = {
    ...state,
    records: previous ? state.records.map(row => row.id === record.id ? record : row) : [...state.records, record],
    activity: [{
      id: crypto.randomUUID(), title: `${article.status} · ${record.title}`, area: 'Create Article', date: updatedAt,
    }, ...state.activity].slice(0, 500),
  };
  return structuredClone(article);
}

type SharePlacement = { articleId: string; destination: ArticleDestination };

export async function getShareOptions(ids: string[]): Promise<ShareOptions> {
  const state = currentWorkspace();
  const targets = shareTargets(state);
  const articles = await Promise.all(ids.flatMap(id => {
    const record = state.records.find(row => row.id === id && row.kind === 'article');
    if (!record) return [];
    const artwork = record.fields.thumbnail || record.image;
    return [(async () => {
      const size = artwork ? await readImageSize(artwork).catch(() => undefined) : undefined;
      const reason = record.status !== 'Published' || record.fields.visibility === 'Private'
        ? 'Choose a public article marked Published in the studio.'
        : !size ? 'Thumbnail dimensions are unavailable.' : undefined;
      return { id, title: record.title, size, reason };
    })()];
  }));

  const compatible = targets.filter(target => articles.length > 0 && articles.every(article => {
    const record = state.records.find(row => row.id === article.id)!;
    const video = editors.get(article.id)?.video;
    const primary = editors.get(article.id)?.destination;
    return !article.reason && article.size && matchingArtwork(article.size, target.ratio)
      && acceptsSharedMedia(target, { videoUrl: video?.src || record.fields.videoUrl, videoFormat: video?.format })
      && (primary?.page !== target.destination.page || primary.section !== target.destination.section);
  }));

  return {
    revision: state.revision || 0, articles, targets: compatible,
    existing: (state.articleShares || []).filter(share => ids.includes(share.articleId)).map(share => {
      const target = targets.find(item => sharePairKey(share.articleId, item.destination) === sharePairKey(share.articleId, share.destination));
      return { ...share, label: target ? `${target.pageLabel} · ${target.sectionLabel} · ${target.positionLabel}` : share.destination.page };
    }),
  };
}

export function saveSharePlacements(add: SharePlacement[], remove: SharePlacement[], options: ShareOptions) {
  const state = currentWorkspace();
  const removed = new Set(remove.map(item => sharePairKey(item.articleId, item.destination)));
  const previous = state.articleShares || [];
  const remaining = previous.filter(item => !removed.has(sharePairKey(item.articleId, item.destination)));
  const known = new Set(remaining.map(item => sharePairKey(item.articleId, item.destination)));
  const added = add.flatMap((item, order) => {
    const key = sharePairKey(item.articleId, item.destination);
    const record = state.records.find(row => row.id === item.articleId);
    const size: ImageSize | undefined = options.articles.find(article => article.id === item.articleId)?.size;
    const artwork = record?.fields.thumbnail || record?.image;
    if (known.has(key) || !size || !artwork) return [];
    known.add(key);
    return [{ ...item, order, placedAt: Date.now(), size, artwork }];
  });

  workspace = { ...state, articleShares: [...remaining, ...added] };
  return { added: added.length, removed: previous.length - remaining.length };
}
