import test from 'node:test';
import assert from 'node:assert/strict';
import {
  visibleTo,
  currentListings,
  matchesQuery,
  validateListing,
  rankedOpenings,
} from '../src/editorial/engine.ts';
import { countries, rankCountries } from '../src/utils/countryNavigation.ts';
import { guides } from '../src/editorial/guides.ts';
import sources from '../src/editorial/destinations.json' with { type: 'json' };
const sample = {
  id: 'sample',
  canonicalId: 'session',
  country: 'Canada',
  audience: 'study',
  kind: 'intake',
  title: 'Test',
  location: 'Test',
  organization: 'Example',
  reviewer: 'Test',
  summary: 'Example',
  terms: {},
  instructions: 'Test',
  requirements: 'Test',
  status: 'approved',
  opens: '2025-01-01T00:00:00Z',
  closes: '2025-02-01T00:00:00Z',
  reviewed: '2024-12-28T00:00:00Z',
  source: 'https://example.org/',
  application: 'https://example.org/apply',
};
test('opportunity approval, time boundaries, withdrawals and reposts', () => {
  const visible = (items, time = sample.opens) => currentListings(items, countries, Date.parse(time));
  assert.equal(visible([sample], sample.reviewed).length, 0);
  assert.equal(visible([sample], sample.closes).length, 0);
  assert.equal(visible([sample, { ...sample, id: 'copy' }]).length, 1);
  for (const status of ['closed', 'withdrawn'])
    assert.equal(visible([sample, { ...sample, status, reviewed: sample.opens }]).length, 0);
  for (const override of [
    { status: 'draft' },
    { source: 'javascript:bad' },
    { application: '' },
    { reviewer: '' },
    { closes: '2027-12-31' },
    { audience: 'work' },
  ])
    assert.equal(visible([{ ...sample, ...override }]).length, 0);
  assert.equal(validateListing(sample, countries), '');
});
test('scholarships stay visible without inflating country rankings', () => {
  const records = rankedOpenings([sample, { ...sample, kind: 'scholarship', canonicalId: 'grant' }]);
  assert.equal(records.length, 1);
  assert.equal(rankCountries('study', records, {}, Date.parse(sample.opens))[0].label, 'Canada');
});
test('all destinations have both research portals and a destination authority', () => {
  for (const { label } of countries)
    for (const url of [sources[label].authority, sources[label].study.url, sources[label].work.url])
      assert.equal(new URL(url).protocol, 'https:');
});
test('mixed articles only appear in All and both audiences share general resources', () => {
  for (const m of ['study', 'work']) {
    assert.deepEqual(
      ['study', 'work', 'mixed', 'both'].filter((s) => visibleTo(s, m)),
      [m, 'both'],
    );
    assert.ok(guides.filter(([s]) => visibleTo(s, m)).length >= 12);
  }
  assert.ok(visibleTo('mixed', 'all'));
  assert.ok(matchesQuery('cafe canada', ['Canada', 'CAFÉ']));
  assert.ok(!matchesQuery('canada visa', ['Canada']));
});
