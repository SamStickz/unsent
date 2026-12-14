import test from "node:test";
import assert from "node:assert/strict";
import { createWritingExport, filterLetters } from "../src/lib/keptWriting.js";

const letters = [
  { id: "a", content: "Finding a little peace", recipient: "A friend", mood: "finding peace", created_at: "2026-02-01" },
  { id: "b", content: "A hidden capsule secret", recipient: "Future me", mood: "letting go", created_at: "2026-03-01", unlock_at: "2999-01-01" },
  { id: "c", content: "An older memory", recipient: "Someone", mood: "letting go", created_at: "2026-01-01" },
];

test("search, feeling, capsule filters and order work together", () => {
  assert.deepEqual(filterLetters(letters, { query: "FRIEND", mood: "finding peace", status: "readable" }).map(entry => entry.id), ["a"]);
  assert.deepEqual(filterLetters(letters, { sort: "oldest" }).map(entry => entry.id), ["c", "a", "b"]);
  assert.deepEqual(filterLetters(letters, { status: "sealed" }).map(entry => entry.id), ["b"]);
  assert.deepEqual(filterLetters(letters, { query: "capsule secret" }), []);
});

test("exports include readable letters and reflections, never sealed words or account identifiers", () => {
  const replies = { a: [{ content: "A reflection", created_at: "2026-04-01" }], b: [{ content: "A sealed reflection" }] };
  for (const format of ["txt", "json"]) {
    const file = createWritingExport(letters, replies, format);
    assert.match(file.content, /A reflection/);
    assert.doesNotMatch(file.content, /capsule secret|sealed reflection|Future me/);
    assert.equal(file.filename.endsWith(`.${format}`), true);
  }
  const data = JSON.parse(createWritingExport(letters, replies, "json").content);
  assert.equal(data.letters.length, 2);
  assert.equal("id" in data.letters[0], false);
  assert.throws(() => createWritingExport([letters[1]], replies));
});
