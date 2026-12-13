import { z } from "zod";
import { canonicalSha256 } from "../gateway/canonical.js";

// Offline comparison only. Rates are micro-USD per million uncached text tokens.
// Never use a catalog entry as evidence of availability or permission.
const rates = {
  "gpt-4.1-mini": [400000, 1600000],
  "gemini-2.5-flash-lite": [100000, 400000],
} as const;
const count = z.number().int().min(0).max(10_000_000);
const usage = z.strictObject({ input: count, output: count });
const request = z.strictObject({
  job: z.string().uuid(),
  model: z.enum(["gpt-4.1-mini", "gemini-2.5-flash-lite"]),
  maximum: usage,
  budgetMicroUsd: z.number().int().nonnegative(),
});
function price(model: keyof typeof rates, tokens: z.infer<typeof usage>) {
  const [i, o] = rates[model];
  return Math.ceil((tokens.input * i + tokens.output * o) / 1_000_000);
}
export function estimate(input: unknown) {
  const req = request.parse(input);
  if (!req.maximum.input || !req.maximum.output)
    throw Error("Missing token cap");
  const reserve = price(req.model, req.maximum);
  if (reserve > req.budgetMicroUsd) throw Error("Over budget");
  return {
    reserve,
    quote: canonicalSha256({ req, reserve, rates: rates[req.model] }),
    dispatch: false,
  };
}
// Trusted server policy inputs only. This calculation never debits an account.
export function checkReservation(
  input: unknown,
  available: number,
  threshold: number,
  approval?: string,
) {
  const result = estimate(input);
  if (!Number.isSafeInteger(available) || available < result.reserve)
    throw Error("Insufficient balance");
  if (
    !Number.isSafeInteger(threshold) ||
    threshold < 1 ||
    (result.reserve >= threshold && approval !== result.quote)
  )
    throw Error("Explicit approval required");
  return result;
}
export function reconcile(input: unknown, receipt: unknown) {
  const req = request.parse(input);
  const { reserve, quote } = estimate(req);
  const actual = z
    .strictObject({
      quote: z.literal(quote),
      tokens: usage,
      billed: z.number().int().nonnegative(),
      providerRequest: z.string().min(1),
    })
    .parse(receipt);
  if (
    actual.tokens.input > req.maximum.input ||
    actual.tokens.output > req.maximum.output ||
    price(req.model, actual.tokens) !== actual.billed
  )
    throw Error("Hold for review");
  return {
    settle: actual.billed,
    release: reserve - actual.billed,
    receiptKey: req.model + "/" + actual.providerRequest,
  };
}
