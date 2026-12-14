import test from "node:test";
import assert from "node:assert/strict";
import { aliasMetadata } from "../src/lib/aliasPolicy.js";

test("signup saves only the chosen alias, without a change timer", () => {
  assert.deepEqual(aliasMetadata(" quiet ember "), { void_name: "quiet ember" });
});

test("empty aliases cannot be confirmed", () => {
  for (const alias of [null, undefined, "", "  "]) assert.throws(() => aliasMetadata(alias));
});
