import test from "node:test";
import assert from "node:assert/strict";
import { canDeleteResource, canWriteResource, publicResourceName } from "./resources.js";

test("editors manage content but not users or settings", () => {
  assert.equal(canWriteResource("editor", "news"), true);
  assert.equal(canWriteResource("editor", "users"), false);
  assert.equal(canWriteResource("editor", "settings"), false);
});

test("only admins delete and table identifiers are allowlisted", () => {
  assert.equal(canDeleteResource("admin", "news"), true);
  assert.equal(canDeleteResource("editor", "news"), false);
  assert.equal(publicResourceName("news; DROP TABLE users"), null);
});
