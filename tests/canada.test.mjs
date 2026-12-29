import test from 'node:test';
import assert from 'node:assert/strict';
import { currentListings, validateListing } from '../src/editorial/engine.ts';
import { countries } from '../src/utils/countryNavigation.ts';
import jobs from '../src/editorial/canada-jobs.json' with { type: 'json' };
import study from '../src/editorial/canada-study.json' with { type: 'json' };
import guides from '../src/editorial/canada-guides.json' with { type: 'json' };
import campuses from '../src/editorial/canada-campuses.json' with { type: 'json' };

test('Canadian opportunities have distinct sources and disappear at their cutoff', () => {
  const items = [...jobs, ...study];
  assert.equal(new Set(items.map((a) => a.id)).size, items.length);
  assert.equal(new Set(jobs.map((a) => a.source)).size, jobs.length);
  for (const item of items) {
    assert.equal(item.country, 'Canada');
    assert.equal(validateListing(item, countries), '');
    if (item.kind === 'job') assert.match(item.source, /^https:\/\/www\.jobbank\.gc\.ca\/jobsearch\/jobposting\/\d+$/);
    const cutoff = Date.parse(item.closes);
    assert.equal(currentListings([item], countries, cutoff - 1).length, 1);
    assert.equal(currentListings([item], countries, cutoff).length, 0);
  }
});

test('Canada articles include both sections and an official source', () => {
  for (const article of [...guides, ...campuses]) {
    assert.ok(['study', 'work'].includes(article.scope));
    assert.equal(new URL(article.url).protocol, 'https:');
    for (const key of ['title', 'lead', 'heading', 'body', 'action', 'next']) assert.ok(article[key].trim());
  }
  for (const entry of campuses) assert.match(entry.body, /O\d{8,}/);
});
