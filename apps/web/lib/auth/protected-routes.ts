/**
 * Page prefixes that require a signed-in session. Single source of truth for
 * proxy.ts (which redirects anonymous visitors to /auth/login) and for
 * app/sitemap.ts (which must never advertise a login-gated URL).
 */
export const PROTECTED_PREFIXES: string[] = [
  "/profile",
  "/onboarding",
  "/dashboard",
  "/settings",
  "/studio",
];

/** Same matching rule the proxy uses: exact match or a path-segment child. */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
