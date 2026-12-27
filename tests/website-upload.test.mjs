import test from 'node:test';
import assert from 'node:assert/strict';
import { insertWebsiteArticles, writingGuidance, websiteViewHref } from '../src/utils/websiteUpload.ts';

const destination = { page: '/', section: 'read-now', position: 'card' };
const story = (id, extra = {}) => ({ id, ...extra });
test('explicit website insertion shifts the previous custom article within its own role', () => {
  const a = story('a'), b = story('b');
  const newStory = story('new', { destination, placementBefore: 'b', placementAt: 20 });
  const input = [newStory, a, b];
  assert.deepEqual(insertWebsiteArticles(input, destination).map(s => s.id), ['a', 'new', 'b']);
  assert.deepEqual(input.map(s => s.id), ['new', 'a', 'b']);
  assert.deepEqual(insertWebsiteArticles(input, { ...destination, position: 'lead' }), input);
});
test('successive insertions and copy edits keep the same placement order', () => {
  const a = story('a'), first = story('first', { destination, placementBefore: 'a', placementAt: 1 });
  const second = story('second', { destination, placementBefore: 'first', placementAt: 2 });
  assert.deepEqual(insertWebsiteArticles([second, first, a], destination).map(s => s.id), ['second', 'first', 'a']);
});
test('missing anchors fall back to existing priority and unrelated articles stay unchanged', () => {
  const items = [story('new', { destination, placementBefore: 'removed' }), story('a')];
  assert.deepEqual(insertWebsiteArticles(items, destination), items);
  assert.deepEqual(insertWebsiteArticles([story('sample'), story('other')], destination).map(s => s.id), ['sample', 'other']);
});
test('website routes and guidance support home, wide and portrait roles', () => {
  assert.equal(websiteViewHref('/'), '/admin/website-view/home');
  assert.equal(websiteViewHref('/fashion'), '/admin/website-view/fashion');
  assert.deepEqual(writingGuidance([1300, 616]).headline, [5, 12]);
  assert.deepEqual(writingGuidance([285, 369]).headline, [5, 14]);
});
