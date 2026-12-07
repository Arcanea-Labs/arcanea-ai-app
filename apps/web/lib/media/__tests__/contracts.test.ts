import { strict as assert } from "node:assert";
import {
  buildDamTransformUrl,
  validateAltText,
  validateAspectRatio,
  validateEmbedUrl,
} from "@/lib/media/contracts";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL  ${name}`);
    console.error(error);
  }
}

test("validateEmbedUrl allows youtube-nocookie, vimeo, and videodelivery over https only", () => {
  assert.equal(
    validateEmbedUrl("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  );
  assert.equal(
    validateEmbedUrl("https://player.vimeo.com/video/123456"),
    "https://player.vimeo.com/video/123456",
  );
  assert.equal(
    validateEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ"),
    null,
  );
  assert.equal(
    validateEmbedUrl("http://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    null,
  );
  assert.equal(
    validateEmbedUrl("https://user:pass@player.vimeo.com/video/123456"),
    null,
  );
});

test("buildDamTransformUrl enforces explicit https or loopback http and blocks ftp/traversal", () => {
  assert.equal(
    buildDamTransformUrl(
      "w=1200,fit=cover",
      "arcanea/guardians/lyssandria.webp",
    ),
    "https://media.starlightintelligence.ai/t/w=1200,fit=cover/arcanea/guardians/lyssandria.webp",
  );
  assert.equal(
    buildDamTransformUrl("w=800", "hero.webp", "http://localhost:8787"),
    "http://localhost:8787/t/w=800/hero.webp",
  );
  assert.equal(
    buildDamTransformUrl("w=800", "hero.webp", "ftp://localhost"),
    null,
  );
  assert.equal(buildDamTransformUrl("w=800", "../private.webp"), null);
  assert.equal(buildDamTransformUrl("w=800;drop", "hero.webp"), null);
});

test("validateAltText and validateAspectRatio reject empty alt text and zero dimensions", () => {
  assert.equal(
    validateAltText("Lyssandria guardian portrait in ceramic light"),
    "Lyssandria guardian portrait in ceramic light",
  );
  assert.equal(validateAltText("  "), null);
  assert.equal(validateAltText("ok"), null);
  assert.equal(validateAspectRatio(1200, 675), true);
  assert.equal(validateAspectRatio(0, 675), false);
  assert.equal(validateAspectRatio(1200.5, 675), false);
});

console.log(`\n${passed} media contract unit test(s) passed`);
if (failed > 0) {
  process.exitCode = 1;
}
