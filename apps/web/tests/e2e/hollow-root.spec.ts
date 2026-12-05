import { createHash } from "node:crypto";
import { test, expect } from "@playwright/test";

test("a scout can learn from a failed kit and reforge at the field bench", async ({
  page,
  request,
}) => {
  await page.goto("/bestiary");
  await page
    .getByRole("link", { name: "Enter the Hollow Root field trial" })
    .click();
  await page.getByLabel("Dungeon encounter").selectOption("rootwalker");
  await page.getByRole("button", { name: "Forge equipment" }).click();
  await page.getByRole("button", { name: "Test in the encounter" }).click();
  await expect(page.getByRole("status")).toContainText(
    "danger is already around your ankle",
  );
  await page.getByLabel("Equipment pattern").selectOption("wrist-guard");
  await page.getByRole("button", { name: "Forge equipment" }).click();
  await page.getByRole("button", { name: "Test in the encounter" }).click();
  await expect(page.getByRole("status")).toContainText("free your boot");
  const response = await request.get("/bestiary/hollow-root/field-guide.json");
  expect(response.ok()).toBeTruthy();
  const { entities } = await response.json();
  const ids = new Set(entities.map((record: { id: string }) => record.id));
  expect(ids.size).toBe(entities.length);
  // The public provenance points to a pinned edition. Recheck the source before changing these two material descriptions.
  const materialDigests: Record<string, string> = {
    "urn:arcanea:material:otome-resonite":
      "5b726fe53d867fe717c3eb8b4dac428f16a81322f9761f80eb5a5c3f083feb76",
    "urn:arcanea:material:kaelith-stone":
      "1a2e5093997326d832353f8a04eca782d87ce0ca2a7793d2c2e9fc5ffc2eec31",
  };
  for (const record of entities) {
    if (record.type === "resource") {
      const digest = createHash("sha256")
        .update(record.name + "\n" + record.description)
        .digest("hex");
      expect(digest).toBe(materialDigests[record.id]);
    }
    for (const relation of record.relations)
      expect(ids.has(relation.id)).toBeTruthy();
    if (record.type === "artifact" || record.type === "resource")
      expect(record.status).toBe("draft");
  }
});
