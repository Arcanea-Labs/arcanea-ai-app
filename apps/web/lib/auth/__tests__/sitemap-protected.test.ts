import assert from "node:assert/strict";
import test from "node:test";

import sitemap from "../../../app/sitemap";
import { PROTECTED_PREFIXES, isProtectedPath } from "../protected-routes";

test("protected prefixes include the studio gate from #687", () => {
  assert.ok(PROTECTED_PREFIXES.includes("/studio"));
});

test("isProtectedPath matches exact and nested paths, not look-alikes", () => {
  assert.equal(isProtectedPath("/studio"), true);
  assert.equal(isProtectedPath("/studio/image"), true);
  assert.equal(isProtectedPath("/studios"), false);
  assert.equal(isProtectedPath("/chat"), false);
});

test("sitemap lists no login-gated URL", async () => {
  const entries = await sitemap();
  assert.ok(entries.length > 0);
  const gated = entries
    .map((entry) => new URL(entry.url).pathname)
    .filter((pathname) => isProtectedPath(pathname));
  assert.deepEqual(gated, []);
});
