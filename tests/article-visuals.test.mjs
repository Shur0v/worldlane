import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../public/images/editorial/', import.meta.url);
const assignments = JSON.parse(readFileSync(new URL('../src/editorial/article-visuals.json', import.meta.url)));

test('every assigned story has a cover, two gallery images and a portrait with unique artwork', () => {
  const owners = new Map();
  const credits = readFileSync(new URL('credits.html', root), 'utf8');
  for (const [slug, images] of Object.entries(assignments)) {
    assert.equal(images.length, 4, slug);
    assert.ok(credits.includes('id="' + slug + '"'), slug);
    for (const [file, alt] of images) {
      assert.match(file, /^(commons|features|plates)\/[a-z0-9-]+\.(webp|svg)$/);
      assert.ok(alt.trim(), file);
      const bytes = readFileSync(new URL(file, root));
      // A title change alone does not make a new illustration.
      const art = file.endsWith('.svg') ? bytes.toString().replace(/<title>.*?<\/title>/s, '') : bytes;
      const fingerprint = createHash('sha256').update(art).digest('hex');
      assert.ok(!owners.has(fingerprint), file + ' already belongs to ' + owners.get(fingerprint));
      owners.set(fingerprint, slug);
    }
  }
});
