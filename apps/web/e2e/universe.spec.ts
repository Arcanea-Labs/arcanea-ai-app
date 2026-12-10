/**
 * Public universe experience: route, journey, canon-honesty and layout checks.
 *
 * Runs against a real server, unlike the harness-HTML smoke tests:
 *   pnpm --dir apps/web build && pnpm --dir apps/web start &
 *   PLAYWRIGHT_NO_WEB_SERVER=1 pnpm --dir apps/web exec playwright test e2e/universe.spec.ts
 */
import { expect, test, type Page } from "@playwright/test";

const GATE_SLUGS = [
  "foundation",
  "flow",
  "fire",
  "heart",
  "voice",
  "sight",
  "crown",
  "starweave",
  "unity",
  "source",
];
const GODBEAST_SLUGS = [
  "kaelith",
  "veloura",
  "draconis",
  "laeylinn",
  "otome",
  "yumiko",
  "sol",
  "vaelith",
  "kyuro",
  "source",
];
const ROUTES = [
  "/",
  "/explore",
  "/play",
  "/play/gate-trials",
  "/become",
  "/sanctuaries",
  ...GATE_SLUGS.map((slug) => `/lore/gates/${slug}`),
  ...GODBEAST_SLUGS.map((slug) => `/lore/godbeasts/${slug}`),
];
const WIDTHS = [375, 768, 1440];

// Not defects of the pages under test: Vercel Analytics and Speed Insights
// scripts only exist on Vercel, and remote art lives on a blob store that a
// sandboxed runner may not reach.
const ignorable = (text: string) =>
  /_vercel\/(speed-insights|insights)|Refused to execute script|blob\.vercel-storage|favicon/i.test(text) ||
  /Failed to load resource/i.test(text);

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !ignorable(message.text())) {
      errors.push(message.text());
    }
  });
  return errors;
}

test.describe("universe routes", () => {
  for (const route of ROUTES) {
    test(`${route} renders with one h1, a title and a canonical link`, async ({ page }) => {
      const errors = watchErrors(page);
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect((await page.title()).length).toBeGreaterThan(5);
      if (route !== "/") {
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      }
      await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
      expect(errors).toEqual([]);
    });
  }
});

