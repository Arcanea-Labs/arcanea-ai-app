import assert from "node:assert/strict";
import { test } from "node:test";
import {
  admitManagedChat,
  managedChatConfig,
  restBillingRpc,
  DEFAULT_DAILY_FREE_CREDITS,
} from "../managed-chat";
import {
  BillingError,
  InsufficientCreditsError,
  type BillingRpc,
} from "../operations";

const ready = {
  ARCANEA_MANAGED_CHAT_ENABLED: "true",
  AI_GATEWAY_TOKEN: "gateway-token",
  ARCANEA_MANAGED_CHAT_MODEL: "vendor/model",
  NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co/",
  SUPABASE_SERVICE_ROLE_KEY: "service-role",
};

/** In-memory ledger with the same idempotency rules as the SQL kernel. */
function ledger(balance: number) {
  const state = { balance, reserved: 0 };
  const grants = new Map<string, number>();
  const ops = new Map<string, { amount: number; state: string }>();
  const calls: string[] = [];
  const fail = new Map<string, number>();
  const rpc: BillingRpc = async <T>(
    fn: string,
    a: Record<string, unknown>,
  ): Promise<T> => {
    calls.push(fn);
    const left = fail.get(fn) ?? 0;
    if (left > 0) {
      fail.set(fn, left - 1);
      throw new Error("database unavailable");
    }
    const ref = a.p_reference as string;
    if (fn === "billing_grant_credits") {
      const amount = a.p_amount as number;
      if (grants.has(ref)) {
        if (grants.get(ref) !== amount) throw new Error("grant conflict");
        return { ...state, applied: false } as T;
      }
      grants.set(ref, amount);
      state.balance += amount;
      return { ...state, applied: true } as T;
    }
    if (fn === "billing_reserve_credits") {
      const amount = a.p_amount as number;
      if (ops.has(ref)) return { ...state, ok: true, idempotent: true } as T;
      if (state.balance < amount)
        return {
          ...state,
          ok: false,
          reason: "insufficient_credits",
          required: amount,
        } as T;
      state.balance -= amount;
      state.reserved += amount;
      ops.set(ref, { amount, state: "running" });
      return { ...state, ok: true, idempotent: false } as T;
    }
    const op = ops.get(ref);
    if (fn === "billing_ensure_account") return { ...state } as T;
    if (!op) throw new Error("unknown operation");
    if (fn === "billing_stage_result") {
      if (op.state === "running") op.state = "result_ready";
      else if (op.state !== "result_ready" && op.state !== "completed")
        throw new Error("invalid result");
    } else if (fn === "billing_complete_operation") {
      if (op.state === "result_ready") {
        state.reserved -= op.amount;
        op.state = "completed";
      } else if (op.state !== "completed")
        throw new Error("invalid completion");
    } else if (fn === "billing_request_release") {
      if (op.state === "running") op.state = "refund_pending";
    } else if (fn === "billing_release_reservation") {
      if (op.state === "running" || op.state === "refund_pending") {
        state.reserved -= op.amount;
        state.balance += op.amount;
        op.state = "failed";
      } else if (op.state !== "failed") throw new Error("cannot release");
    }
    return { ...state } as T;
  };
  return { rpc, state, calls, fail, ops };
}

const request = {
  userId: "user-a",
  requestKey: "req-1",
  model: "vendor/model",
  dailyFreeCredits: 20,
  now: new Date("2026-12-02T10:00:00Z"),
};

test("managed chat stays off unless every credential and the flag are set", () => {
  assert.equal(managedChatConfig({}), null);
  for (const key of Object.keys(ready)) {
    assert.equal(
      managedChatConfig({
        ...ready,
        [key]: key.endsWith("ENABLED") ? "1" : " ",
      }),
      null,
      key,
    );
  }
  const config = managedChatConfig(ready)!;
  assert.equal(config.baseUrl, "https://ai-gateway.vercel.sh/v1");
  assert.equal(config.supabaseUrl, "https://project.supabase.co");
  assert.equal(config.dailyFreeCredits, DEFAULT_DAILY_FREE_CREDITS);
});

