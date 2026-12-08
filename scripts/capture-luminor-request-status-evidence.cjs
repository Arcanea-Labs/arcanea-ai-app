const fs = require("node:fs");
const path = require("node:path");

// This is an evidence harness, not a dependency of the app. Run it with the
// pinned local build already serving, e.g.
//   EVIDENCE_BASE=http://127.0.0.1:3099 node scripts/capture-luminor-request-status-evidence.cjs
const playwrightCore =
  process.env.PLAYWRIGHT_CORE ||
  "C:/Users/frank/starlight/repos/gencreator.ai/node_modules/.pnpm/node_modules/playwright-core";
const axePath =
  process.env.AXE_CORE ||
  "C:/Users/frank/starlight/repos/gencreator.ai/node_modules/.pnpm/axe-core@4.11.3/node_modules/axe-core/axe.min.js";
const { chromium } = require(playwrightCore);
const axeSource = fs.readFileSync(axePath, "utf8");

const base = process.env.EVIDENCE_BASE || "http://127.0.0.1:3099";
const outDir = path.resolve(
  process.env.EVIDENCE_OUTPUT || "docs/evidence/luminor-request-status",
);
const widths = [375, 768, 1440];

async function axeScan(page, label) {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(
    async () =>
      // eslint-disable-next-line no-undef
      await window.axe.run(document, {
        resultTypes: ["violations"],
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      }),
  );
  return {
    label,
    violations: result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length,
      help: violation.help,
    })),
  };
}

async function navigationTiming(page) {
  return page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const paints = performance.getEntriesByType("paint");
    const paint = Object.fromEntries(
      paints.map((entry) => [entry.name, Math.round(entry.startTime)]),
    );
    return {
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
      firstPaintMs: paint["first-paint"] ?? null,
      firstContentfulPaintMs: paint["first-contentful-paint"] ?? null,
    };
  });
}

async function captureChat(browser, width, report) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(`${base}/chat`, {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page
    .getByLabel("Message input", { exact: true })
    .waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);

  report.timings[`chat-${width}`] = await navigationTiming(page);
  await page.screenshot({
    path: path.join(outDir, `chat-${width}.jpg`),
    type: "jpeg",
    quality: 80,
  });
  report.axe.push(await axeScan(page, `chat-${width}`));

  // The changed chat-area block is the waiting state, so capture that too.
  await page.route("**/api/ai/chat", async (route) => {
    // Hold the request so the submitted state is visible; the context aborts it.
    await new Promise((resolve) => setTimeout(resolve, 20000));
    try {
      await route.abort();
    } catch {
      // context already closed
    }
  });
  const input = page.getByLabel("Message input", { exact: true });
  await input.fill("Arrange the seven gates into a single scene");
  await input.press("Enter");
  await page.getByText("Waiting for a response").waitFor({ timeout: 15000 });
  await page.waitForTimeout(700);
  await page.screenshot({
    path: path.join(outDir, `chat-waiting-${width}.jpg`),
    type: "jpeg",
    quality: 80,
  });
  report.axe.push(await axeScan(page, `chat-waiting-${width}`));
  await context.close();
}

async function capturePalette(browser, width, report) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(`${base}/`, {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page.getByRole("main").first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);

  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", {
    name: "Command Palette",
    exact: true,
  });
  await dialog.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(outDir, `palette-${width}.jpg`),
    type: "jpeg",
    quality: 80,
  });
  report.axe.push(await axeScan(page, `palette-${width}`));

  // Low finding check: the controlled palette must close on its own shortcut
  // while focus is inside its input.
  await page.keyboard.press("Control+k");
  await dialog.waitFor({ state: "hidden", timeout: 5000 });
  report.paletteClosedOnSecondChord[width] = true;
  await context.close();
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const report = {
    base,
    generatedAt: new Date().toISOString(),
    widths,
    axe: [],
    timings: {},
    paletteClosedOnSecondChord: {},
  };
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of widths) {
      await captureChat(browser, width, report);
      await capturePalette(browser, width, report);
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(
    path.join(outDir, "evidence-results.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  for (const scan of report.axe) {
    const ids = scan.violations.map((v) => `${v.id}(${v.impact},${v.nodes})`);
    console.log(
      `axe ${scan.label}: ${scan.violations.length} violations ${ids.join(" ")}`,
    );
  }
  console.log("timings", JSON.stringify(report.timings));
  console.log(
    "palette closed on second chord",
    JSON.stringify(report.paletteClosedOnSecondChord),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
