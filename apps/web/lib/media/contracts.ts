const ALLOWED_EMBED_ORIGINS = new Set([
  "https://www.youtube-nocookie.com",
  "https://player.vimeo.com",
  "https://iframe.videodelivery.net",
]);

const ALLOWED_SPEC_RE = /^[a-z0-9,=_-]{1,64}$/i;
const ALLOWED_NAME_RE = /^[a-z0-9._/-]{1,180}$/i;

/**
 * Validates that an external video embed URL points strictly to an allowlisted
 * privacy-enhanced video provider (`youtube-nocookie`, `vimeo`, or Cloudflare Stream).
 * Returns the normalized HTTPS URL or null (fail-closed).
 */
export function validateEmbedUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (!ALLOWED_EMBED_ORIGINS.has(parsed.origin)) return null;
  if (
    parsed.origin === "https://www.youtube-nocookie.com" &&
    !parsed.pathname.startsWith("/embed/")
  ) {
    return null;
  }
  if (
    parsed.origin === "https://player.vimeo.com" &&
    !parsed.pathname.startsWith("/video/")
  ) {
    return null;
  }
  if (parsed.username || parsed.password) return null;
  return parsed.toString();
}

/**
 * Builds a typed transform URL against the canonical Starlight DAM host
 * (`https://media.starlightintelligence.ai/t/:spec/:name`), failing closed to
 * `null` on unsafe spec, path traversal, or unsupported protocols (e.g. `ftp://localhost`).
 */
export function buildDamTransformUrl(
  spec: string,
  assetName: string,
  baseUrl = "https://media.starlightintelligence.ai",
): string | null {
  const cleanSpec = spec.trim();
  const cleanName = assetName.trim().replace(/^\/+/, "");
  if (!ALLOWED_SPEC_RE.test(cleanSpec) || !ALLOWED_NAME_RE.test(cleanName))
    return null;
  if (cleanName.includes("..")) return null;
  let origin: URL;
  try {
    origin = new URL(baseUrl);
  } catch {
    return null;
  }
  const isHttps = origin.protocol === "https:";
  const isLoopbackHttp =
    origin.protocol === "http:" &&
    (origin.hostname === "localhost" || origin.hostname === "127.0.0.1");
  if (!isHttps && !isLoopbackHttp) {
    return null;
  }
  return `${origin.origin}/t/${cleanSpec}/${cleanName}`;
}

/** Ensures every public media element carries non-empty descriptive alt text. */
export function validateAltText(alt: string | null | undefined): string | null {
  if (!alt || typeof alt !== "string") return null;
  const normalized = alt.trim();
  return normalized.length >= 4 ? normalized : null;
}

/** Checks explicit width/height positive integer bounds to prevent CLS. */
export function validateAspectRatio(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width > 0 &&
    height > 0
  );
}
