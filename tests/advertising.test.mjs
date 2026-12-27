import test from 'node:test';
import assert from 'node:assert/strict';
import { advertisementsEnabled, selectAdReplacement } from '../src/utils/advertising.ts';

const story = (id, category, publishedAt = '2026-10-01', slug = id) => ({ id, slug, category, publishedAt });

test('old workspaces default to advertisements on', () => {
  assert.equal(advertisementsEnabled(), true);
  assert.equal(advertisementsEnabled({}), true);
  assert.equal(advertisementsEnabled({ adsEnabled: 'true' }), true);
  assert.equal(advertisementsEnabled({ adsEnabled: 'false' }), false);
});

test('replacement prioritizes category, date and stable ID without changing the catalog', () => {
  const articles = [
    story('newer-other', 'beauty', '2026-11-01'),
    story('older', 'fashion', '2026-10-01'),
    story('b', 'fashion', '2026-10-20'),
    story('a', 'fashion', '2026-10-20'),
  ];
  assert.equal(selectAdReplacement(articles, [], 'fashion')?.id, 'a');
  assert.equal(selectAdReplacement(articles, [], 'culture')?.id, 'newer-other');
  assert.deepEqual(articles.map(article => article.id), ['newer-other', 'older', 'b', 'a']);
});

test('displayed and current articles are excluded by ID and slug, including insufficient content', () => {
  const displayed = [story('shown', 'culture'), story('old-id', 'culture', '2026-10-01', 'same-slug')];
  const current = story('current', 'culture');
  const published = [story('shown', 'culture'), story('new-id', 'culture', '2026-10-01', 'same-slug'), current];
  assert.equal(selectAdReplacement(published, displayed, 'culture', current), undefined);
  assert.equal(selectAdReplacement([...published, story('extra', 'beauty')], displayed, 'culture', current)?.id, 'extra');
});
