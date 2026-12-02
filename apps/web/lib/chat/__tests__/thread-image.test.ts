import assert from "node:assert/strict";
import { test } from "node:test";
import {
  completeImageTurn,
  failImageTurn,
  imageErrorMessage,
  pendingImageTurn,
  usableImages,
} from "../thread-image";

test("an image turn adds the prompt and a placeholder, then swaps in the images", () => {
  const pending = pendingImageTurn("a glass city", "k1");
  assert.deepEqual(
    pending.map((m) => [m.id, m.role]),
    [
      ["k1:prompt", "user"],
      ["k1:image", "assistant"],
    ],
  );
  const done = completeImageTurn(pending, "k1", "a glass city", [
    { url: "https://cdn.example/a.png" },
  ]);
  assert.deepEqual(done[0], pending[0]);
  assert.deepEqual(done[1].parts[0], { type: "text", text: "Image created." });
  const part = done[1].parts[1] as Record<string, unknown>;
  assert.equal(part.type, "tool-generate_image");
  assert.equal(part.state, "output-available");
  assert.deepEqual(part.output, {
    images: [{ url: "https://cdn.example/a.png" }],
  });
});

test("a failed image turn keeps the prompt and removes the placeholder", () => {
  const left = failImageTurn(pendingImageTurn("x", "k2"), "k2");
  assert.deepEqual(
    left.map((m) => m.id),
    ["k2:prompt"],
  );
});

test("only https URLs and inline data are shown", () => {
  assert.deepEqual(
    usableImages({
      images: [
        { url: "https://cdn.example/a.png", prompt: "p" },
        { url: "javascript:alert(1)" },
        { url: "http://insecure.example/a.png" },
        { data: "aGVsbG8=", revisedPrompt: "r" },
        null,
        "nope",
      ],
    }),
    [
      { url: "https://cdn.example/a.png", prompt: "p" },
      { data: "aGVsbG8=", revisedPrompt: "r" },
    ],
  );
  assert.deepEqual(usableImages(null), []);
  assert.deepEqual(usableImages({ images: "x" }), []);
});

test("each failure maps to one actionable sentence", () => {
  assert.match(imageErrorMessage(401, {}), /Sign in/);
  assert.match(imageErrorMessage(402, {}), /Not enough credits/);
  assert.match(imageErrorMessage(403, { reason: "account_changed" }), /Reload/);
  assert.match(
    imageErrorMessage(409, { reason: "operation_pending" }),
    /not be charged twice/,
  );
  assert.match(
    imageErrorMessage(502, { reason: "generation_failed" }),
    /credits were returned/,
  );
  assert.match(imageErrorMessage(400, {}), /2,000 characters/);
  assert.match(imageErrorMessage(500, null), /Try again shortly/);
});
