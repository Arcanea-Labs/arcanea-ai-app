/**
 * Account-mode chat admission: hold credits before a managed model call and
 * settle or return them when the stream ends. Dark by default; the chat route
 * only calls this when ARCANEA_ACCOUNT_CHAT=1. Edge-safe (no Buffer).
 *
 * Reuses the same ledger RPCs as image generation, so a held credit is never
 * lost silently: it is either settled (stream finished) or released (error or
 * abort). A hard crash mid-stream leaves a hold until the user's next chat
 * request, which releases holds older than 10 minutes.
 */
import { createAdminClient } from "@/lib/supabase/server";
import { WELCOME_CREDITS, getActionCost, type ActionId } from "./catalog";
import { InsufficientCreditsError, BillingError } from "./operations";

type Rpc = (
  fn: string,
  args: Record<string, unknown>,
) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const client = createAdminClient() as unknown as { rpc: Rpc };
  const { data, error } = await client.rpc(fn, args);
  if (error) throw new BillingError(`${fn} failed: ${error.message}`);
  return data as T;
}

export function accountChatEnabled(): boolean {
  return process.env.ARCANEA_ACCOUNT_CHAT === "1";
}

export interface ChatHold {
  reference: string;
  credits: number;
  settle: () => Promise<void>;
  release: () => Promise<void>;
}

export async function holdChatCredits(
  userId: string,
  action: Extract<ActionId, "chat.standard" | "chat.frontier">,
): Promise<ChatHold> {
  const credits = getActionCost(action);
  const reference = `${userId}:chat:${crypto.randomUUID()}`;
  await call("billing_ensure_account", {
    p_user: userId,
    p_welcome: WELCOME_CREDITS,
  });
  // Return holds from streams that died without a callback (best effort; the
  // function is added by migration 20261220000001 and absent before it runs).
  await call("billing_release_stale_chat_holds", { p_user: userId }).catch(
    () => 0,
  );
  const receipt = await call<{
    ok: boolean;
    balance: number;
    required?: number;
  }>("billing_reserve_credits", {
    p_user: userId,
    p_amount: credits,
    p_action: action,
    p_reference: reference,
    p_metadata: { fingerprint: reference },
  });
  if (!receipt.ok) throw new InsufficientCreditsError(credits, receipt.balance);

  let done = false;
  return {
    reference,
    credits,
    async settle() {
      if (done) return;
      done = true;
      await call("billing_stage_result", {
        p_user: userId,
        p_reference: reference,
        p_actual: credits,
        p_result: { settled: true },
      });
      await call("billing_complete_operation", {
        p_user: userId,
        p_reference: reference,
        p_actual: credits,
        p_result: { settled: true },
      });
    },
    async release() {
      if (done) return;
      done = true;
      await call("billing_request_release", {
        p_user: userId,
        p_reference: reference,
      });
      await call("billing_release_reservation", {
        p_user: userId,
        p_reference: reference,
        p_metadata: {},
      });
    },
  };
}
