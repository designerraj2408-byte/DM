import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { byteLength, commentsFromWebhook, isValidSignature, matchesKeyword } from "../lib/core.ts";

test("keyword matches whole words in any case and language", () => {
  assert.ok(matchesKeyword("Send me the guide!", "GUIDE"));
  assert.ok(matchesKeyword("GUIDE", "guide"));
  assert.ok(matchesKeyword("मुझे गाइड चाहिए", "गाइड"));
  assert.ok(matchesKeyword("c++ please", "C++"));
  assert.ok(!matchesKeyword("misguided", "guide"));
  assert.ok(!matchesKeyword("guides", "guide"));
  assert.ok(!matchesKeyword("anything", "  "));
});

test("only Meta's real signature is accepted", () => {
  const good = "sha256=" + createHmac("sha256", "secret").update("{}").digest("hex");
  assert.ok(isValidSignature("{}", good, "secret"));
  assert.ok(!isValidSignature("{ }", good, "secret"));
  assert.ok(!isValidSignature("{}", good, "other"));
  assert.ok(!isValidSignature("{}", null, "secret"));
  assert.ok(!isValidSignature("{}", good, ""));
});

test("comments are read from a notification and other events are skipped", () => {
  const value = { id: "1", text: "guide", from: { id: "9", username: "sam" } };
  const payload = {
    object: "instagram",
    entry: [{ id: "5", changes: [{ field: "comments", value }, { field: "mentions", value }] }, { id: "6" }],
  };
  assert.deepEqual(commentsFromWebhook(payload), [{ id: "1", text: "guide", username: "sam", fromId: "9" }]);
  assert.deepEqual(commentsFromWebhook({ object: "page" }), []);
  assert.deepEqual(commentsFromWebhook(null), []);
});

test("length is counted in bytes, as Meta does", () => {
  assert.equal(byteLength("abc"), 3);
  assert.equal(byteLength("नम"), 6);
});
