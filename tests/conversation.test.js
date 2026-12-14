import test from "node:test";
import assert from "node:assert/strict";
import { mockFeed, setMockIdentity } from "../src/lib/mockFeed.js";
import { conversationSourceLabel, getFeedPosition, postPath, rememberFeedPosition, safeConversationSource } from "../src/lib/conversationNavigation.js";

test("direct post lookup returns full words, reactions, and an independent snapshot", async () => {
  setMockIdentity("conversation-test", "quiet ember");
  const data = await mockFeed.loadPost("demo-1");
  assert.equal(data.post.id, "demo-1");
  assert.match(data.post.content, /All the little ones after it/);
  assert.equal(data.post.reply_count, 2);
  data.post.content = "Changed only in the snapshot";
  assert.notEqual((await mockFeed.loadPost("demo-1")).post.content, data.post.content);
  const reaction = await mockFeed.react("demo-1");
  assert.equal((await mockFeed.loadPost("demo-1")).reactions.has("demo-1"), true);
  assert.equal(reaction.post.me_too, 129);
});

test("a conversation reply uses the account alias and updates the parent post count", async () => {
  const before = await mockFeed.loadPost("demo-1");
  const result = await mockFeed.reply("demo-1", "A fictional kind reply");
  assert.equal(result.reply.void_name, "quiet ember");
  assert.equal(result.reply.is_own, true);
  assert.equal(result.count, before.post.reply_count + 1);
  assert.equal((await mockFeed.loadPost("demo-1")).post.reply_count, result.count);
  assert.equal((await mockFeed.loadThread("demo-1")).at(-1).content, "A fictional kind reply");
});

test("missing or refreshed-away posts do not produce phantom conversations", async () => {
  assert.equal(await mockFeed.loadPost("missing"), null);
  await assert.rejects(mockFeed.loadThread("missing"));
  await assert.rejects(mockFeed.reply("missing", "A reply"));
  const own = await mockFeed.create({ content: "A fictional temporary post" });
  const refreshed = await import("../src/lib/mockFeed.js?conversation-refresh-test");
  refreshed.setMockIdentity("conversation-test", "quiet ember");
  assert.equal(await refreshed.mockFeed.loadPost(own.id), null);
});

test("conversation navigation preserves safe filters and scroll positions", () => {
  const source = "/app/void?feeling=missing+you&sort=felt";
  assert.equal(safeConversationSource(source), source);
  rememberFeedPosition(source, 640);
  assert.equal(getFeedPosition(source), 640);
  assert.equal(conversationSourceLabel("/app/saved"), "saved posts");
  assert.equal(conversationSourceLabel("/app/home?sort=own"), "Home");
  assert.equal(postPath("demo-1"), "/app/void/post/demo-1");
  for (const invalid of ["https://example.com", "//example.com", "/login", "/app/void/../../login", "/app/void\\evil", null]) assert.equal(safeConversationSource(invalid), null);
});
