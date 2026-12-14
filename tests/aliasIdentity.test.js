import test from "node:test";
import assert from "node:assert/strict";
import { generateNames } from "../src/lib/aliasNames.js";
import { mockFeed, setMockIdentity } from "../src/lib/mockFeed.js";

test("the picker offers distinct generated aliases", () => {
  const aliases = generateNames();
  assert.equal(aliases.length, 5);
  assert.equal(new Set(aliases).size, 5);
  aliases.forEach(alias => assert.match(alias, /^[a-z]+ [a-z]+$/));
});

test("the feed requires an account alias and uses it consistently for posts and replies", async () => {
  await assert.rejects(mockFeed.load());
  await assert.rejects(mockFeed.create({ content: "No alias" }));
  setMockIdentity("account-a", "quiet ember");
  const post = await mockFeed.create({ content: "A fictional post" });
  const { reply } = await mockFeed.reply(post.id, "A fictional reply");
  assert.equal(post.void_name, "quiet ember");
  assert.equal(reply.void_name, "quiet ember");
  setMockIdentity("account-b", "gentle rain");
  const next = await mockFeed.load();
  assert.equal(next.alias, "gentle rain");
  assert.equal(next.posts.some(item => item.is_own), false);
});

test("reloading the same account identity keeps its posts and replies under the signup alias", async () => {
  setMockIdentity("account-c", "quiet ember");
  const post = await mockFeed.create({ content: "A fictional post" });
  await mockFeed.reply(post.id, "A fictional reply");
  setMockIdentity("account-c", "quiet ember");
  assert.equal((await mockFeed.load()).posts.find(item => item.id === post.id).void_name, "quiet ember");
  assert.equal((await mockFeed.loadThread(post.id))[0].void_name, "quiet ember");
});
