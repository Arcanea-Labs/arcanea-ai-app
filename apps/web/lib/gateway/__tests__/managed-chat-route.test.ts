import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { NextRequest } from "next/server";

const SUPABASE = "https://arcaneatest.supabase.co";
const GATEWAY = "https://gateway.example";
const managedEnv: Record<string, string> = {
  ARCANEA_MANAGED_CHAT_ENABLED: "true",
  AI_GATEWAY_TOKEN: "gateway-token-never-shown",
  AI_GATEWAY_URL: GATEWAY,
  ARCANEA_MANAGED_CHAT_MODEL: "vendor/standard-model",
  ARCANEA_DAILY_FREE_CREDITS: "0",
  NEXT_PUBLIC_SUPABASE_URL: SUPABASE,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-never-shown",
};
const saved = Object.fromEntries(
  Object.keys(managedEnv).map((key) => [key, process.env[key]]),
);
const originalFetch = globalThis.fetch;

let balance = 0;
let reserved = 0;
let gatewayStatus = 200;
let requestNumber = 0;
const ops = new Map<string, string>();
const gatewayCalls: Array<{ auth: string | null; model: unknown }> = [];
const rpcCalls: string[] = [];

function sse() {
  const chunk = (delta: object, finish: string | null) =>
    `data: ${JSON.stringify({
      id: "c1",
      object: "chat.completion.chunk",
      created: 1,
      model: "vendor/standard-model",
      choices: [{ index: 0, delta, finish_reason: finish }],
    })}\n\n`;
  return new Response(
    chunk({ role: "assistant", content: "A scene." }, null) +
      chunk({}, "stop") +
      "data: [DONE]\n\n",
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

function rpc(fn: string, args: Record<string, unknown>) {
  rpcCalls.push(fn);
  const ref = args.p_reference as string;
  const account = () => ({ balance, reserved });
  if (fn === "billing_ensure_account") return account();
  if (fn === "billing_reserve_credits") {
    const amount = args.p_amount as number;
    if (balance < amount)
      return {
        ...account(),
        ok: false,
        reason: "insufficient_credits",
        required: amount,
      };
    balance -= amount;
    reserved += amount;
    ops.set(ref, "running");
    return { ...account(), ok: true, idempotent: false };
  }
  if (fn === "billing_stage_result") ops.set(ref, "result_ready");
  if (fn === "billing_complete_operation") {
    reserved -= 1;
    ops.set(ref, "completed");
  }
  if (fn === "billing_release_reservation") {
    reserved -= 1;
    balance += 1;
    ops.set(ref, "failed");
  }
  return account();
}

beforeEach(() => {
  Object.assign(process.env, managedEnv);
  balance = 0;
  reserved = 0;
  gatewayStatus = 200;
  ops.clear();
  gatewayCalls.length = 0;
  rpcCalls.length = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const headers = new Headers(
      input instanceof Request ? input.headers : init?.headers,
    );
    if (url === `${SUPABASE}/auth/v1/user`)
      return headers.get("authorization") === "Bearer header.payload.signature"
        ? Response.json({ id: "user-a", aud: "authenticated" })
        : Response.json({ message: "invalid" }, { status: 401 });
    if (url.startsWith(`${SUPABASE}/rest/v1/rpc/billing_`)) {
      assert.equal(headers.get("apikey"), "service-role-never-shown");
      return Response.json(
        rpc(url.split("/rpc/")[1], JSON.parse(String(init?.body))),
      );
    }
    if (url === `${GATEWAY}/v1/chat/completions`) {
      gatewayCalls.push({
        auth: headers.get("authorization"),
        model: JSON.parse(String(init?.body)).model,
      });
      return gatewayStatus === 200
        ? sse()
        : Response.json(
            { error: { message: "bad" } },
            { status: gatewayStatus },
          );
    }
    // Profile, memory and vault lookups are optional context for the route.
    return Response.json([], { status: 200 });
  }) as typeof fetch;
});

