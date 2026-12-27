export type ArticleLayout = 1 | 2 | 3;

const STORAGE_KEY = 'icona-article-layout-next';
let memoryNext: ArticleLayout = 1;

export function parseArticleLayout(value: unknown): ArticleLayout {
  return value === '2' || value === 2 ? 2 : value === '3' || value === 3 ? 3 : 1;
}

/** Consume a layout only for an explicit article open, never during rendering. */
export function nextArticleLayout(): ArticleLayout {
  let current = memoryNext;
  try {
    current = parseArticleLayout(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Keep the sequence working when browser storage is unavailable.
  }
  memoryNext = current === 3 ? 1 : ((current + 1) as ArticleLayout);
  try {
    window.localStorage.setItem(STORAGE_KEY, String(memoryNext));
  } catch {
    // The in-memory sequence remains available for this visit.
  }
  return current;
}

export function articleHref(slug: string, layout?: ArticleLayout): string {
  const path = `/articles/${encodeURIComponent(slug)}`;
  return layout ? `${path}?layout=${layout}` : path;
}
