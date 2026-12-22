/**
 * Galleries of Hope commerce. Reads the collection from its own module and
 * never copies it. A work is sellable only when every gate below passes; the
 * gate lives in source so an environment variable cannot open a sale.
 */

import {
  GALLERIES_OF_HOPE,
  isGalleriesOfHopeVisible,
  hopeRarity,
  type HopeCharacter,
  type HopeCollection,
  type HopeBiotope,
} from "@/lib/visual-encyclopedia/galleries-of-hope";
import { shopOfferForSku, type ShopOffer } from "./offers";

/**
 * Sale authority for Galleries of Hope. Flip these in a reviewed commit only
 * after Frank approves the artwork, counsel clears the licence wording and the
 * payment rail can take money. Until then every work answers "not-for-sale".
 */
export const HOPE_SALE_GATE = {
  merchantApproved: false,
  priceApproved: false,
  rightsApproved: false,
  termsApproved: false,
  fulfillmentVerified: false,
} as const;

/** Prices in euro cents. Provisional until priceApproved. */
export const HOPE_TIER_PRICING = {
  folio: { sku: "ARC-HOPE-FOLIO", priceMinor: 14_900, mode: "checkout" },
  archive: { sku: "ARC-HOPE-ARCHIVE", priceMinor: 149_000, mode: "checkout" },
  // One-of-one: sold by reserve auction, never by a buy button.
  keystone: { sku: "ARC-HOPE-KEYSTONE", priceMinor: 750_000, mode: "auction" },
} as const;

export type HopeSaleState =
  | "not-for-sale"
  | "checkout"
  | "auction";

export interface HopeShopOffer {
  workId: string;
  sku: string;
  tier: keyof typeof HOPE_TIER_PRICING;
  editionSize: number;
  priceMinor: number;
  currency: "EUR";
  saleState: HopeSaleState;
  offer: ShopOffer;
  /** Why the work is not for sale, for the operator checklist. */
  blockers: string[];
}

function gateBlockers(
  c: HopeCollection,
  deploymentEnv: string | undefined,
  hasAsset: boolean,
): string[] {
  const out: string[] = [];
  if (!isGalleriesOfHopeVisible(c, deploymentEnv)) out.push("collection hidden");
  if (c.releaseState !== "published") out.push("collection not published");
  if (!hasAsset) out.push("no verified artwork");
  for (const [key, ok] of Object.entries(HOPE_SALE_GATE))
    if (!ok) out.push(key);
  return out;
}

function build(
  c: HopeCollection,
  workId: string,
  tier: keyof typeof HOPE_TIER_PRICING,
  hasAsset: boolean,
  deploymentEnv: string | undefined,
): HopeShopOffer {
  const pricing = HOPE_TIER_PRICING[tier];
  const offer = shopOfferForSku(pricing.sku)!;
  const blockers = gateBlockers(c, deploymentEnv, hasAsset);
  return {
    workId,
    sku: pricing.sku,
    tier,
    editionSize: hopeRarity(c, tier).editionSize,
    priceMinor: pricing.priceMinor,
    currency: "EUR",
    saleState: blockers.length ? "not-for-sale" : pricing.mode,
    offer,
    blockers,
  };
}

export function hopeCharacterOffer(
  ch: HopeCharacter,
  c: HopeCollection = GALLERIES_OF_HOPE,
  deploymentEnv: string | undefined = process.env.VERCEL_ENV,
): HopeShopOffer {
  return build(c, ch.id, ch.rarity, Boolean(ch.asset), deploymentEnv);
}

export function hopeKeystoneOffer(
  b: HopeBiotope,
  c: HopeCollection = GALLERIES_OF_HOPE,
  deploymentEnv: string | undefined = process.env.VERCEL_ENV,
): HopeShopOffer {
  return build(c, `key-${b.id}`, "keystone", Boolean(b.keystone.asset), deploymentEnv);
}

/** Look up any Hope work id (goh-NN or key-<biotope>) for the checkout route. */
export function hopeOfferForWork(
  workId: string,
  c: HopeCollection = GALLERIES_OF_HOPE,
  deploymentEnv: string | undefined = process.env.VERCEL_ENV,
): HopeShopOffer | null {
  const ch = c.characters.find((x) => x.id === workId);
  if (ch) return hopeCharacterOffer(ch, c, deploymentEnv);
  const b = c.biotopes.find((x) => `key-${x.id}` === workId);
  return b ? hopeKeystoneOffer(b, c, deploymentEnv) : null;
}

export function hopeSalesReadiness(
  c: HopeCollection = GALLERIES_OF_HOPE,
  deploymentEnv: string | undefined = process.env.VERCEL_ENV,
) {
  const offers = [
    ...c.characters.map((ch) => hopeCharacterOffer(ch, c, deploymentEnv)),
    ...c.biotopes.map((b) => hopeKeystoneOffer(b, c, deploymentEnv)),
  ];
  return {
    works: offers.length,
    sellable: offers.filter((o) => o.saleState !== "not-for-sale").length,
    blockers: [...new Set(offers.flatMap((o) => o.blockers))],
    /** Gross list value if every numbered edition sold out at these prices. */
    sellOutCeilingMinor: offers.reduce(
      (n, o) => n + o.priceMinor * o.editionSize,
      0,
    ),
  };
}
