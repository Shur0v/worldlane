import test from 'node:test';
import assert from 'node:assert/strict';
import { activatedContentPaths, editorialPlacementOrder } from '../src/utils/contentPolicy.ts';

const position = { page: '/culture', section: 'culture-travel', position: 'card' };
const story = (id, extra) => ({ id, category: 'culture', managed: true, ...extra });
const direct = story('direct', { destination: position, placementAt: 10, publishedAt: '2025-01-01' });
const shared = story('shared', { shares: [{ destination: position, placedAt: 20, order: 2 }] });
const other = story('other', { shares: [{ destination: { ...position, position: 'lead' }, placedAt: 30, order: 3 }] });

test('default priority mixes new placements and direct-first groups them', () => {
  const articles = [direct, other, shared];
  assert.deepEqual(editorialPlacementOrder(articles, position, false).map(item => item.id), ['shared', 'direct']);
  assert.deepEqual(editorialPlacementOrder(articles, position, true).map(item => item.id), ['direct', 'shared']);
});
test('direct placement is stable through backdating and duplicates prefer its direct position', () => {
  const edited = { ...direct, publishedAt: '2024-01-01', shares: shared.shares };
  assert.deepEqual(editorialPlacementOrder([edited, shared], position, false).map(item => item.id), ['shared', 'direct']);
  assert.equal(editorialPlacementOrder([edited], position, false, [edited]).length, 1);
});
test('legacy articles fill the direct queue without taking the place of a newer share', () => {
  const legacy = story('legacy', { publishedAt: '1970-01-01T00:00:00.005Z' });
  assert.deepEqual(editorialPlacementOrder([direct, shared], position, true, [legacy]).map(item => item.id), ['direct', 'legacy', 'shared']);
});
test('an older placement joins the original position without losing its priority', () => {
  const previous = { section: 'hero', position: 'lead' };
  const older = story('older', { destination: { ...position, ...previous }, placementAt: 15 });
  const unrelated = story('unrelated', { destination: { ...previous, page: '/fashion' }, placementAt: 25 });
  const result = editorialPlacementOrder([direct, shared, older, unrelated], position, false, [], [previous]);
  assert.deepEqual(result.map(item => item.id), ['shared', 'older', 'direct']);
});
test('historical activation metadata still recognizes category aliases and promotions', () => {
  const articles = [story('person', { category: 'people' }), story('film', { videoUrl: '/movie.mp4', flags: [false, false, false, false, true] })];
  assert.deepEqual(activatedContentPaths(articles), ['/', '/icona-people', '/culture', '/stories', '/video']);
});
