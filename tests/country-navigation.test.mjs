import test from 'node:test';
import assert from 'node:assert/strict';
import { countries, rankCountries } from '../src/utils/countryNavigation.ts';
import { demoOpenings } from '../src/utils/countryNavigation.fixture.ts';
import { CATEGORY_PAGE_ITEMS } from '../src/data/menu.ts';

test('each audience retains all original category layouts and the extra country preview', () => {
  const paths = [...CATEGORY_PAGE_ITEMS.map(item => item.href), '/new-zealand'].sort();
  assert.equal(new Set(countries.map(item => item.label)).size, 10);
  for (const mode of ['all', 'study', 'work']) {
    assert.deepEqual(rankCountries(mode, demoOpenings).map(item => item.href).sort(), paths);
  }
});

const top = (mode, records = demoOpenings, traffic) =>
  rankCountries(mode, records, traffic, 100).slice(0, 3).map(c => c.label);

test('distinct session and posting totals rank all three views', () => {
  assert.deepEqual(top('all'), ['Germany', 'Canada', 'Japan']);
  assert.deepEqual(top('study'), ['Canada', 'Germany', 'Japan']);
  assert.deepEqual(top('work'), ['Germany', 'Japan', 'Canada']);
  const reduced = demoOpenings.map(item =>
    item.country === 'Germany' && item.sector === 'work' && Number(item.id) < 8
      ? { ...item, open: false } : item);
  assert.deepEqual(top('all', reduced), top('all'));
  assert.deepEqual(top('study', reduced), top('study'));
  assert.deepEqual(top('work', reduced), ['Japan', 'Germany', 'Canada']);
});

test('deduplicate sessions and syndicated jobs, filter unverified and inactive records', () => {
  const records = demoOpenings.flatMap(item => item.country === 'Japan' ? [
    item, { ...item }, { ...item, id: 'old' + item.id, closesAt: 100 },
    { ...item, id: 'new' + item.id, opensAt: 101 },
    { ...item, id: 'unverified' + item.id, verified: false },
  ] : [item]);
  for (const mode of ['study', 'work', 'all']) assert.deepEqual(top(mode, records), top(mode));
});

test('only use traffic to resolve ties when openings are available', () => {
  const records = demoOpenings.filter(item => item.id === '0');
  const traffic = { study: { Germany: 22, Japan: 40 } };
  assert.deepEqual(top('study', records), ['Canada', 'Germany', 'Japan']);
  assert.deepEqual(top('study', records, traffic), ['Japan', 'Germany', 'Canada']);
  assert.deepEqual(top('work', records, traffic), ['Canada', 'Germany', 'Japan']);
  assert.deepEqual(rankCountries('study', [], traffic), countries);
  assert.equal(rankCountries('all', records).length, countries.length);
});
