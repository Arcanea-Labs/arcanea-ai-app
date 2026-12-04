import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("homepage awaits data directly on the server without streaming a skeleton fallback", async () => {
  const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
  assert.match(page, /export default async function Page\(\)/);
  assert.match(page, /export const revalidate = 3600/);
  assert.doesNotMatch(page, /<Suspense\s+fallback=\{<HomeLoading\s*\/>\}/);
  assert.match(page, /<HomeContent/);
});

test("v3-content server-renders below-fold sections instead of disabling SSR", async () => {
  const content = await readFile(new URL("./v3/v3-content.tsx", import.meta.url), "utf8");
  assert.match(content, /V3BelowFold\s*=\s*dynamic\(/);
  assert.doesNotMatch(content, /ssr:\s*false/);
  assert.match(content, /ssr:\s*true/);
});
