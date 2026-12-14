import test from "node:test";
import assert from "node:assert/strict";
import { canReleaseLetter, prepareLetterRelease } from "../src/lib/letterRelease.js";
import { mockFeed, setMockIdentity } from "../src/lib/mockFeed.js";

const letter = Object.freeze({
  id: "private-test",
  user_id: "private-user",
  recipient: "A private recipient",
  content: "A fictional private letter.",
  mood: "finding peace",
  unlock_at: null,
  replies: ["A private reflection"],
});

test("release drafts are independent copies without private metadata", () => {
  const draft = prepareLetterRelease(letter);
  assert.deepEqual(Object.keys(draft).sort(), ["content", "mood"]);
  draft.content = "An edited public copy.";
  draft.mood = "letting go";
  assert.equal(letter.content, "A fictional private letter.");
  assert.equal(letter.mood, "finding peace");
});

test("sealed, empty, and malformed letters cannot be released", () => {
  for (const entry of [null, { ...letter, content: "  " }, { ...letter, unlock_at: "2999-01-01" }, { ...letter, unlock_at: "invalid" }]) {
    assert.equal(canReleaseLetter(entry), false);
    assert.throws(() => prepareLetterRelease(entry));
  }
  assert.equal(canReleaseLetter({ ...letter, unlock_at: "2000-01-01" }), true);
});

test("an explicitly posted copy uses the generated alias and preserves its private source", async () => {
  setMockIdentity("test-account", "quiet test");
  const before = await mockFeed.load();
  const draft = prepareLetterRelease(letter);
  assert.equal((await mockFeed.load()).posts.length, before.posts.length);
  draft.content = "A fictional edited release.";
  const post = await mockFeed.create(draft);
  assert.equal(post.content, draft.content);
  assert.equal(post.void_name, before.alias);
  assert.equal(post.is_own, true);
  for (const field of ["recipient", "user_id", "parent_id", "unlock_at", "replies"]) assert.equal(field in post, false);
  assert.equal(letter.content, "A fictional private letter.");
});
