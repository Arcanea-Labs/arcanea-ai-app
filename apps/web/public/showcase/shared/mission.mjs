// A caller supplies its trusted clock, evidence evaluator and storage boundary.
// The reducer has no I/O. Values are integers in the unit declared by each limit.
const key = /^[a-z][a-z0-9._-]{0,63}$/;
const natural = (v) => Number.isSafeInteger(v) && v >= 0;
const names = (a) =>
  Array.isArray(a) &&
  a.length > 0 &&
  a.length <= 32 &&
  new Set(a).size === a.length &&
  a.every((v) => typeof v === "string" && key.test(v));
function check(ok, message) {
  if (!ok) throw new Error(message);
}
export function openMission(spec, now) {
  check(
    spec.version === 1 &&
      typeof spec.id === "string" &&
      key.test(spec.id) &&
      natural(now),
    "Invalid mission or clock",
  );
  check(
    natural(spec.deadline) && spec.deadline > now && natural(spec.warningMs),
    "Invalid deadline",
  );
  check(
    ["low", "moderate", "high", "critical"].includes(spec.impact),
    "Invalid impact",
  );
  check(
    names(spec.required) && names(spec.criteria),
    "Invalid capabilities or criteria",
  );
  check(
    spec.limits &&
      names(Object.keys(spec.limits)) &&
      Object.values(spec.limits).every(natural),
    "Invalid limits",
  );
  return {
    spec: structuredClone(spec),
    status: "open",
    openedAt: now,
    at: now,
    spent: Object.fromEntries(Object.keys(spec.limits).map((k) => [k, 0])),
    team: [],
    events: [{ type: "opened", at: now }],
    candidates: [],
  };
}
const terminal = (s) => ["accepted", "expired", "failed"].includes(s.status);
const event = (s, type, data = {}) => ({
  ...s,
  events: [...s.events, { type, at: s.at, ...data }],
});
export function inspect(s, now) {
  check(natural(now), "Invalid clock");
  if (terminal(s)) return s;
  const next = { ...s, at: Math.max(s.at, now) };
  if (next.at >= s.spec.deadline)
    return event({ ...next, status: "expired" }, "expired");
  const low = Object.keys(s.spent).some(
    (k) => s.spec.limits[k] > 0 && s.spent[k] / s.spec.limits[k] >= 0.8,
  );
  let result = next;
  const warnings = {
    resource: low,
    deadline: next.at + s.spec.warningMs >= s.spec.deadline,
  };
  for (const [reason, triggered] of Object.entries(warnings)) {
    if (
      triggered &&
      !s.events.some((e) => e.type === "escalated" && e.reason === reason)
    )
      result = event(result, "escalated", { reason, impact: s.spec.impact });
  }
  return result;
}
export function allocate(s, roster, now) {
  s = inspect(s, now);
  if (s.status === "expired") return s;
  check(
    s.status === "open" && Array.isArray(roster),
    "Mission already allocated",
  );
  const eligible = roster.filter(
    (a) =>
      a.available &&
      typeof a.id === "string" &&
      key.test(a.id) &&
      names(a.capabilities),
  );
  check(
    new Set(eligible.map((a) => a.id)).size === eligible.length,
    "Duplicate actor",
  );
  // Keep a verifier outside the work team. Try each verifier to avoid greedy role collisions.
  for (const v of eligible.filter((a) => a.capabilities.includes("verify"))) {
    const missing = new Set(s.spec.required);
    const team = [];
    for (const a of eligible.filter((a) => a.id !== v.id)) {
      if (!a.capabilities.some((c) => missing.has(c))) continue;
      team.push({
        id: a.id,
        capabilities: a.capabilities.filter((c) => missing.has(c)),
      });
      for (const c of a.capabilities) missing.delete(c);
    }
    if (!missing.size)
      return event(
        { ...s, status: "active", team, verifier: v.id },
        "allocated",
        { team: team.map((a) => a.id), verifier: v.id },
      );
  }
  throw Error(
    "Required worker capabilities or independent verifier unavailable",
  );
}
export function reserve(s, costs, now) {
  s = inspect(s, now);
  if (s.status === "expired") return s;
  check(s.status === "active", "Mission cannot spend");
  const spent = { ...s.spent };
  for (const [k, n] of Object.entries(costs)) {
    check(Object.hasOwn(spent, k) && natural(n), "Invalid resource charge");
    check(n <= s.spec.limits[k] - spent[k], "Resource cap exceeded: " + k);
    spent[k] += n;
  }
  return inspect(
    event({ ...s, spent }, "reserved", { costs: { ...costs } }),
    now,
  );
}
export function submit(s, subject, now) {
  s = inspect(s, now);
  if (s.status === "expired") return s;
  check(
    s.status === "active" && typeof subject === "string" && subject.length > 0,
    "Invalid submission",
  );
  return event({ ...s, status: "review", subject }, "submitted", { subject });
}
// Only the owning adapter can supply the evidence check. A successful receipt must
// independently establish the subject and every criterion before extraction.
export function evaluate(s, actor, evaluateEvidence, now) {
  s = inspect(s, now);
  if (s.status === "expired") return s;
  check(
    s.status === "review" &&
      actor === s.verifier &&
      !s.team.some((a) => a.id === actor),
    "Invalid reviewer",
  );
  const report = evaluateEvidence();
  check(
    report &&
      report.subject === s.subject &&
      typeof report.evidence === "string" &&
      report.evidence.length,
    "Evidence binding failed",
  );
  const passed = s.spec.criteria.every(
    (c) => Object.hasOwn(report.checks, c) && report.checks[c] === true,
  );
  const used = new Set(report.demonstrated || []);
  const candidates = passed
    ? s.team.flatMap((a) =>
        a.capabilities
          .filter((c) => used.has(c))
          .map((capability) => ({
            capability,
            actor: a.id,
            subject: s.subject,
            evidence: report.evidence,
            status: "proposed",
            ...(report.procedures &&
            Object.hasOwn(report.procedures, capability)
              ? { procedure: structuredClone(report.procedures[capability]) }
              : {}),
          })),
      )
    : [];
  return event(
    { ...s, status: passed ? "accepted" : "failed", candidates },
    passed ? "accepted" : "rejected",
    { reviewer: actor, evidence: report.evidence, checks: report.checks },
  );
}

export function forecast(s, now, remainingMs) {
  check(natural(remainingMs), "Invalid remaining effort");
  s = inspect(s, now);
  const slackMs = s.spec.deadline - s.at - remainingMs;
  if (
    !terminal(s) &&
    slackMs <= 0 &&
    !s.events.some((e) => e.type === "escalated" && e.reason === "capacity")
  ) {
    s = event(s, "escalated", {
      reason: "capacity",
      impact: s.spec.impact,
      slackMs,
    });
  }
  return { mission: s, slackMs, canFinish: !terminal(s) && slackMs > 0 };
}
export function failMission(s, reason, now) {
  s = inspect(s, now);
  return terminal(s)
    ? s
    : event({ ...s, status: "failed" }, "failed", {
        reason: String(reason).slice(0, 240),
      });
}
