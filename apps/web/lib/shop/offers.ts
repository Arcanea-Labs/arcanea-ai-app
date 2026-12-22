/**
 * Shop offers: the server-side truth about what a paid order entitles a buyer
 * to. Pure and database-free so the webhook mapper and the checkout route
 * share one definition.
 *
 * Authority rules:
 *   - the cap, tier and licence references come from this file, never from
 *     checkout metadata a buyer could influence
 *   - the work id is validated against the catalog it claims to belong to
 *   - listing an offer here does not open a sale; release stays in
 *     `editionReleased` and the Galleries of Hope visibility gate
 */

import {
  GALLERIES_OF_HOPE,
  hopeRarity,
} from "@/lib/visual-encyclopedia/galleries-of-hope";

export type OfferKind = "kit" | "collection" | "numbered" | "auction";

export interface ShopOffer {
  sku: string;
  tier: string;
  kind: OfferKind;
  /** Hard edition size, or null for an unnumbered kit/collection. */
  cap: number | null;
  /** Whether an order issues a numbered certificate from the register. */
  numbered: boolean;
  /** Draft licence references (rights-manifest templates), counsel review pending. */
  licenseRefs: readonly string[];
  /** Environment variable holding the Polar product id for this offer. */
  polarProductEnv: string;
}

const PERSONAL = ["arcanea.personal.v0"] as const;
const CREATOR = ["arcanea.personal.v0"] as const;

export const SHOP_OFFERS: readonly ShopOffer[] = [
  { sku: "ARC-WORLD-001", tier: "kit", kind: "kit", cap: null, numbered: false, licenseRefs: CREATOR, polarProductEnv: "POLAR_PRODUCT_ARC_WORLD_001" },
  { sku: "ARC-WORLD-STUDIO-001", tier: "kit-studio", kind: "kit", cap: null, numbered: false, licenseRefs: ["arcanea.personal.v0"], polarProductEnv: "POLAR_PRODUCT_ARC_WORLD_STUDIO_001" },
  { sku: "ARC-COSMOS-001", tier: "collection", kind: "collection", cap: null, numbered: false, licenseRefs: PERSONAL, polarProductEnv: "POLAR_PRODUCT_ARC_COSMOS_001" },
  { sku: "ARC-COLLECTION-001", tier: "bundle", kind: "collection", cap: null, numbered: false, licenseRefs: PERSONAL, polarProductEnv: "POLAR_PRODUCT_ARC_COLLECTION_001" },
  { sku: "ARC-SOV-MASTER-001", tier: "master", kind: "collection", cap: null, numbered: false, licenseRefs: PERSONAL, polarProductEnv: "POLAR_PRODUCT_ARC_SOV_MASTER_001" },
  { sku: "ARC-SOV-PRINT-001", tier: "collector-print", kind: "numbered", cap: 25, numbered: true, licenseRefs: PERSONAL, polarProductEnv: "POLAR_PRODUCT_ARC_SOV_PRINT_001" },
  { sku: "ARC-SOV-LICENSE-001", tier: "commercial-license", kind: "kit", cap: null, numbered: false, licenseRefs: ["arcanea.commercial.v0"], polarProductEnv: "POLAR_PRODUCT_ARC_SOV_LICENSE_001" },
  { sku: "ARC-HOPE-FOLIO", tier: "folio", kind: "numbered", cap: 100, numbered: true, licenseRefs: [...PERSONAL, "arcanea.derivative-remix.v0"], polarProductEnv: "POLAR_PRODUCT_ARC_HOPE_FOLIO" },
  { sku: "ARC-HOPE-ARCHIVE", tier: "archive", kind: "numbered", cap: 10, numbered: true, licenseRefs: [...PERSONAL, "arcanea.derivative-remix.v0"], polarProductEnv: "POLAR_PRODUCT_ARC_HOPE_ARCHIVE" },
  { sku: "ARC-HOPE-KEYSTONE", tier: "keystone", kind: "auction", cap: 1, numbered: true, licenseRefs: [...PERSONAL, "arcanea.collaborative-ip.v0"], polarProductEnv: "POLAR_PRODUCT_ARC_HOPE_KEYSTONE" },
];

const BY_SKU = new Map(SHOP_OFFERS.map((o) => [o.sku, o]));

export function shopOfferForSku(sku: string | null | undefined): ShopOffer | null {
  return (sku && BY_SKU.get(sku)) || null;
}

export function isHopeSku(sku: string): boolean {
  return sku.startsWith("ARC-HOPE-");
}

/** The work ids a Hope tier may be sold against. Keystones are `key-<biotope>`. */
export function hopeWorkIds(sku: string): readonly string[] {
  const c = GALLERIES_OF_HOPE;
  if (sku === "ARC-HOPE-KEYSTONE") return c.biotopes.map((b) => `key-${b.id}`);
  const rarity = sku === "ARC-HOPE-ARCHIVE" ? "archive" : sku === "ARC-HOPE-FOLIO" ? "folio" : null;
  if (!rarity) return [];
  return c.characters.filter((ch) => ch.rarity === rarity).map((ch) => ch.id);
}

/**
 * Resolve an offer and verify the work it is sold against. Returns null for
 * anything unknown, so callers fail closed.
 */
export function resolveShopOffer(
  sku: string | null | undefined,
  workId: string | null | undefined,
): { offer: ShopOffer; workId: string } | null {
  const offer = shopOfferForSku(sku);
  if (!offer) return null;
  const work = workId ?? "";
  if (isHopeSku(offer.sku)) {
    if (!work || !hopeWorkIds(offer.sku).includes(work)) return null;
    // The tier's size is defined by the collection; refuse a drifted cap.
    const rarity = offer.sku === "ARC-HOPE-KEYSTONE" ? "keystone" : offer.tier;
    if (hopeRarity(GALLERIES_OF_HOPE, rarity as "keystone" | "archive" | "folio").editionSize !== offer.cap) return null;
    return { offer, workId: work };
  }
  if (work !== "") return null;
  return { offer, workId: "" };
}

/** Reverse lookup used by the webhook: Polar product id to shop SKU. */
export function shopSkuForPolarProduct(
  productId: string | null | undefined,
  env: Record<string, string | undefined> = process.env,
): string | null {
  if (!productId) return null;
  for (const offer of SHOP_OFFERS) {
    if (env[offer.polarProductEnv]?.trim() === productId) return offer.sku;
  }
  return null;
}

export function shopProductForSku(
  sku: string,
  env: Record<string, string | undefined> = process.env,
): string | null {
  const offer = shopOfferForSku(sku);
  return (offer && env[offer.polarProductEnv]?.trim()) || null;
}
