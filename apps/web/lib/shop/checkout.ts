import { editionReleased, findEdition } from "./catalog";
import { shopOfferForSku, shopProductForSku } from "./offers";
import { hopeOfferForWork } from "./hope-offers";
import type { ReserveResult } from "./entitlements";

export type CheckoutResult = {
  status: number;
  body: { url?: string; error?: string; code?: string };
};

/** Everything the handler touches outside itself, so tests need no network. */
export interface CheckoutDeps {
  getUser(): Promise<{ id: string; email?: string | null } | null>;
  reserve(input: {
    sku: string;
    workId: string;
    cap: number | null;
    userId: string;
  }): Promise<ReserveResult>;
  createCheckout(input: {
    sku: string;
    userId: string;
    email?: string | null;
    successUrl: string;
    metadata: Record<string, string>;
  }): Promise<{ url: string; id: string }>;
}

export function shopPaymentsLive(
  env: Record<string, string | undefined>,
): boolean {
  return (
    env.ARCANEA_BILLING_ENABLED === "true" &&
    Boolean(env.POLAR_ACCESS_TOKEN?.trim()) &&
    Boolean(env.POLAR_WEBHOOK_SECRET?.trim())
  );
}

type Target = { sku: string; workId: string } | CheckoutResult;

/** Callers choose what to buy, never the price, product, cap or redirect. */
export function resolveTarget(
  input: unknown,
  env: Record<string, string | undefined>,
): Target {
  const bad = (error: string): CheckoutResult => ({
    status: 400,
    body: { error, code: "invalid_request" },
  });
  if (!input || typeof input !== "object" || Array.isArray(input))
    return bad("Invalid request.");
  const v = input as Record<string, unknown>;
  const keys = Object.keys(v).sort().join(",");
  const unavailable: CheckoutResult = {
    status: 503,
    body: {
      error: "This edition is not available for purchase yet.",
      code: "edition_unavailable",
    },
  };

  if (keys === "slug" && typeof v.slug === "string") {
    const edition = findEdition(v.slug);
    if (!edition)
      return {
        status: 404,
        body: { error: "Edition not found.", code: "not_found" },
      };
    if (!editionReleased(edition) || !shopOfferForSku(edition.sku))
      return unavailable;
    if (!shopProductForSku(edition.sku, env)) return unavailable;
    return { sku: edition.sku, workId: "" };
  }

  if (
    keys === "sku,workId" &&
    typeof v.sku === "string" &&
    typeof v.workId === "string"
  ) {
    const hope = hopeOfferForWork(v.workId);
    if (!hope || hope.sku !== v.sku)
      return {
        status: 404,
        body: { error: "Work not found.", code: "not_found" },
      };
    if (hope.saleState === "auction")
      return {
        status: 409,
        body: {
          error: "One-of-one works are sold by reserve auction.",
          code: "auction_only",
        },
      };
    if (hope.saleState !== "checkout" || !shopProductForSku(hope.sku, env))
      return unavailable;
    return { sku: hope.sku, workId: hope.workId };
  }
  return bad("Send an edition slug, or a sku and workId.");
}

export async function prepareCheckout(
  input: unknown,
  env: Record<string, string | undefined>,
  deps: CheckoutDeps,
  origin: string,
): Promise<CheckoutResult> {
  const target = resolveTarget(input, env);
  if ("status" in target) return target;
  if (!shopPaymentsLive(env))
    return {
      status: 503,
      body: {
        error: "Checkout is not open yet. Your card has not been charged.",
        code: "payments_not_live",
      },
    };
  const user = await deps.getUser();
  if (!user)
    return {
      status: 401,
      body: { error: "Sign in to continue.", code: "unauthenticated" },
    };
  const offer = shopOfferForSku(target.sku)!;
  const metadata: Record<string, string> = { workId: target.workId };
  if (offer.numbered) {
    const reservation = await deps.reserve({
      sku: target.sku,
      workId: target.workId,
      cap: offer.cap,
      userId: user.id,
    });
    if (!reservation.ok)
      return {
        status: 409,
        body: {
          error:
            reservation.reason === "already_owned"
              ? "You already hold this work."
              : "This edition is sold out.",
          code: reservation.reason,
        },
      };
    metadata.reservationId = reservation.reservationId;
  }
  const checkout = await deps.createCheckout({
    sku: target.sku,
    userId: user.id,
    email: user.email ?? null,
    successUrl: `${origin}/shop/collection?welcome=1`,
    metadata,
  });
  return { status: 200, body: { url: checkout.url } };
}

export async function handleCheckoutRequest(
  request: Request,
  environment: Record<string, string | undefined>,
  deps: CheckoutDeps,
): Promise<Response> {
  const headers = { "Cache-Control": "private, no-store" };
  const reply = (error: string, status: number) =>
    Response.json({ error }, { status, headers });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return reply("Request origin is not permitted.", 403);
  const limit = 2048;
  if (Number(request.headers.get("content-length")) > limit)
    return reply("Request is too large.", 413);
  let input: unknown;
  try {
    // Bound streamed bytes too: Content-Length can be absent or dishonest.
    const reader = request.body?.getReader();
    if (!reader) return reply("Invalid JSON.", 400);
    const decoder = new TextDecoder();
    let bytes = 0;
    let body = "";
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > limit) {
          await reader.cancel();
          return reply("Request is too large.", 413);
        }
        body += decoder.decode(chunk.value, { stream: true });
      }
      body += decoder.decode();
    } finally {
      reader.releaseLock();
    }
    input = JSON.parse(body);
  } catch {
    return reply("Invalid JSON.", 400);
  }
  try {
    const result = await prepareCheckout(
      input,
      environment,
      deps,
      new URL(request.url).origin,
    );
    return Response.json(result.body, { status: result.status, headers });
  } catch (failure) {
    console.error("[shop/checkout]", failure);
    return reply("Checkout could not be started. Your card has not been charged.", 502);
  }
}
