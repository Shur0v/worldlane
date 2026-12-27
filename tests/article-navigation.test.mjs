import test from 'node:test';
import assert from 'node:assert/strict';

async function navigation(storage) {
  globalThis.window = { localStorage: storage };
  return import(`../src/utils/articleNavigation.ts?test=${Math.random()}`);
}

test('article opens cycle 1, 2, 3, 1 and persist across a reload', async () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const firstVisit = await navigation(storage);
  assert.deepEqual([firstVisit.nextArticleLayout(), firstVisit.nextArticleLayout()], [1, 2]);
  const nextVisit = await navigation(storage);
  assert.deepEqual([nextVisit.nextArticleLayout(), nextVisit.nextArticleLayout()], [3, 1]);
});

test('reading a detail URL does not advance the next click', async () => {
  const data = new Map();
  const api = await navigation({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) });
  assert.equal(api.nextArticleLayout(), 1);
  assert.equal(api.parseArticleLayout('3'), 3);
  assert.equal(api.articleHref('a story', 3), '/articles/a%20story?layout=3');
  assert.equal(api.nextArticleLayout(), 2);
});

test('invalid persisted values restart at layout one', async () => {
  const api = await navigation({ getItem: () => 'invalid', setItem: () => {} });
  assert.equal(api.nextArticleLayout(), 1);
  assert.equal(api.parseArticleLayout(['2', '3']), 1);
});

test('blocked browser storage retains a working in-memory cycle', async () => {
  const blocked = () => { throw new Error('Storage blocked'); };
  const api = await navigation({ getItem: blocked, setItem: blocked });
  assert.deepEqual(Array.from({length: 5}, () => api.nextArticleLayout()), [1, 2, 3, 1, 2]);
});
