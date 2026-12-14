import test from "node:test";
import assert from "node:assert/strict";
import { createDraftStore } from "../src/lib/draftStore.js";

function storage() {
  const values = new Map();
  return { get length() { return values.size; }, key: index => [...values.keys()][index], getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}

test("drafts recover after refresh with recipient, mood, and capsule settings", () => {
  const tab = storage();
  const original = createDraftStore(() => tab);
  original.setOwner("account-a");
  for (const [key, value] of Object.entries({ content: "A fictional draft", recipient: "Someone", mood: "finding peace", sealed: true, unlockAt: "2028-01-01" })) assert.equal(original.write(`letter.${key}`, value), true);
  const refreshed = createDraftStore(() => tab);
  refreshed.setOwner("account-a");
  assert.equal(refreshed.read("letter.content", ""), "A fictional draft");
  assert.equal(refreshed.read("letter.recipient", ""), "Someone");
  assert.equal(refreshed.read("letter.mood", null), "finding peace");
  assert.equal(refreshed.read("letter.sealed", false), true);
  assert.equal(refreshed.read("letter.unlockAt", ""), "2028-01-01");
});

test("account changes and sign-out clear drafts without deleting unrelated storage", () => {
  const tab = storage();
  tab.setItem("unrelated", "keep me");
  const store = createDraftStore(() => tab);
  store.setOwner("account-a"); store.write("letter.content", "Account A");
  store.setOwner("account-b");
  assert.equal(store.read("letter.content", ""), "");
  store.write("letter.content", "Account B"); store.setOwner(null);
  assert.equal(store.read("letter.content", ""), "");
  assert.equal(tab.length, 1);
  assert.equal(tab.getItem("unrelated"), "keep me");
});

test("blocked storage retains a memory draft and reports that it is not persisted", () => {
  const store = createDraftStore(() => { throw new Error("blocked"); });
  store.setOwner("account-a");
  assert.equal(store.write("letter.content", "Still here"), false);
  assert.equal(store.read("letter.content", ""), "Still here");
  assert.equal(store.persisted("letter.content"), false);
  store.clear(); assert.equal(store.read("letter.content", ""), "");
});

test("corrupted or wrong-type storage cannot crash a text draft", () => {
  const tab = storage();
  tab.setItem("unsent:drafts:account-a:letter.content", "null");
  const store = createDraftStore(() => tab); store.setOwner("account-a");
  assert.equal(store.read("letter.content", ""), "");
});
