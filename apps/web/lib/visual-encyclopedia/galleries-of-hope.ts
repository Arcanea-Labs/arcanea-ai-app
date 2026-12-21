import raw from "../../data/galleries-of-hope/collection.json";

export type HopeKind =
  | "Inhabitant"
  | "Robot"
  | "Morphmachine"
  | "Superhero"
  | "Animal"
  | "Companion"
  | "Cyborg";

export type HopeRarityId = "keystone" | "archive" | "folio";
export type HopeElement =
  | "Fire"
  | "Water"
  | "Earth"
  | "Wind"
  | "Void"
  | "Spirit";

/** Provenance record for one generated and human-approved image. */
export interface HopeAsset {
  url: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  masterSha256: string;
  generator: string;
  generatorVersion: string;
  promptSha256: string;
  generatedOn: string;
  deliveryState: "verified";
  reviewState: "release-approved";
  approval: {
    reviewer: string;
    authorizationRef: string;
    masterSha256: string;
    renditionSha256: string;
  };
}

export type HopeGenerationState = "prompt-only" | "generated";

export interface HopeKeystone {
  title: string;
  camera: string;
  alt: string;
  prompt: string;
  generationState?: HopeGenerationState;
  asset?: HopeAsset | null;
}

export interface HopeBiotope {
  id: string;
  name: string;
  element: HopeElement;
  hope: string;
  palette: [string, string, string];
  description: string;
  keystone: HopeKeystone;
}

/**
 * Commerce plug-in slot. The shop, payments and IP-model work attach here.
 * Nothing in this module sets a price or opens a sale.
 */
export interface HopeOffer {
  status: "not-for-sale";
  editionSize: number;
  sku: string | null;
  priceMinor: number | null;
  currency: string | null;
  licenseTierRef: string | null;
}

export interface HopeCharacter {
  id: string;
  slug: string;
  name: string;
  kind: HopeKind;
  biotopeId: string;
  hope: string;
  insecurity: string;
  story: string;
  storySeed: string;
  camera: string;
  palette: [string, string, string];
  rarity: Exclude<HopeRarityId, "keystone">;
  alt: string;
  prompt: string;
  generationState: HopeGenerationState;
  asset: HopeAsset | null;
}

export interface HopeRarityTier {
  id: HopeRarityId;
  label: string;
  editionSize: number;
  note: string;
}

export interface HopeCollection {
  schemaVersion: 1;
  id: "galleries-of-hope";
  title: string;
  subtitle: string;
  year: number;
  canonState: "proposal";
  visibility: "public-intent" | "public";
  releaseState: "draft-preview" | "published";
  createdOn: string;
  rights: string;
  collectionNote: string;
  styleLock: string;
  rarityTiers: HopeRarityTier[];
  provenanceFields: string[];
  biotopes: HopeBiotope[];
  characters: HopeCharacter[];
}

const source = raw as unknown as Omit<HopeCollection, "characters"> & {
  characters: Array<
    Omit<HopeCharacter, "generationState" | "asset"> &
      Partial<Pick<HopeCharacter, "generationState" | "asset">>
  >;
};

export const GALLERIES_OF_HOPE: HopeCollection = {
  ...source,
  characters: source.characters.map((c) => ({
    ...c,
    generationState: c.generationState ?? "prompt-only",
    asset: c.asset ?? null,
  })),
};

export const HOPE_BIOTOPE_BY_ID = new Map(
  GALLERIES_OF_HOPE.biotopes.map((b) => [b.id, b]),
);

export function hopeRarity(
  c: HopeCollection,
  id: HopeRarityId,
): HopeRarityTier {
  const tier = c.rarityTiers.find((t) => t.id === id);
  if (!tier) throw new Error(`Unknown rarity tier ${id}`);
  return tier;
}

/** Edition mark such as "1 of 10" for display and shop slot labelling. */
export function editionLabel(c: HopeCollection, id: HopeRarityId): string {
  const size = hopeRarity(c, id).editionSize;
  return size === 1 ? "1 of 1" : `Edition of ${size}`;
}

/** The exact prompt sent to a generator: shared style lock, then the subject. */
export function fullHopePrompt(c: HopeCollection, prompt: string): string {
  return `${c.styleLock}\n\n${prompt}`;
}

