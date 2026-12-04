// node professional.mjs <kernel checkout> <unused output directory> <UTC deadline ISO>
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  openMission,
  allocate,
  inspect,
  reserve,
  submit,
  evaluate,
  forecast,
  failMission,
} from "../../apps/web/public/showcase/shared/mission.mjs";
const [kernelArg, outArg, deadlineArg] = process.argv.slice(2);
if (!kernelArg || !outArg || !deadlineArg?.endsWith("Z"))
  throw Error(
    "Supply kernel checkout, fresh output directory and an absolute UTC deadline ending in Z",
  );
const cli = resolve(kernelArg, "bin/starlight.mjs"),
  out = resolve(outArg);
const here = fileURLToPath(new URL("./", import.meta.url));
const game = fileURLToPath(
  new URL("../../apps/web/public/showcase/aetherforge/", import.meta.url),
);
const start = Date.now(),
  deadline = Date.parse(deadlineArg);
const spec = {
  id: "starlight.edition-inventory",
  version: 1,
  deadline,
  warningMs: 60000,
  impact: "moderate",
  limits: { attempts: 1, "provider-cents": 0 },
  required: ["release-inventory"],
  criteria: ["contents", "scope", "signature"],
};
let s = openMission(spec, start);
const worker = {
  id: "edition-worker",
  available: true,
  capabilities: ["release-inventory"],
  script: "produce.mjs",
};
const reviewer = {
  id: "release-reviewer",
  available: true,
  capabilities: ["verify"],
  script: "review.mjs",
};
const roster = [worker, reviewer];
s = allocate(s, roster, Date.now());
mkdirSync(out); // exclusive output claim; parallel runs cannot replace an edition
const work = mkdtempSync(join(tmpdir(), "gatekeeper-")),
  repo = join(work, "inputs"),
  home = join(work, "kernel-home");
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
const env = {
  ...process.env,
  STARLIGHT_KERNEL_HOME: home,
  GIT_AUTHOR_NAME: "Edition worker",
  GIT_AUTHOR_EMAIL: "edition@localhost",
  GIT_COMMITTER_NAME: "Edition worker",
  GIT_COMMITTER_EMAIL: "edition@localhost",
};
function exec(cmd, args, cwd = work) {
  s = inspect(s, Date.now());
  if (s.status === "expired") throw Error("Deadline reached");
  return execFileSync(cmd, args, {
    cwd,
    env,
    encoding: "utf8",
    timeout: Math.max(1, Math.min(2147483647, deadline - Date.now())),
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();
}
const k = (...args) => exec(process.execPath, [cli, ...args]);
const git = (...args) => exec("git", args, repo);
const names = [
  "bellwater-gate.html",
  "bellwater.world.arcanea.json",
  "bellwater.json",
];
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
try {
  mkdirSync(repo);
  exec(process.execPath, [join(here, "export.mjs"), join(repo, names[0])]);
  for (const name of names.slice(1))
    copyFileSync(join(game, name), join(repo, name));
  write(join(repo, "inputs.json"), names);
  git("init", "-q", "-b", "main");
  git("add", ".");
  git("commit", "-qm", "Freeze the edition inputs");
  const targetSha = git("rev-parse", "HEAD");
  const scriptFor = (id) =>
    "shell:" + join(here, "agents", roster.find((a) => a.id === id).script);
  const policy = join(work, "policy.json");
  write(policy, {
    classes: {
      feature: {
        maker: scriptFor(s.team[0].id),
        grader: scriptFor(s.verifier),
      },
    },
  });
  const contract = join(work, "contract.json");
  write(contract, {
    goal: "Produce an exact byte-count and SHA-256 inventory for the three frozen Bellwater edition files. Change only edition.json.",
    repo,
    taskClass: "feature",
    protectedPaths: [...names, "inputs.json"],
    acceptance: {
      commands: ["python3 -I verify.py"],
      files: {
        "verify.py": readFileSync(join(here, "agents/verify.py"), "utf8"),
      },
      completionMarker: "EDITION-CHECKED",
    },
    budget: { maxAttempts: 1, makerTimeoutMs: 15000, graderTimeoutMs: 15000 },
  });
  const { contractId } = JSON.parse(
    k("contract", "create", "--file", contract, "--policy", policy, "--json"),
  );
  const task = s.spec.id.replaceAll(".", "-");
  k("task", "create", task, "--contract", contractId, "--policy", policy);
  const outlook = forecast(s, Date.now(), 30000);
  s = outlook.mission;
  if (!outlook.canFinish)
    throw Error("Insufficient deadline slack for both reserved workers");
  s = reserve(s, { attempts: 1, "provider-cents": 0 }, Date.now());
  write(join(out, "mission.json"), s);
  k("run", task, "--policy", policy);
  k("check", task, "--policy", policy);
  const files = readdirSync(join(home, "receipts")).filter((f) =>
    f.endsWith(".json"),
  );
  if (files.length !== 1) throw Error("Expected one receipt");
  const receiptPath = join(out, "receipt.json");
  copyFileSync(join(home, "receipts", files[0]), receiptPath);
  const receipt = JSON.parse(readFileSync(receiptPath));
  const keyPath = join(out, "issuer.pem");
  writeFileSync(keyPath, JSON.parse(k("key", "export", "--json")).publicKey);
  const artifact = git("rev-parse", "refs/starlight/" + task + "/attempt-1");
  const edition = git("show", artifact + ":edition.json") + "\n";
  s = submit(s, artifact, Date.now());
  k(
    "verify",
    "--receipt",
    receiptPath,
    "--pubkey",
    keyPath,
    "--artifact",
    artifact,
  );
  const checks = {
    signature:
      receipt.contractId === contractId &&
      receipt.targetSha === targetSha &&
      receipt.taskId === task &&
      receipt.verdict === "accept",
    contents: receipt.evidence.testsPassed === true,
    scope:
      receipt.evidence.review.verdict === "accept" &&
      receipt.evidence.violations.length === 0,
  };
  const manifest = JSON.parse(edition);
  const procedure =
    manifest.files.length === names.length &&
    manifest.files.every(
      (row) => row.sha256 === sha(readFileSync(join(repo, row.path))),
    )
      ? {
          capability: "release-inventory",
          input: "edition-files",
          output: "sha256-inventory",
          worker: "agents/produce.mjs",
          acceptance: "agents/verify.py",
          review: "agents/review.mjs",
        }
      : null;
  if (!procedure)
    throw Error("Exported inventory diverged from the frozen inputs");
  writeFileSync(join(out, "edition.json"), edition);
  for (const name of names) copyFileSync(join(repo, name), join(out, name));
  // Carry the signed commit and its parent so a reader can rebind the delivered
  // inventory to the receipt without trusting this runner or its output folder.
  git(
    "bundle",
    "create",
    join(out, "edition.bundle"),
    "refs/starlight/" + task + "/attempt-1",
    "refs/heads/main",
  );
  s = evaluate(
    s,
    s.verifier,
    () => ({
      subject: receipt.artifactSha,
      checks,
      evidence: sha(readFileSync(receiptPath)),
      demonstrated: [procedure.capability],
      procedures: { [procedure.capability]: procedure },
    }),
    Date.now(),
  );
  if (s.status !== "accepted") throw Error("Edition did not meet acceptance");
  console.log(
    JSON.stringify({
      status: s.status,
      artifact,
      editionSha256: sha(edition),
      elapsedMs: s.at - start,
      candidates: s.candidates.length,
    }),
  );
} catch (error) {
  s = failMission(s, error.message.split("\n")[0], Date.now());
  throw error;
} finally {
  write(join(out, "mission.json"), inspect(s, Date.now()));
  rmSync(work, { recursive: true, force: true });
}
