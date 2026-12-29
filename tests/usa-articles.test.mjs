import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countries } from '../src/utils/countryNavigation.ts';
import { validateListing, currentListings } from '../src/editorial/engine.ts';
import { journey } from '../src/editorial/journey.ts';
const data = (name) =>
  JSON.parse(readFileSync(new URL('../src/editorial/' + name + '.json', import.meta.url), 'utf8'));
test('US sources, audience and expiry', () => {
  const items = ['usa-seasonal', 'usa-study', 'usa-careers'].flatMap(data);
  assert.equal(new Set(items.map((x) => x.id)).size, items.length);
  for (const item of items) {
    assert.equal(item.country, 'United States');
    assert.equal(validateListing(item, countries), '', item.id);
    const cutoff = Date.parse(item.closes);
    assert.equal(currentListings([item], countries, cutoff - 1).length, 1, item.id);
    assert.equal(currentListings([item], countries, cutoff).length, 0, item.id);
  }
  assert.equal(new Set(data('usa-campuses').map((x) => x.url)).size, 51);
});
test('US and Canadian reading guides have four working steps and substantial prose without the directory, captions or controls', () => {
  for (const name of [
    'usa-guides',
    'usa-campuses',
    'usa-study',
    'usa-careers',
    'usa-seasonal',
    'canada-guides',
    'canada-campuses',
    'canada-jobs',
    'canada-study',
  ]) {
    for (const entry of data(name)) {
      const steps = journey({
        title: entry.title,
        slug: entry.id || entry.title,
        excerpt: entry.lead || entry.summary,
        kicker: entry.topic,
        scope: entry.scope || entry.audience,
        listing: entry.kind ? entry : undefined,
        destinationName: name.startsWith('usa') ? 'United States' : 'Canada',
        detail: {
          firstBody: entry.body || entry.requirements,
          firstHeading: entry.heading || 'Requirements',
          secondBody: entry.next || entry.instructions,
          secondHeading: entry.action || 'How to apply',
        },
      });
      assert.equal(steps.length, 4);
      assert.equal(new Set(steps.map((x) => x.label)).size, 4);
      assert.ok(
        steps.every((s) => s.tip && s.heading && s.paragraphs.length),
        entry.title,
      );
      const text = steps.flatMap((x) => x.paragraphs).join(' ');
      assert.ok(!/undefined|NaN/.test(text), entry.title);
      assert.ok(text.match(/\p{L}+(?:[’'-]\p{L}+)*/gu).length > 300, entry.title);
    }
  }
});
