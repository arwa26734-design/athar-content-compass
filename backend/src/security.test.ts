import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, createSessionToken, hashSessionToken } from "./security.js";

test("password hashes verify the correct password only", async () => {
  const stored = await hashPassword("athar-secure-password");
  assert.equal(await verifyPassword("athar-secure-password", stored), true);
  assert.equal(await verifyPassword("wrong-password", stored), false);
  assert.equal(stored.includes("athar-secure-password"), false);
});

test("session tokens are random and only hashes are stable", () => {
  const first = createSessionToken();
  const second = createSessionToken();
  assert.notEqual(first, second);
  assert.equal(hashSessionToken(first), hashSessionToken(first));
  assert.notEqual(hashSessionToken(first), hashSessionToken(second));
});