after(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function sessionCookie() {
  const session = {
    access_token: "header.payload.signature",
    refresh_token: "refresh",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: "user-a" },
  };
  return `sb-arcaneatest-auth-token=base64-${Buffer.from(
    JSON.stringify(session),
  ).toString("base64url")}`;
}

function chat(cookie?: string, body: Record<string, unknown> = {}) {
  return new NextRequest("https://arcanea.example/api/ai/chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": `203.0.113.${++requestNumber}`,
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify({
      systemPrompt: "You are a test.",
      messages: [{ role: "user", content: "Draft a scene." }],
      ...body,
    }),
  });
}

async function settled() {
  for (let i = 0; i < 50 && reserved > 0; i++)
    await new Promise((resolve) => setTimeout(resolve, 10));
}

test("with the flag off, a keyless request is told to connect a key", async () => {
  delete process.env.ARCANEA_MANAGED_CHAT_ENABLED;
  balance = 10;
  const { POST, GET } = await import("../../../app/api/ai/chat/route");
  const response = await POST(chat(sessionCookie()));
  assert.equal(response.status, 401);
  assert.match(await response.text(), /Connect your provider key/);
  assert.equal((await (await GET()).json()).managedInference, "disabled");
  assert.equal(gatewayCalls.length + rpcCalls.length, 0);
});

test("managed chat needs a verified session before any credit or model call", async () => {
  balance = 10;
  const { POST } = await import("../../../app/api/ai/chat/route");
  for (const cookie of [undefined, "sb-arcaneatest-auth-token=forged"]) {
    const response = await POST(chat(cookie));
    assert.equal(response.status, 401);
    assert.match(await response.text(), /Sign in/);
  }
  assert.equal(gatewayCalls.length + rpcCalls.length, 0);
});

test("a signed-in creator chats on the managed key and is charged one credit", async () => {
  balance = 10;
  const { POST, GET } = await import("../../../app/api/ai/chat/route");
  const response = await POST(chat(sessionCookie()));
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.match(text, /A scene\./);
  assert.doesNotMatch(
    text,
    /gateway-token-never-shown|service-role-never-shown/,
  );
  await settled();
  assert.deepEqual(gatewayCalls, [
    {
      auth: "Bearer gateway-token-never-shown",
      model: "vendor/standard-model",
    },
  ]);
  assert.deepEqual({ balance, reserved }, { balance: 9, reserved: 0 });
  assert.deepEqual([...ops.values()], ["completed"]);
  assert.equal((await (await GET()).json()).status, "ok");
});

test("an empty balance is refused with 402 and never reaches the model", async () => {
  const { POST } = await import("../../../app/api/ai/chat/route");
  const response = await POST(chat(sessionCookie()));
  assert.equal(response.status, 402);
  assert.match(await response.text(), /out of credits/);
  assert.equal(gatewayCalls.length, 0);
  assert.deepEqual({ balance, reserved }, { balance: 0, reserved: 0 });
});

test("a provider failure returns the reserved credit", async () => {
  balance = 3;
  gatewayStatus = 400;
  const { POST } = await import("../../../app/api/ai/chat/route");
  const response = await POST(chat(sessionCookie()));
  await response.text();
  await settled();
  assert.equal(gatewayCalls.length, 1);
  assert.deepEqual({ balance, reserved }, { balance: 3, reserved: 0 });
  assert.deepEqual([...ops.values()], ["failed"]);
});

test("a customer key still routes to the customer's provider, with no ledger call", async () => {
  balance = 10;
  const { POST } = await import("../../../app/api/ai/chat/route");
  const response = await POST(
    chat(sessionCookie(), { provider: "openai", clientApiKey: "sk-customer" }),
  );
  await response.text();
  assert.equal(gatewayCalls.length, 0);
  assert.equal(rpcCalls.length, 0);
  assert.equal(balance, 10);
});
