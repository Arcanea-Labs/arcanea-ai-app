// Host-side adapters. The caller provides the Academy inspector/assessor or the
// Renaissance critic from its own trusted runtime. Submitted records carry no authority.
import { createHash } from "node:crypto";
import {
  openMission,
  allocate,
  reserve,
  submit,
  evaluate,
} from "../../apps/web/public/showcase/shared/mission.mjs";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const profiles = {
  mastery: {
    id: "academy.transfer-challenge",
    required: ["changed-case-reasoning"],
    criteria: ["practice", "transfer"],
    impact: "low",
  },
  production: {
    id: "gencreator.editorial-proof",
    required: ["prepare-edition"],
    criteria: ["asset", "critical-review"],
    impact: "moderate",
  },
};
export function beginChallenge(type, roster, deadline, at) {
  if (!Object.hasOwn(profiles, type)) throw Error("Unknown profile");
  return allocate(
    openMission(
      {
        ...profiles[type],
        version: 1,
        deadline,
        warningMs: 3600000,
        limits: { attempts: 1 },
      },
      at,
    ),
    roster,
    at,
  );
}
// Only an independently assessed changed case counts. The native practice
// record stays unsigned, learner-owned and free of accreditation claims.
export function assessPractice(
  s,
  record,
  reviewer,
  inspectRecord,
  assessTransfer,
  now,
) {
  if (s.spec.id !== profiles.mastery.id) throw Error("Wrong profile");
  const subject = hash(JSON.stringify(record));
  return evaluate(
    submit(reserve(s, { attempts: 1 }, now), subject, now),
    reviewer,
    () => {
      const inspection = inspectRecord(record);
      const assessment = assessTransfer({ subject, record });
      return {
        subject: assessment.subject,
        evidence: assessment.evidence,
        checks: {
          practice:
            inspection.valid === true &&
            inspection.phase === "transfer-recorded",
          transfer:
            assessment.passed === true &&
            assessment.unassisted === true &&
            assessment.reviewer === reviewer,
        },
        demonstrated: ["changed-case-reasoning"],
      };
    },
    now,
  );
}
// Accept a production proof for the editorial desk. Publication, rights and
// shop approvals stay with the existing Renaissance owner.
export function reviewProduction(
  s,
  bytes,
  input,
  reviewer,
  runIndependentCriticalReview,
  now,
) {
  if (s.spec.id !== profiles.production.id) throw Error("Wrong profile");
  const subject = hash(bytes);
  // The reviewed text is derived directly from the submitted UTF-8 master.
  return evaluate(
    submit(reserve(s, { attempts: 1 }, now), subject, now),
    reviewer,
    () => {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      const report = runIndependentCriticalReview({
        ...input,
        id: subject,
        publicText: text,
      });
      return {
        subject: report.artifactId,
        evidence: hash(JSON.stringify(report)),
        checks: {
          asset: text.trim().length > 0,
          "critical-review":
            report.passed === true &&
            report.blockerCount === 0 &&
            report.examinerSeat === reviewer &&
            report.requiresHumanSignOff === true,
        },
        demonstrated: ["prepare-edition"],
      };
    },
    now,
  );
}
