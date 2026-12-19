/**
 * Default model IDs for runtime call sites (issue #780).
 *
 * One place to change when a vendor retires a model. Do not pin a model ID
 * string at a call site; import from here. `lib/models/__tests__/
 * retired-model-ids.test.ts` fails the build if a retired ID comes back.
 *
 * Replacements follow each vendor's own deprecation page (checked 2026-12-14).
 * Price and routing upgrades beyond the vendor's recommended replacement
 * belong to the routing-matrix owner; see the PR notes on #780.
 */

/** Default Claude model (Anthropic Messages API ID). */
export const DEFAULT_CLAUDE_MODEL = "claude-sonnet-5-5";

/** Default fast, cheap Gemini model. Replaces the retired Gemini 2.5 Flash. */
export const DEFAULT_FAST_MODEL = "gemini-3.5-flash-lite";

/** Default Gemini flash model. Replaces the retired Gemini 2.0 Flash. */
export const DEFAULT_GEMINI_FLASH_MODEL = "gemini-3.6-flash";

/** Default Gemini "pro-tier" model. Replaces the retired Gemini 2.5 Pro. */
export const DEFAULT_GEMINI_PRO_MODEL = "gemini-3.8-flash";

/** Default Gemini image model (Nano Banana 2). */
export const DEFAULT_IMAGE_MODEL = "gemini-3.1-flash-image";

/** OpenAI replacements for the models shut down on 2026-12-11. */
export const DEFAULT_OPENAI_MINI_MODEL = "gpt-6.1-terra"; // replaces the retired mini model
export const DEFAULT_OPENAI_NANO_MODEL = "gpt-6-luna"; // replaces the retired nano model
export const DEFAULT_OPENAI_FLAGSHIP_MODEL = "gpt-6.2-sol"; // replaces the retired flagship and pro models

/** Gateway / OpenRouter-style slug for a bare Google model ID. */
export const googleSlug = (modelId: string): string => `google/${modelId}`;

/** Gateway slug for the default fast model (replaces the retired Gemini 2.5 Flash slug). */
export const DEFAULT_FAST_MODEL_SLUG = googleSlug(DEFAULT_FAST_MODEL);
