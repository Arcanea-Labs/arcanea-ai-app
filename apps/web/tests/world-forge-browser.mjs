import { expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
export async function verifyGuildJourney(browser, output) {
  const folder = output + "/world-forge";
  await mkdir(folder, { recursive: true });

  const failures = [];
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({
      viewport: {
        width,
        height: width === 390 ? 844 : width === 768 ? 1024 : 900,
      },
      hasTouch: width === 390,
      isMobile: width === 390,
      reducedMotion: width === 768 ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message.slice(0, 200)));
    page.setDefaultTimeout(9000);
    const main = page.locator("main#main-content");
    const button = (name) => main.getByRole("button", { name, exact: true });
    const capture = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: folder + "/" + name + "-" + width + ".png",
        animations: "disabled",
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
        "page overflows",
      );
    };
    try {
      await page.goto("http://127.0.0.1:3001/", {
        waitUntil: "domcontentloaded",
      });
      await expect(main.getByRole("heading", { level: 1 })).toContainText(
        "Build worlds",
      );
      await expect
        .poll(() =>
          main
            .locator("img")
            .first()
            .evaluate((el) => el.naturalWidth),
        )
        .toBeGreaterThan(0);
      await capture("home");
      // The public Guild entrance uses the same waitlist as the community.
      // No email is submitted to a real service.
      await page.route("**/api/waitlist", async (route) => {
        await route.fulfill({ status: 503, json: { success: false } });
      });
      await main
        .getByLabel("Email for Guild updates")
        .fill("reader@example.invalid");
      await button("Join the list").click();
      await expect(
        main.getByRole("status").filter({ hasText: "Couldn’t save" }),
      ).toBeVisible();
      await expect(main.getByLabel("Email for Guild updates")).toHaveValue(
        "reader@example.invalid",
      );
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      const next = button("Next landscape");
      await next.focus();
      await expect(next).toBeFocused();
      if (width === 390) await next.tap();
      else await page.keyboard.press("Enter");
      await expect(
        main.getByText("The Storm Orchard", { exact: false }).first(),
      ).toBeVisible();
      await button("Previous landscape").click();
      await button("Drift closer").click();
      await button("Ring the bell").click();
      await expect(main.getByText("A name in the rope.")).toBeVisible();
      await main.getByRole("link", { name: "Rewrite Ila" }).click();
      await expect(
        main.getByRole("heading", { name: "Who are they?" }),
      ).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      await main
        .locator('img[src*="vesrane"]')
        .first()
        .evaluate((img) => img.decode());
      await expect(button("Continue")).toHaveCSS("color", "rgb(8, 9, 13)");
      await capture("studio");
      const input = main.getByLabel("Name", { exact: true });
      await input.fill("Neri");
      await button("Save version").click();
      await expect(
        page.getByRole("status").filter({ hasText: "Saved on this browser" }),
      ).toBeVisible();
      await page.reload({ waitUntil: "domcontentloaded" });
      await button("Saved versions").click();
      await main.getByRole("button", { name: /^Neri ·/ }).click();
      await expect(input).toHaveValue("Neri");
      await button("4. Character Bible").click();
      await expect(main.getByRole("heading", { name: "Neri" })).toBeVisible();
      const download = page.waitForEvent("download");
      await button("JSON").click();
      assert.equal(
        (await download).suggestedFilename(),
        "character-bible.json",
      );
      await capture("bible");
      if (errors.length) throw Error(errors.join(", "));
    } catch (error) {
      failures.push(width + " " + error.message);
      await page
        .screenshot({ path: folder + "/failure-" + width + ".png" })
        .catch(() => {});
    } finally {
      await page.close();
    }
  }

  await writeFile(
    folder + "/report.json",
    JSON.stringify({ sha: process.env.GITHUB_SHA, failures }, null, 2),
  );
  assert.deepEqual(failures, []);
}