test.describe("layout", () => {
  for (const width of WIDTHS) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ["/", "/explore", "/play", "/play/gate-trials", "/become", "/sanctuaries", "/lore/gates/flow", "/lore/godbeasts/sol"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe("canon honesty", () => {
  test("no public page prints a frequency", async ({ page }) => {
    for (const route of ["/", "/explore", "/play", "/play/gate-trials", "/become", ...GATE_SLUGS.map((s) => `/lore/gates/${s}`), ...GODBEAST_SLUGS.map((s) => `/lore/godbeasts/${s}`)]) {
      await page.goto(route);
      const text = await page.locator("body").innerText();
      expect(text, route).not.toMatch(/\b\d{3,4}\s?Hz\b/);
    }
  });

  test("Gate and Godbeast pages state that appearance and form are open", async ({ page }) => {
    await page.goto("/lore/gates/fire");
    await expect(page.getByText(/has not fixed what Draconia looks like/)).toBeVisible();
    await page.goto("/lore/godbeasts/sol");
    await expect(page.getByText(/has not decided what Sol looks like/)).toBeVisible();
  });

  test("the Source Gate has no trial question", async ({ page }) => {
    await page.goto("/lore/gates/source");
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(
      page.getByText("The Source Gate does not test. It receives, or it refuses.", { exact: true }),
    ).toBeVisible();
  });

  test("canon.json carries ten Gates, marks identity open and omits frequencies", async ({ request }) => {
    const response = await request.get("/lore/canon.json");
    expect(response.status()).toBe(200);
    const raw = await response.text();
    expect(raw).not.toMatch(/\bHz\b/);
    const canon = JSON.parse(raw);
    expect(canon.gates).toHaveLength(10);
    for (const gate of canon.gates) {
      expect(gate.guardian.physicalIdentity).toBe("open");
      expect(gate.godbeast.form).toBe("pending");
    }
    const held = canon.worlds.filter((world: { description: unknown }) => world.description === null);
    expect(held.length).toBeGreaterThan(0);
  });

  test("sanctuaries are labelled experimental and disclose AI-generated media", async ({ page }) => {
    // Wait for the streamed copy to swap in, so only the live badge remains.
    await page.goto("/sanctuaries", { waitUntil: "networkidle" });
    await expect(page.getByText("Experimental setting, not locked canon")).toHaveCount(1);
    await expect(page.getByText("Experimental setting, not locked canon")).toBeVisible();
    await expect(page.locator('[data-ai-generated="true"]')).toBeVisible();
  });
});

test.describe("journeys", () => {
  test("home offers the four journeys and a first action that lands on the first Gate", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Four ways in" });
    for (const verb of ["Explore", "Create", "Become", "Play"]) {
      await expect(nav.getByRole("link", { name: new RegExp(`^${verb}`) })).toBeVisible();
    }
    await page.getByRole("link", { name: "Begin at the first Gate" }).click();
    await expect(page).toHaveURL(/\/lore\/gates\/foundation$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Foundation Gate");
  });

  test("every internal link in the four journey blocks resolves", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#journeys-title ~ div a[href^='/'], section[aria-labelledby='doors-title'] a[href^='/']")
      .evaluateAll((links) => [...new Set(links.map((link) => (link as HTMLAnchorElement).getAttribute("href")!))]);
    expect(hrefs.length).toBeGreaterThan(8);
    for (const href of hrefs) {
      const response = await request.get(href.split("#")[0]);
      expect(response.status(), href).toBeLessThan(400);
    }
  });

  test("Gate Trials: hold, yield, finish and read the result", async ({ page }) => {
    await page.goto("/play/gate-trials");
    for (let step = 0; step < 9; step++) {
      await page.getByRole("button", { name: /^(Hold|Yield)/ }).nth(step % 2).click();
      await expect(page.getByRole("button", { name: /^(Next Gate|See your result)$/ })).toBeFocused();
      await page.getByRole("button", { name: /^(Next Gate|See your result)$/ }).click();
    }
    await expect(page.getByRole("heading", { name: /You held \d of 9 Gates\./ })).toBeFocused();
    await expect(page.getByText("The Source Gate does not test. It receives, or it refuses.")).toBeVisible();
  });

  test("Gate Trials: answers cannot be changed after choosing", async ({ page }) => {
    await page.goto("/play/gate-trials");
    await page.getByRole("button", { name: /^Hold/ }).click();
    await expect(page.getByRole("button", { name: /^Hold/ })).toBeDisabled();
    await expect(page.getByRole("button", { name: /^Yield/ })).toBeDisabled();
  });

  test("keyboard: the first Gate trial is operable without a pointer", async ({ page }) => {
    await page.goto("/play/gate-trials");
    const hold = page.getByRole("button", { name: /^Hold/ });
    await hold.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Next Gate" })).toBeFocused();
  });
});

test.describe("motion", () => {
  test("the hero ring drifts normally and holds still under reduced motion", async ({ browser }) => {
    const animationName = async (reducedMotion: "reduce" | "no-preference") => {
      const context = await browser.newContext({ reducedMotion, viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto("/");
      const name = await page.evaluate(() => {
        const group = document.querySelector('svg[aria-hidden="true"] g g');
        return group ? getComputedStyle(group).animationName : "missing";
      });
      await context.close();
      return name;
    };
    expect(await animationName("no-preference")).not.toBe("none");
    expect(await animationName("reduce")).toBe("none");
  });
});

test.describe("structured data", () => {
  test("Gate pages publish a BreadcrumbList and the home page a WebSite", async ({ page }) => {
    // The root layout emits its own JSON-LD first, so read every block.
    const allLd = async () =>
      (await page.locator('script[type="application/ld+json"]').allInnerTexts()).map((text) => JSON.parse(text));
    await page.goto("/lore/gates/heart");
    expect(JSON.stringify(await allLd())).toContain("BreadcrumbList");
    await page.goto("/");
    expect(JSON.stringify(await allLd())).toContain('"WebSite"');
  });
});
