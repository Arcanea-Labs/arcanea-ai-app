import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";

import { proxy } from "../../../proxy";

// Anonymous POST /api/waitlist (#514): no cookie, no session, store mocked,
// network forbidden.

type Row = { email: string; source: string };
let inserted: Row[] = [];
let insertError: { code?: string; message: string } | null = null;

// The store is Supabase's REST endpoint: a fake project URL plus a mocked
// fetch records the insert, so nothing leaves the process.
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://waitlist-test.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "sb_publishable_test_key";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nextHeaders = require("next/headers");
mock.method(nextHeaders, "cookies", async () => ({
  get: () => undefined,
  getAll: () => [],
  set: () => {},
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("../../../app/api/waitlist/route");

function anonymous(body: unknown) {
  return new NextRequest("https://www.arcanea.ai/api/waitlist", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

// Only the waitlists REST insert is answered; any other request throws.
function useStore(t: { mock: typeof test.mock }) {
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      assert.equal(url.host, "waitlist-test.supabase.co");
      assert.equal(url.pathname, "/rest/v1/waitlists");
      assert.equal(init?.method, "POST");
      if (insertError) {
        return new Response(JSON.stringify(insertError), {
          status: insertError.code === "23505" ? 409 : 500,
          headers: { "content-type": "application/json" },
        });
      }
      inserted.push(...JSON.parse(String(init?.body)));
      return new Response(null, { status: 201 });
    },
  );
}

function reset() {
  inserted = [];
  insertError = null;
}

test("the proxy lets a cookie-less POST through without a 401", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Network access is forbidden in this test");
  });
  const response = await proxy(anonymous({ email: "a@example.com" }));
  assert.notEqual(response.status, 401);
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("an anonymous signup succeeds and stores a normalised row", async (t) => {
  reset();
  useStore(t);
  const response = await POST(
    anonymous({ email: " Reader@Example.COM ", source: "footer_cta" }),
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
  assert.deepEqual(inserted, [
    { email: "reader@example.com", source: "footer_cta" },
  ]);
});

test("an invalid email or body is a 400 and stores nothing", async (t) => {
  reset();
  useStore(t);
  for (const body of [{ email: "nope" }, {}, "{not json"]) {
    const response = await POST(anonymous(body));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).success, false);
  }
  assert.equal(inserted.length, 0);
});

test("a repeat signup is still a success", async (t) => {
  reset();
  useStore(t);
  insertError = { code: "23505", message: "duplicate key" };
  const response = await POST(anonymous({ email: "a@example.com" }));
  assert.equal(response.status, 200);
});

test("a failed save is a recoverable 503, never success", async (t) => {
  reset();
  useStore(t);
  t.mock.method(console, "error", () => {});
  insertError = { code: "XX000", message: "db down" };
  const response = await POST(anonymous({ email: "a@example.com" }));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).success, false);
});
