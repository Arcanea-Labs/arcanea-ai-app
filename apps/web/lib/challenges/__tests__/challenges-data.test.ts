import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FEATURED_CHALLENGES,
  getEffectiveChallengeStatus,
} from "../challenges-data";

describe("challenges archive honesty (#873)", () => {
  it("marks expired challenges as completed regardless of raw status", () => {
    const pastEnd = "2026-04-20";
    const now = new Date("2026-12-24T00:00:00Z");

    assert.equal(
      getEffectiveChallengeStatus({ status: "active", endDate: pastEnd }, now),
      "completed",
    );
    assert.equal(
      getEffectiveChallengeStatus(
        { status: "upcoming", endDate: pastEnd },
        now,
      ),
      "completed",
    );
    assert.equal(
      getEffectiveChallengeStatus(
        { status: "active", endDate: "2027-06-01" },
        now,
      ),
      "active",
    );
  });

  it("carries no live cash prizes, token rewards, or smart-contract claims", () => {
    const now = new Date("2026-12-24T00:00:00Z");

    for (const challenge of FEATURED_CHALLENGES) {
      assert.equal(challenge.prizePool, undefined);
      assert.equal(getEffectiveChallengeStatus(challenge, now), "completed");
      assert.equal(challenge.rewards.first.tokenReward, undefined);
      assert.equal(challenge.rewards.second.tokenReward, undefined);
      assert.equal(challenge.rewards.third.tokenReward, undefined);
      assert.ok(
        !challenge.requirements
          .join(" ")
          .toLowerCase()
          .includes("smart contract"),
      );
    }
  });
});
