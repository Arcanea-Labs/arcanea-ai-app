import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  DEFAULT_GEMINI_FLASH_MODEL,
  DEFAULT_OPENROUTER_GEMINI_FLASH_MODEL,
  GATEWAY_MODELS,
} from "../catalog";
import { CURATED_MODELS } from "../models";

const RETIRED_IDS = [
  "gemini-2.0-flash",
  "gemini-3.1-flash-image-preview",
  "gemini-3-pro-image-preview",
  "claude-sonnet-4-5",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.5-flash-image-preview",
];

const RUNTIME_FILES = [
  "app/api/create/route.ts",
  "app/api/living-lore/encounter/route.ts",
  "app/api/worlds/generate-image/route.ts",
  "lib/agents/marketplace/executor.ts",
  "lib/ai-core.ts",
  "lib/ai-core/index.ts",
  "lib/pages/format.ts",
  "lib/worlds/world-service.ts",
  "components/imagine/PromptInput.tsx",
  "lib/models/registry.ts",
  "lib/types/ai.ts",
  "app/api/ai/chat/route.ts",
  "app/api/forge/luminor/route.ts",
  "lib/ai/research.ts",
  "lib/gateway/catalog.ts",
  "lib/gateway/models.ts",
  "lib/imagine/generate.ts",
  "lib/prompt-books/context-engine.ts",
  "components/imagine/ImageModelSelector.tsx",
  "components/prompt-books/context/ContextPanel.tsx",
  "components/prompt-books/context/ModelSelector.tsx",
];

describe("retiring model guard (#780)", () => {
  it("exports active Gemini defaults in gateway catalog", () => {
    assert.equal(DEFAULT_GEMINI_FLASH_MODEL, "gemini-3.8-flash");
    assert.equal(
      DEFAULT_OPENROUTER_GEMINI_FLASH_MODEL,
      "google/gemini-3.8-flash",
    );
    assert.equal(
      GATEWAY_MODELS["arcanea-gemini-flash"].modelId,
      DEFAULT_GEMINI_FLASH_MODEL,
    );
  });

  it("contains zero retired model IDs in gateway and curated catalogs", () => {
    for (const model of Object.values(GATEWAY_MODELS)) {
      for (const retired of RETIRED_IDS) {
        assert.ok(
          !model.modelId.includes(retired),
          `GATEWAY_MODELS contains retired ID ${retired}: ${model.modelId}`,
        );
      }
    }
    for (const model of CURATED_MODELS) {
      for (const retired of RETIRED_IDS) {
        assert.ok(
          !model.providerModelId.includes(retired),
          `CURATED_MODELS contains retired ID ${retired}: ${model.providerModelId}`,
        );
      }
    }
  });

  it("contains zero retired model IDs in active runtime files", () => {
    const webRoot = resolve(import.meta.dirname, "../../..");
    for (const rel of RUNTIME_FILES) {
      const content = readFileSync(resolve(webRoot, rel), "utf8");
      for (const retired of RETIRED_IDS) {
        assert.ok(
          !content.includes(retired),
          `${rel} still references retired model ID ${retired}`,
        );
      }
    }
  });
});
