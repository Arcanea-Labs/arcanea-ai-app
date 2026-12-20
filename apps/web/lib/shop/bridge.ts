import {
  GALLERIES_OF_HOPE,
  hopeRarity,
  type HopeOffer,
} from "../visual-encyclopedia/galleries-of-hope";
import type { EditionRelease } from "./catalog";
import cycle from "../../data/galleries-of-hope/bridge.json";
import assets from "../../data/galleries-of-hope/bridge-assets.json";
import captions from "../../data/galleries-of-hope/bridge-film.json";

// Internal preview catalogue. Deliberately absent from published SHOP_EDITIONS.
// A real release needs inventory, signed fulfillment and separate merchant review.
const release: EditionRelease = {
  state: "preview",
  merchantApproved: false,
  priceApproved: false,
  rightsApproved: false,
  termsApproved: false,
  fulfillmentVerified: false,
  approvedCheckoutPath: null,
};
const works = cycle.works.map((work) => {
  const asset = assets.find((item) => item.id === work.id);
  if (!asset || !["folio", "archive"].includes(work.tier))
    throw new Error("Missing plate or invalid tier");
  const tier = hopeRarity(
    GALLERIES_OF_HOPE,
    work.tier === "folio" ? "folio" : "archive",
  );
  const id = "GOH-BR-2126-" + work.id;
  const offer: HopeOffer = {
    status: "not-for-sale",
    editionSize: tier.editionSize,
    sku: id + "-" + tier.id.toUpperCase(),
    priceMinor: null,
    currency: null,
    licenseTierRef: null,
  };
  return {
    ...work,
    accession: id,
    tier: tier.label,
    offer,
    asset,
    release,
    collection: cycle.rooms[work.room].name,
    serial: null,
    checkout: {
      provider: "stripe",
      mode: "payment",
      quantity: 1,
      enabled: false,
      session: null,
    },
    canonState: "proposal",
    storyRevision: "1.0",
    author: "Arcanea · Creative direction by Frank Riemer",
    assistance:
      "Writing and realization with OpenAI ChatGPT. Image model revision unavailable.",
    rights:
      "Review copy only. Proposed personal display of a numbered file and private story writing. No copyright transfer, character ownership, commercial reuse, public adaptation or authority over official canon. Terms pending.",
    package: [
      "Original digital image",
      "Story and viewing notes",
      "Provenance and file checksums",
      "Personal story prompts",
      "Proposed licence",
      "Numbered certificate after verified payment",
    ],
  };
});
export const bridge = { ...cycle, works, captions };

// Server-side preview. No card data, adapter, session URL, stock issue or paid event.
export function previewBridgeCheckout(sku: string) {
  const item = works.find((w) => w.offer.sku === sku);
  return item
    ? {
        status: 503,
        code: "edition_unavailable",
        sku,
        ...item.checkout,
        serial: null,
      }
    : { status: 404, code: "not_found" };
}