test("a malformed daily allowance disables the free grant", () => {
  for (const value of ["-1", "1.5", "lots", "100000"])
    assert.equal(
      managedChatConfig({ ...ready, ARCANEA_DAILY_FREE_CREDITS: value })!
        .dailyFreeCredits,
      0,
      value,
    );
  assert.equal(
    managedChatConfig({ ...ready, ARCANEA_DAILY_FREE_CREDITS: "50" })!
      .dailyFreeCredits,
    50,
  );
});

test("a finished stream charges exactly one credit, once", async () => {
  const l = ledger(25);
  const admission = await admitManagedChat(l.rpc, request);
  assert.deepEqual(l.state, { balance: 24, reserved: 1 });
  await Promise.all([admission.settle(), admission.settle()]);
  await admission.release();
  assert.deepEqual(l.state, { balance: 24, reserved: 0 });
  assert.equal(l.calls.includes("billing_grant_credits"), false);
  assert.equal(l.calls.includes("billing_release_reservation"), false);
});

test("a failed stream returns the credit", async () => {
  const l = ledger(3);
  const admission = await admitManagedChat(l.rpc, request);
  await admission.release();
  await admission.settle();
  assert.deepEqual(l.state, { balance: 3, reserved: 0 });
  assert.equal(l.calls.includes("billing_stage_result"), false);
});

test("an empty balance is topped up once per UTC day", async () => {
  const l = ledger(0);
  for (let i = 0; i < 20; i++)
    await (
      await admitManagedChat(l.rpc, { ...request, requestKey: `r${i}` })
    ).settle();
  assert.deepEqual(l.state, { balance: 0, reserved: 0 });
  await assert.rejects(
    admitManagedChat(l.rpc, { ...request, requestKey: "r20" }),
    InsufficientCreditsError,
  );
  const tomorrow = new Date("2026-12-03T00:00:01Z");
  await admitManagedChat(l.rpc, {
    ...request,
    requestKey: "r21",
    now: tomorrow,
  });
  assert.deepEqual(l.state, { balance: 19, reserved: 1 });
});

test("no allowance and no balance admits nothing", async () => {
  const l = ledger(0);
  await assert.rejects(
    admitManagedChat(l.rpc, { ...request, dailyFreeCredits: 0 }),
    InsufficientCreditsError,
  );
  assert.equal(l.calls.includes("billing_grant_credits"), false);
  assert.deepEqual(l.state, { balance: 0, reserved: 0 });
});

test("a reused request key is refused, never replayed", async () => {
  const l = ledger(5);
  await admitManagedChat(l.rpc, request);
  await assert.rejects(admitManagedChat(l.rpc, request), BillingError);
  assert.deepEqual(l.state, { balance: 4, reserved: 1 });
});

test("an unreachable ledger admits nothing", async () => {
  const l = ledger(5);
  l.fail.set("billing_reserve_credits", 1);
  await assert.rejects(admitManagedChat(l.rpc, request), BillingError);
  assert.deepEqual(l.state, { balance: 5, reserved: 0 });
});

test("settlement survives one lost ledger call", async () => {
  const l = ledger(5);
  const admission = await admitManagedChat(l.rpc, request);
  l.fail.set("billing_complete_operation", 1);
  await admission.settle();
  assert.deepEqual(l.state, { balance: 4, reserved: 0 });
});

test("the REST transport sends the service credential and surfaces failures", async () => {
  const seen: Array<{ url: string; init: RequestInit }> = [];
  const config = managedChatConfig(ready)!;
  const ok = restBillingRpc(config, (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response(JSON.stringify({ balance: 7 }), { status: 200 });
  }) as unknown as typeof fetch);
  assert.deepEqual(await ok("billing_ensure_account", { p_user: "u" }), {
    balance: 7,
  });
  assert.equal(
    seen[0].url,
    "https://project.supabase.co/rest/v1/rpc/billing_ensure_account",
  );
  assert.equal(
    new Headers(seen[0].init.headers).get("authorization"),
    "Bearer service-role",
  );
  const down = restBillingRpc(
    config,
    (async () =>
      new Response("nope", { status: 500 })) as unknown as typeof fetch,
  );
  await assert.rejects(down("billing_ensure_account", {}), BillingError);
});
