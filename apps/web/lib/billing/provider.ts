/**
 * Billing provider seam. Polar is the only live implementation; a second
 * merchant of record plugs in by implementing this interface and one webhook
 * route that verifies its signature, calls `mapEvent`, then `applyEvent`.
 *
 * Contract every provider honours:
 *   - `mapEvent` is pure, throws on anything it cannot fulfil (the webhook
 *     answers 503 and the provider retries) and never invents entitlements
 *   - ledger references are `<provider>:order:<id>` so a redelivered event is
 *     idempotent inside the database
 *   - credits move only through `grant` intents, plans only through `setPlan`,
 *     shop purchases only through `entitlement`
 */

import type { LedgerIntent, PolarEventLike } from "./polar";

export type { LedgerIntent };

export type BillingProviderId = "polar" | "stripe";

export interface ProviderCheckoutInput {
  sku: string;
  userId: string;
  email?: string | null;
  successUrl: string;
  /** Extra order metadata (workId, reservationId). Never price or product ids. */
  metadata?: Record<string, string>;
}

export interface BillingProvider {
  id: BillingProviderId;
  createCheckout(
    input: ProviderCheckoutInput,
  ): Promise<{ url: string; id: string }>;
  mapEvent(
    event: PolarEventLike,
    env?: Record<string, string | undefined>,
  ): LedgerIntent[];
}
