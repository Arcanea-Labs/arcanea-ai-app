import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACTION_COSTS,
  CREDIT_PACKS,
  PLANS,
  WELCOME_CREDITS,
  formatEuro,
} from "../catalog";
import {
  CANON_ELEMENTS,
  buildWorldSeedSpec,
  estimateMonthlyPlan,
  normalizeCanonElement,
} from "../world-seed-engine";

test("estimateMonthlyPlan recommends Spark when byokOnly or zero usage", () => {
  const zero = estimateMonthlyPlan({});
  assert.equal(zero.totalCredits, 0);
  assert.equal(zero.recommendedPlan.id, "spark");
  assert.equal(zero.formattedMonthlyTotal, formatEuro(0));

  const byok = estimateMonthlyPlan({
    byokOnly: true,
    frontierChats: 100,
    premiumImages: 50,
  });
  assert.equal(byok.totalCredits, 0);
  assert.equal(byok.recommendedPlan.id, "spark");
  assert.equal(byok.topUpPacks.length, 0);
});

test("estimateMonthlyPlan boundaries align with Creator and Studio catalog tiers", () => {
  const creator = PLANS.find((p) => p.id === "creator")!;
  const studio = PLANS.find((p) => p.id === "studio")!;
  const stdImageCost = ACTION_COSTS.find(
    (a) => a.id === "image.standard",
  )!.credits;

  const fitsCreator = estimateMonthlyPlan({
    standardImages: Math.floor(creator.monthlyCredits / stdImageCost),
  });
  assert.equal(fitsCreator.recommendedPlan.id, "creator");
  assert.equal(fitsCreator.estimatedMonthlyCents, creator.priceCents);
  assert.equal(fitsCreator.deficitCredits, 0);

  const needsStudio = estimateMonthlyPlan({
    standardImages: Math.floor(creator.monthlyCredits / stdImageCost) + 1,
  });
  assert.equal(needsStudio.recommendedPlan.id, "studio");
  assert.equal(needsStudio.estimatedMonthlyCents, studio.priceCents);
});

test("estimateMonthlyPlan solves top-up packs above Studio monthly credits and clamps invalid inputs", () => {
  const studio = PLANS.find((p) => p.id === "studio")!;
  const videoCost = ACTION_COSTS.find((a) => a.id === "video.clip")!.credits;
  const highUsage = estimateMonthlyPlan({
    videoClips: Math.ceil((studio.monthlyCredits + 400) / videoCost),
    frontierChats: -12,
    standardImages: Number.NaN,
  });

  assert.equal(highUsage.recommendedPlan.id, "studio");
  assert.ok(highUsage.deficitCredits > 0);
  assert.ok(highUsage.topUpPacks.length >= 1);
  const topUpCredits = highUsage.topUpPacks.reduce(
    (sum, item) => sum + item.pack.credits * item.quantity,
    0,
  );
  assert.ok(topUpCredits >= highUsage.deficitCredits);
  const expectedTopUpCents = highUsage.topUpPacks.reduce(
    (sum, item) => sum + item.pack.priceCents * item.quantity,
    0,
  );
  assert.equal(
    highUsage.estimatedMonthlyCents,
    studio.priceCents + expectedTopUpCents,
  );
  assert.ok(CREDIT_PACKS.length > 0);
});

test("estimateMonthlyPlan keeps welcome-credit volumes on Spark free tier", () => {
  const trial = estimateMonthlyPlan({ standardImages: 2 });
  assert.ok(trial.totalCredits <= WELCOME_CREDITS);
  assert.equal(trial.withinWelcomeTrial, true);
  assert.equal(trial.recommendedPlan.id, "spark");
  assert.equal(trial.deficitCredits, 0);
  assert.equal(trial.topUpPacks.length, 0);
  assert.equal(trial.estimatedMonthlyCents, 0);
});

test("buildWorldSeedSpec enforces locked Five Elements and exports valid Markdown + JSON", () => {
  assert.deepEqual(
    CANON_ELEMENTS.map((e) => e.id),
    ["Fire", "Water", "Earth", "Wind", "Void"],
  );
  // Corrupted Shadow or unknown values fall back to Void (balanced by Spirit).
  assert.equal(normalizeCanonElement("Shadow").id, "Void");
  assert.equal(normalizeCanonElement("fire").id, "Fire");

  const seed = buildWorldSeedSpec({
    title: "Cinder Harbor",
    premise: "Dockwrights barter embers harvested beneath sunken sea gates.",
    element: "Fire",
    medium: "game",
  });

  assert.equal(seed.schema, "arcanea.world_seed.v1");
  assert.equal(seed.worldName, "Cinder Harbor");
  assert.equal(seed.element, "Fire");
  assert.equal(seed.anchors.length, 3);
  assert.equal(seed.starterPrompts.length, 3);
  assert.ok(seed.markdown.includes("# Cinder Harbor"));

  const parsed = JSON.parse(seed.json);
  assert.equal(parsed.worldName, "Cinder Harbor");
  assert.equal(parsed.element, "Fire");
});
