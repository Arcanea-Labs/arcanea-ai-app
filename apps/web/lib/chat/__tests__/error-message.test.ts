import assert from "node:assert/strict";
import { test } from "node:test";
import { getErrorMessage } from "../error-message";
import { imageErrorMessage } from "../thread-image";

test("managed chat refusals read as account states, not provider faults", () => {
  const cases: Array<[string, string]> = [
    [
      "Sign in to chat with your Arcanea credits, or connect your own provider key in Settings → Providers.",
      "Sign in to continue",
    ],
    [
      "You are out of credits. Free credits return tomorrow (UTC). Add credits in Settings → Billing, or connect your own provider key in Settings → Providers.",
      "Out of credits",
    ],
    [
      "Arcanea credits are unavailable right now. Try again shortly, or connect your own provider key in Settings → Providers.",
      "Credits unavailable right now",
    ],
  ];
  for (const [text, title] of cases)
    assert.equal(getErrorMessage(text).title, title);
});

test("every image failure sentence maps to its own recovery copy", () => {
  const cases: Array<[number, unknown, string]> = [
    [401, {}, "Sign in to continue"],
    [402, {}, "Out of credits"],
    [403, { reason: "account_changed" }, "Your account changed"],
    [409, { reason: "operation_pending" }, "Image still in progress"],
    [502, { reason: "generation_failed" }, "Image failed"],
    [400, {}, "Prompt too long"],
    [500, null, "Image not created"],
  ];
  for (const [status, body, title] of cases)
    assert.equal(getErrorMessage(imageErrorMessage(status, body)).title, title);
});

test("account states link to where they are fixed", () => {
  assert.deepEqual(getErrorMessage("Sign in to create images").link, {
    href: "/auth/login?next=%2Fchat",
    label: "Sign in",
  });
  assert.equal(
    getErrorMessage("Not enough credits").link?.href,
    "/settings/billing",
  );
  assert.equal(getErrorMessage("boom").link, undefined);
});

test("provider failures keep their existing copy", () => {
  assert.equal(
    getErrorMessage("Connect your provider key in Settings").title,
    "Connect your provider",
  );
  assert.equal(
    getErrorMessage("Invalid API key").title,
    "Check your provider key",
  );
  assert.equal(getErrorMessage("boom").title, "Response interrupted");
});
