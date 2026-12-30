import { expect, test } from "@playwright/test";

type InstallIcon = { src: string; sizes: string; type: string };

test("the install manifest serves 192px and 512px PNG tiles at their declared sizes", async ({
  request,
}) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.status()).toBe(200);
  const { icons } = (await manifest.json()) as { icons: InstallIcon[] };

  for (const size of [192, 512]) {
    const matches = icons.filter(
      (icon) =>
        icon.type === "image/png" &&
        icon.sizes.split(/\s+/).includes(`${size}x${size}`),
    );
    expect(matches.length, `Missing ${size}px install icon`).toBeGreaterThan(0);
    for (const { src } of matches) {
      const url = new URL(src, manifest.url());
      expect(url.origin, src).toBe(new URL(manifest.url()).origin);
      const image = await request.get(url.href, { maxRedirects: 0 });
      expect(image.status(), src).toBe(200);
      expect(image.headers()["content-type"], src).toMatch(/^image\/png\b/);
      const png = await image.body();
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(png.toString("ascii", 12, 16)).toBe("IHDR");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
        size,
        size,
      ]);
    }
  }
});
