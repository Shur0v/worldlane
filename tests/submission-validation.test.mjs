import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSubmission,
  validateImages,
  wordCount,
  MAX_IMAGE_BYTES,
} from "../src/utils/submissionValidation.ts";
const advertising = {
  name: "Test Reader",
  email: "reader@example.com",
  message: "story ".repeat(500),
  terms: "on",
};
const story = {
  ...advertising,
  city: "Dhaka",
  title: "A new perspective",
  category: "Culture",
  original: "on",
  editing: "on",
  publication: "on",
};
test("word limits accept 500 and 2000, reject shorter or longer stories", () => {
  assert.equal(wordCount("  hello\n world  "), 2);
  for (const count of [500, 2000])
    assert.equal(
      validateSubmission({ ...story, message: "word ".repeat(count) }, "story"),
      null,
    );
  for (const count of [499, 2001])
    assert.match(
      validateSubmission({ ...story, message: "word ".repeat(count) }, "story"),
      /500/,
    );
});
test("form validation requires consent and valid story category", () => {
  assert.equal(validateSubmission(advertising, "advertising"), null);
  for (const name of ["terms", "original", "editing", "publication"])
    assert.ok(validateSubmission({ ...story, [name]: "" }, "story"));
  assert.match(
    validateSubmission({ ...story, category: "Unlisted" }, "story"),
    /category/,
  );
  assert.match(
    validateSubmission({ ...story, email: "invalid" }, "story"),
    /email/,
  );
});
test("uploads enforce format, five-image limit, and 10 MB per image", () => {
  const file = { type: "image/png", size: MAX_IMAGE_BYTES };
  assert.equal(validateImages(Array(5).fill(file)), null);
  assert.match(validateImages(Array(6).fill(file)), /5/);
  assert.match(
    validateImages([{ ...file, size: MAX_IMAGE_BYTES + 1 }]),
    /10 MB/,
  );
  assert.match(validateImages([{ ...file, type: "image/svg+xml" }]), /JPG/);
  assert.match(validateImages([{ ...file, size: 0 }]), /non-empty/);
});
