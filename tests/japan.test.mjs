import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countries } from '../src/utils/countryNavigation.ts';
import { validateListing, currentListings } from '../src/editorial/engine.ts';
import { journey } from '../src/editorial/journey.ts';

const data = (name) =>
  JSON.parse(readFileSync(new URL('../src/editorial/japan-' + name + '.json', import.meta.url), 'utf8'));
const listings = [...data('study'), ...data('jobs')];
test('Japan opportunities use valid, separate application windows', () => {
  assert.equal(new Set(listings.map((item) => item.id)).size, listings.length);
  for (const item of listings) {
    assert.equal(item.country, 'Japan');
    assert.equal(validateListing(item, countries), '', item.id);
    const from = Math.max(Date.parse(item.opens), Date.parse(item.reviewed));
    assert.equal(currentListings([item], countries, from - 1).length, 0);
    assert.equal(currentListings([item], countries, from).length, 1, item.id);
    assert.equal(currentListings([item], countries, Date.parse(item.closes)).length, 0);
  }
});
test('Japan university directory covers all prefectures with unique NIC records', () => {
  const rows = data('universities');
  assert.equal(new Set(rows.map((row) => row[1])).size, 47);
  assert.equal(new Set(rows.map((row) => row[2])).size, rows.length);
  for (const [, , id, levels] of rows) {
    assert.match(id, /^daigaku\d+$/);
    assert.match(levels, /^[BMDP]+$/);
  }
});
test('Japan guides and listings have four detailed steps', () => {
  for (const entry of [...listings, ...data('guides')]) {
    const steps = journey({
      destinationName: 'Japan',
      scope: entry.scope || entry.audience,
      title: entry.title,
      kicker: entry.topic,
      excerpt: entry.lead || entry.summary,
      listing: entry.id ? entry : undefined,
      detail: {
        firstHeading: entry.heading,
        secondHeading: entry.action,
        firstBody: entry.body || entry.requirements,
        secondBody: entry.next || entry.instructions,
      },
    });
    assert.equal(steps.length, 4);
    assert.ok(steps.every((step) => step.heading && step.tip && step.label));
    const count = steps
      .flatMap((step) => step.paragraphs)
      .join(' ')
      .match(/\p{L}+(?:[’'-]\p{L}+)*/gu).length;
    assert.ok(count > 300, entry.title + ' ' + count);
  }
});
