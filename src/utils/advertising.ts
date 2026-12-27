export function advertisementsEnabled(settings?: Record<string, string>) {
  return settings?.adsEnabled !== 'false';
}

type Story = { id: string; slug: string; category: string; publishedAt: string };

export function selectAdReplacement<T extends Story>(
  published: readonly T[],
  displayed: readonly Story[],
  category: string,
  current?: Story,
): T | undefined {
  const ids = new Set(displayed.map(article => article.id));
  const slugs = new Set(displayed.map(article => article.slug));
  if (current) {
    ids.add(current.id);
    slugs.add(current.slug);
  }
  return published
    .filter(article => !ids.has(article.id) && !slugs.has(article.slug))
    .sort((a, b) =>
      Number(b.category === category) - Number(a.category === category) ||
      (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    )[0];
}
