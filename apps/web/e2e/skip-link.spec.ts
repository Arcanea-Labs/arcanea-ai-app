import { test, expect } from "@playwright/test";

// Runs against a real server, e.g.
//   pnpm --filter @arcanea/web build && pnpm --filter @arcanea/web start
//   PLAYWRIGHT_NO_WEB_SERVER=1 PLAYWRIGHT_BASE_URL=http://localhost:3001 \
//     pnpm --filter @arcanea/web exec playwright test e2e/skip-link.spec.ts
//
// app/layout.tsx owns the single <main id="main-content" tabIndex={-1}>.
// HTML allows one non-hidden <main>, and it may not sit inside another landmark.
const ROUTES = [
  "/",
  "/pricing",
  "/terms",
  "/models",
  "/faq",
  "/library/book-of-arcanea",
];

for (const route of ROUTES) {
  test(`${route}: exactly one <main>; skip link moves focus into it`, async ({
    page,
  }) => {
    // "load" so streamed segments are swapped in and React has hydrated;
    // a pre-hydration Tab/Enter races the client re-render.
    await page.goto(route, { waitUntil: "load" });
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator('[id="main-content"]')).toHaveCount(1);

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    await page.keyboard.press("Tab");
    await expect
      .poll(() =>
        page.evaluate(
          () => !!document.activeElement?.closest("main#main-content"),
        ),
      )
      .toBe(true);
  });
}

test("/library/book-of-arcanea: its own skip link lands on the book text", async ({
  page,
}) => {
  await page.goto("/library/book-of-arcanea", { waitUntil: "load" });
  // The article streams in: until React swaps the hidden segment into place,
  // #book-content briefly exists twice. Wait for the settled DOM.
  await expect(page.locator("#book-content")).toHaveCount(1);
  const skip = page.getByRole("link", { name: "Skip to content", exact: true });
  await skip.focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(() =>
      page.evaluate(() => {
        const el = document.activeElement;
        return el?.id === "book-content" && !!el.closest("main#main-content");
      }),
    )
    .toBe(true);
});