export function hopeOffer(c: HopeCollection, ch: HopeCharacter): HopeOffer {
  return {
    status: "not-for-sale",
    editionSize: hopeRarity(c, ch.rarity).editionSize,
    sku: null,
    priceMinor: null,
    currency: null,
    licenseTierRef: null,
  };
}

const HASH = /^[a-f0-9]{64}$/;

function validAsset(
  asset: HopeAsset | null | undefined,
  seen: Set<string>,
): boolean {
  if (!asset) return false;
  if (
    asset.deliveryState !== "verified" ||
    asset.reviewState !== "release-approved" ||
    !HASH.test(asset.sha256) ||
    !HASH.test(asset.masterSha256) ||
    !HASH.test(asset.promptSha256) ||
    seen.has(asset.sha256) ||
    !Number.isSafeInteger(asset.width) ||
    asset.width <= 0 ||
    !Number.isSafeInteger(asset.height) ||
    asset.height <= 0 ||
    !asset.generator.trim() ||
    !asset.approval?.reviewer.trim() ||
    !asset.approval.authorizationRef.trim() ||
    asset.approval.masterSha256 !== asset.masterSha256 ||
    asset.approval.renditionSha256 !== asset.sha256
  )
    return false;
  try {
    const url = new URL(asset.url);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash ||
      !/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname) ||
      url.pathname !== `/arcanea/galleries-of-hope/${asset.sha256}.webp`
    )
      return false;
  } catch {
    return false;
  }
  seen.add(asset.sha256);
  return true;
}

/** Structural integrity: counts, references and rarity. Independent of release. */
export function isHopeStructureValid(c: HopeCollection): boolean {
  if (c.id !== "galleries-of-hope" || c.canonState !== "proposal") return false;
  if (c.characters.length !== 12 || c.biotopes.length !== 6) return false;
  if (new Set(c.characters.map((x) => x.id)).size !== 12) return false;
  if (new Set(c.characters.map((x) => x.slug)).size !== 12) return false;
  const biotopes = new Set(c.biotopes.map((b) => b.id));
  if (biotopes.size !== 6) return false;
  const tiers = new Set(c.rarityTiers.map((t) => t.id));
  const perBiotope = new Map<string, number>();
  for (const ch of c.characters) {
    if (!biotopes.has(ch.biotopeId) || !tiers.has(ch.rarity)) return false;
    if (!ch.prompt.trim() || !ch.alt.trim() || !ch.story.trim()) return false;
    perBiotope.set(ch.biotopeId, (perBiotope.get(ch.biotopeId) ?? 0) + 1);
  }
  return (
    [...perBiotope.values()].every((n) => n === 2) && perBiotope.size === 6
  );
}

/**
 * Visibility gate. A published collection needs every generated image verified
 * and human-approved. A draft preview shows only outside production so the
 * team can review it on Vercel previews without anything leaking to arcanea.ai.
 */
export function isGalleriesOfHopeVisible(
  c: HopeCollection,
  deploymentEnv: string | undefined,
): boolean {
  if (!isHopeStructureValid(c)) return false;
  const seen = new Set<string>();
  const assets: Array<{
    state?: HopeGenerationState;
    asset?: HopeAsset | null;
  }> = [
    ...c.characters.map((x) => ({ state: x.generationState, asset: x.asset })),
    ...c.biotopes.map((b) => ({
      state: b.keystone.generationState,
      asset: b.keystone.asset,
    })),
  ];
  for (const item of assets) {
    if (item.state === "generated" || item.asset) {
      if (item.state !== "generated" || !validAsset(item.asset, seen))
        return false;
    }
  }
  if (c.releaseState === "published") return c.visibility === "public";
  return deploymentEnv !== "production";
}

export function filterHopeCharacters(
  list: HopeCharacter[],
  query: string,
  kind: HopeKind | "all",
): HopeCharacter[] {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/u).filter(Boolean);
  return list.filter(
    (ch) =>
      (kind === "all" || ch.kind === kind) &&
      terms.every((t) =>
        `${ch.name} ${ch.kind} ${ch.hope} ${ch.insecurity} ${ch.story}`
          .toLocaleLowerCase()
          .includes(t),
      ),
  );
}
