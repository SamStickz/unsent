import test from "node:test";
import assert from "node:assert/strict";
import { createSafetyStore, isPostVisible, isReplyVisible, reportKey } from "../src/lib/safetyStore.js";

const target = { id: "demo-1", void_name: "quiet orbit" };

test("mute and block hide an alias's posts and replies without hiding your own words", () => {
  const store = createSafetyStore();
  assert.equal(isPostVisible(target, store.snapshot()), true);
  store.set("muted", target.void_name, true);
  assert.equal(isPostVisible(target, store.snapshot()), false);
  assert.equal(isReplyVisible(target, store.snapshot()), false);
  assert.equal(isPostVisible({ ...target, is_own: true }, store.snapshot()), true);
  store.set("blocked", target.void_name, true);
  store.set("muted", target.void_name, false);
  assert.equal(isPostVisible(target, store.snapshot()), false);
  assert.equal(isReplyVisible({ ...target, is_own: true }, store.snapshot()), true);
  store.set("blocked", target.void_name, false);
  assert.equal(isPostVisible(target, store.snapshot()), true);
});

test("restoring one control does not silently undo other controls or remove bookmarks", () => {
  const store = createSafetyStore();
  store.set("saved", target.id, true);
  store.set("hidden", target.id, true);
  store.set("blocked", target.void_name, true);
  store.set("hidden", target.id, false);
  assert.equal(isPostVisible(target, store.snapshot()), false);
  assert.equal(store.snapshot().saved.has(target.id), true);
  store.set("blocked", target.void_name, false);
  assert.equal(isPostVisible(target, store.snapshot()), true);
});

test("confirmation actions are idempotent instead of toggling on a repeated submit", () => {
  const store = createSafetyStore();
  store.set("blocked", target.void_name, true);
  const first = store.snapshot();
  store.set("blocked", target.void_name, true);
  assert.equal(store.snapshot(), first);
  assert.equal(store.snapshot().blocked.has(target.void_name), true);
});

test("reports need a valid reason, remain local, and distinguish posts from replies", () => {
  const store = createSafetyStore();
  assert.throws(() => store.report({ kind: "post", target, reason: "" }));
  assert.throws(() => store.report({ kind: "post", target: { ...target, is_own: true }, reason: "spam" }));
  assert.throws(() => store.report({ kind: "reply", target, reason: "privacy", details: "x".repeat(501) }));
  assert.equal(store.snapshot().reports.size, 0);
  const report = store.report({ kind: "post", target, reason: "privacy", details: " Fictional context ", hidePost: true });
  assert.equal(report.details, "Fictional context");
  assert.equal("content" in report, false);
  assert.equal(store.snapshot().hidden.has(target.id), true);
  assert.equal(store.report({ kind: "post", target, reason: "spam" }), report);
  store.report({ kind: "reply", target, reason: "harassment" });
  assert.equal(store.snapshot().reports.size, 2);
  assert.equal(store.snapshot().reported.has(reportKey("reply", target.id)), true);
});

test("safety preferences and report context clear on sign-out or account changes", () => {
  const store = createSafetyStore();
  store.setOwner("account-a");
  store.set("blocked", target.void_name, true);
  store.report({ kind: "post", target, reason: "other", details: "Account A context" });
  store.setOwner("account-a");
  assert.equal(store.snapshot().reports.size, 1);
  store.setOwner("account-b");
  assert.equal(store.snapshot().blocked.size, 0);
  assert.equal(store.snapshot().reports.size, 0);
  store.set("muted", target.void_name, true);
  store.setOwner(null);
  assert.equal(store.snapshot().muted.size, 0);
});

test("subscribers can unsubscribe cleanly", () => {
  const store = createSafetyStore();
  let changes = 0;
  const unsubscribe = store.subscribe(() => changes++);
  store.set("muted", target.void_name, true);
  unsubscribe();
  store.set("blocked", target.void_name, true);
  assert.equal(changes, 1);
});
