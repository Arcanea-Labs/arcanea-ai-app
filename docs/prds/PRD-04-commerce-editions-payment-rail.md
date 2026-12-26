# PRD-04: Commerce, Collector Editions (`/shop`) & Payment Rail Unblock

- **Milestone:** Q1-2027 · M2 (`#4`)
- **Owner Role:** Founder (Gate Owner) + Monetization PM + Security Engineer
- **Status:** **BLOCKED ON HUMAN GATE (Payment Rail Choice)** — 0/27 estate domains accept live checkout today (`TRUTH.md` §5).

## 1. User Job

As a creator or collector, I want to buy a verified Arcanea digital edition, credit pack, or Pro subscription (with EU VAT invoice included), receive my entitlement/download immediately, and manage/cancel self-serve — with zero dead checkout buttons or duplicate charges.

## 2. Verified Current State (2026-12-24)

- **Polar denied the `arcanea` organization** (`#859` on hold).
- **Lemon Squeezy closes permanently March 31, 2027** (new sign-ups closed Nov 16, 2026) — ruled out.
- **Gumroad storefront (`frankx.gumroad.com`) returns 404** (account deleted).
- **Whop** reported ready (unverified; requires live €1 test + NL SEPA payout confirmation).
- **Stripe** frozen per `TRUTH.md §5a.6`; legacy `/api/stripe/webhook` carries unfixed idempotency/metadata risks (`#720`).
- **Shop (`apps/web/lib/shop/catalog.ts`):** all 7 SKUs (€29–€490) sit in `previewRelease` (`merchantApproved: false`).
- **Open billing PRs/issues:** `#856` (30-day refund policy legal), `#860` (subscription/credit pricing), `#864` (shop entitlements/certificates), `#754`–`#760` (Genesis collector release), `#511`/`#529` (atomic debit + auto-refund), `#722` (`viewer.v1`).

## 3. Recommended Rail Sequence (NL _Eenmanszaak_)

1. **Immediate Cashflow (Week 1) — Whop:** List **1 digital Collector Edition** first (e.g., _Chronicles of Arcanea_ + art/audio pack, zero physical shipping logistics) after verifying a real €1 settlement to NL IBAN with Whop EU VAT MoR (+2%).
2. **Primary SaaS Rail (Week 2) — Paddle:** Apply strictly framed around **Arcanea Author Studio (`.docx` manuscript + story-bible SaaS)** with clean ToS/AUP and copyright moderation policy (`5% + $0.50` MoR, EU VAT OSS handled).
3. **Long-Term Margin (Week 3–4) — Stripe Managed Payments:** Resolve `TRUTH.md §5a.6` freeze to unlock Stripe-native MoR (~5.0% + €0.25 EEA) or Stripe + Tax.

## 4. Non-Goals

- Running two live primary checkout rails simultaneously.
- Physical giclée print fulfillment before digital checkout succeeds.
- On-chain/NFT/token minting (`#759` stays offline research only).
- Building new checkout on Polar or Lemon Squeezy.

## 5. Technical Contract & Failure Behavior

- Source-code approval flag (`release: "released"`) plus valid merchant env vars are both required before checkout opens (env vars alone fail closed with `503`).
- Webhook signature verified over raw body; missing ID → `400`, invalid signature → `403`, DB failure → `503` for safe retry.
- Atomic, idempotent credit grant (`order.paid`) and **atomic debit + automatic refund on provider failure** (`#511`, `#529`).
- Legacy `/api/stripe/checkout` remains fail-closed (`503`) until explicitly migrated and hardened (`#720`).
- Signed download URLs verify purchaser entitlement (`403` for non-buyers).

## 6. Acceptance Criteria (Stranger-Verifiable)

- [ ] One real €1 (or sandbox) end-to-end purchase settles to NL IBAN / verified payout dashboard.
- [ ] Duplicate webhook replay grants entitlement/credits **exactly once**.
- [ ] Forced provider `500` during credit-backed generation refunds **100%** of debited credits.
- [ ] Non-buyer requesting signed edition download receives `403`; buyer receives SHA-256-matching file across reload.
- [ ] Refund policy (`/refund`, `#856`) linked clearly beside every checkout CTA.

## 7. Telemetry & Kill Criteria

- **North Star:** First Verified Real-Money Settlement + 100% Automated Provider-Failure Refund Rate.
- **Kill Criterion:** Any ledger mismatch, duplicate grant, or unauthorized download flips kill switch (`ARCANEA_BILLING_ENABLED=false`) immediately until fixed with regression test.

## 8. Hard Human Gates (Doctrine 0 — Money Fails Closed)

- Frank picks primary rail (Whop → Paddle / Stripe Managed Payments).
- Frank approves exact EUR prices, written license/rights, and file manifest for Collector Edition #1 (`#755`, `#756`).
- Frank reviews & merges `FRANK_PATHS` PRs (`#856`, `#860`, `#864`, `#720`).
