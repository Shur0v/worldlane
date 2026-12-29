// Run after next build. Check the actual exported articles, including new slugs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const expected = JSON.parse(readFileSync('src/editorial/article-visuals.json', 'utf8'));
const routes = new Set();
const images = new Set();
const contents = new Map();
for (const slug of readdirSync('out/articles')) {
  const path = join('out/articles', slug, 'index.html');
  if (!existsSync(path)) continue;
  const html = readFileSync(path, 'utf8');
  // Magazine layout previews do not have a Worldlane journey.
  if (!html.includes('class="journey"')) continue;
  routes.add(slug);
  assert.ok(expected[slug], 'Missing illustration set for ' + slug);
  // Related-story cards in the sidebar carry the cover of the linked story.
  const body = html.slice(html.indexOf('class="article-detail article-detail--'), html.indexOf('Back to your steps'));
  assert.ok(body.includes('class="wl-report '), 'Missing analysis on ' + slug);
  assert.equal((body.match(/class="journey-toggle"/g) || []).length, 4, slug);
  assert.ok((body.match(/class="journey-task"/g) || []).length >= 12, 'Missing tasks on ' + slug);
  // Exclude the stepper, ads, newsletter and institution lists from the word count.
  const prose = Array.from(body.matchAll(/<section[^>]+class="(?:article-text-block|wl-report [^"]+)"[^>]*>([\s\S]*?)<\/section>/g))
    .filter(([section]) => !section.includes('id="campus-list"'))
    .flatMap(([, section]) => Array.from(section.matchAll(/<p>([\s\S]*?)<\/p>/g), ([, text]) => text));
  const words = prose.join(' ').replace(/<[^>]*>|&[#\w]+;/g, ' ').match(/\p{L}+(?:[’'-]\p{L}+)*/gu) || [];
  assert.ok(words.length > 300, slug + ' has only ' + words.length + ' words');
  const slots = [...body.matchAll(/<img [^>]*src="\/images\/editorial\/([^"]+)"[^>]*>/g)];
  assert.equal(slots.length, 4, slug);
  assert.deepEqual(slots.map(match => match[1]), expected[slug].map(([file]) => file), slug);
  assert.ok(body.includes('/images/editorial/credits.html#' + slug), slug);
  for (const [tag, file] of slots) {
    assert.match(tag, /alt="[^"]+"/);
    assert.ok(existsSync(join('out/images/editorial', file)), file);
    assert.ok(!images.has(file), 'Duplicate image on ' + slug + ' — ' + file);
    const digest = createHash('sha256').update(readFileSync(join('out/images/editorial', file))).digest('hex');
    assert.ok(!contents.has(digest), 'Same image content on ' + slug + ' and ' + contents.get(digest));
    contents.set(digest, slug);
    images.add(file);
  }
}
assert.deepEqual(routes, new Set(Object.keys(expected)));
console.log(routes.size, 'articles checked with', images.size, 'distinct images');
