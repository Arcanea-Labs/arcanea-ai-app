"use strict";
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const { createRequire } = require("node:module");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const atlas = path.join(root, "docs/atlas");
const base = "d2285fb74f296ce783d3f0fed9bdef6959e3f9d9";
const astro = createRequire(
  fs.realpathSync(path.join(atlas, "node_modules/astro/package.json")),
);
const { load } = astro("js-yaml");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const original = (name) =>
  execFileSync("git", ["show", `${base}:${name}`], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
const before = load(original("docs/atlas/pnpm-lock.yaml"));
const reference = load(original("pnpm-lock.yaml"));
const actual = load(read("docs/atlas/pnpm-lock.yaml"));
const metadata = new Set([
  "resolution",
  "engines",
  "cpu",
  "os",
  "peerDependencies",
  "peerDependenciesMeta",
  "hasBin",
]);
const state = new Set([
  "dependencies",
  "optionalDependencies",
  "transitivePeerDependencies",
  "optional",
]);
const legacy = new Set(["dev", "requiresBuild"]);
const overrides = {
  "sharp@>=0.35.0 <0.35.5": "0.35.5",
  "source-map-js@>=1.0.0 <1.2.2": "1.2.2",
};
const target = (name) =>
  name === "sharp" ||
  name === "source-map-js" ||
  name.startsWith("@img/sharp-");
const select = (node, keys) =>
  Object.fromEntries(Object.entries(node).filter(([key]) => keys.has(key)));

function redirect(name, version) {
  if (name === "source-map-js") {
    assert.equal(version, "1.2.1");
    return "1.2.2";
  }
  if (name.startsWith("@img/sharp-libvips-")) {
    assert.equal(version, "1.3.3");
    return "1.3.4";
  }
  if (name === "sharp" || name.startsWith("@img/sharp-"))
    return version.replace(/^0\.35\.4(?=\(|$)/, "0.35.5");
  return version;
}

const packages = {};
const snapshots = {};
let patched = 0;
for (const [key, value] of Object.entries(before.packages)) {
  assert.ok(key.startsWith("/"));
  for (const field of Object.keys(value))
    assert.ok(
      metadata.has(field) || state.has(field) || legacy.has(field),
      `${key}: unknown legacy field ${field}`,
    );
  let snapshot = key.slice(1);
  let plain = snapshot.split("(")[0];
  const split = plain.lastIndexOf("@");
  const name = plain.slice(0, split);
  if (target(name)) {
    const updated = `${name}@${redirect(name, plain.slice(split + 1))}`;
    snapshot = updated + snapshot.slice(plain.length);
    plain = updated;
    patched++;
  }
  const meta = target(name)
    ? reference.packages[plain]
    : select(value, metadata);
  assert.ok(meta, `missing immutable reference metadata: ${plain}`);
  if (packages[plain]) assert.deepEqual(packages[plain], meta);
  packages[plain] = meta;
  const node = structuredClone(select(value, state));
  for (const field of ["dependencies", "optionalDependencies"]) {
    if (node[field])
      node[field] = Object.fromEntries(
        Object.entries(node[field]).map(([dependency, version]) => [
          dependency,
          redirect(dependency, version),
        ]),
      );
  }
  for (const [peer, options] of Object.entries(
    meta.peerDependenciesMeta || {},
  )) {
    if (options.optional && Object.hasOwn(node.dependencies || {}, peer)) {
      node.optionalDependencies ??= {};
      node.optionalDependencies[peer] = node.dependencies[peer];
      delete node.dependencies[peer];
    }
  }
  if (node.dependencies && !Object.keys(node.dependencies).length)
    delete node.dependencies;
  assert.ok(
    !Object.hasOwn(snapshots, snapshot),
    `duplicate snapshot ${snapshot}`,
  );
  snapshots[snapshot] = node;
}

// Peer-suffix notation differs between pnpm versions: 1.28 writes
// `astro@7.3.5(@types/node@22.20.4)(tsx@4.23.15)` where an older pnpm wrote
// `astro@7.3.5`. The graph is identical; only the rendering of nested peers
// differs, so the comparison collapses each top-level peer group to its
// `name@version` and drops the nested detail on both sides.
function collapse(value) {
  if (typeof value !== "string") return value;
  const open = value.indexOf("(");
  if (open === -1) return value;
  const head = value.slice(0, open);
  const groups = [];
  let depth = 0;
  let cur = "";
  for (const ch of value.slice(open)) {
    if (ch === "(") {
      depth += 1;
      if (depth === 1) {
        cur = "";
        continue;
      }
    }
    if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        groups.push(cur);
        continue;
      }
    }
    cur += ch;
  }
  return head + groups.map((g) => `(${g.split("(")[0]})`).join("");
}

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const entries = Object.entries(value).map(([key, entry]) => [
      collapse(key),
      normalize(entry),
    ]);
    // Collapsing keys must never merge two distinct graph nodes silently.
    assert.equal(
      new Set(entries.map(([key]) => key)).size,
      entries.length,
      "peer normalisation merged two distinct nodes",
    );
    return Object.fromEntries(entries);
  }
  return collapse(value);
}
// collapse() ignores the nested peer detail for the notation-insensitive equality check.
// Nested peer identity is still verified: every name@version written inside a peer suffix
// must resolve to a node in this lockfile graph, so a genuine nested peer version change
// cannot pass as a pnpm serialization difference.
function peerTokens(text, out = []) {
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf("(", i);
    if (open === -1) break;
    let depth = 0;
    let end = open;
    for (; end < text.length; end += 1) {
      if (text[end] === "(") depth += 1;
      else if (text[end] === ")") {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    assert.ok(end < text.length, `unbalanced peer suffix: ${text}`);
    const group = text.slice(open + 1, end);
    const first = group.split("(")[0];
    assert.match(
      first,
      /^(?:@[^/@()]+\/)?[^@()]+@[^()]+$/,
      `malformed peer suffix in ${text}: ${first}`,
    );
    out.push(first);
    if (group.length > first.length) peerTokens(group.slice(first.length), out);
    i = end + 1;
  }
  return out;
}

function collectStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value))
    value.forEach((entry) => collectStrings(entry, out));
  else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      out.push(key);
      collectStrings(entry, out);
    }
  }
  return out;
}

function graphNodeIds(lock) {
  return new Set(
    [
      ...Object.keys(lock.packages ?? {}),
      ...Object.keys(lock.snapshots ?? {}),
    ].map((key) => key.replace(/^\//, "").split("(")[0]),
  );
}

function unresolvedPeers(value, known) {
  return [
    ...new Set(collectStrings(value).flatMap((text) => peerTokens(text))),
  ].filter((token) => !known.has(token));
}

// Fixtures: the supported pnpm serialization change must pass, and a genuine nested peer
// version change must fail even though collapse() would make both compare equal.
const PEER_FIXTURE = {
  nodes: [
    "8.0.2",
    "@astrojs/markdown-satteri@0.4.2",
    "astro@7.3.5",
    "@types/node@22.20.4",
    "tsx@4.23.15",
  ],
  serializedOld: "8.0.2(@astrojs/markdown-satteri@0.4.2)(astro@7.3.5)",
  serializedNew:
    "8.0.2(@astrojs/markdown-satteri@0.4.2)(astro@7.3.5(@types/node@22.20.4)(tsx@4.23.15))",
  nestedVersionChanged:
    "8.0.2(@astrojs/markdown-satteri@0.4.2)(astro@7.3.5(@types/node@24.0.0)(tsx@4.23.15))",
};
const fixtureKnown = new Set(PEER_FIXTURE.nodes);
assert.equal(
  collapse(PEER_FIXTURE.serializedOld),
  collapse(PEER_FIXTURE.serializedNew),
  "fixture: pnpm serialization change must compare equal",
);
assert.deepEqual(
  unresolvedPeers(PEER_FIXTURE.serializedNew, fixtureKnown),
  [],
  "fixture: supported serialization change passes",
);
assert.deepEqual(
  unresolvedPeers(PEER_FIXTURE.nestedVersionChanged, fixtureKnown),
  ["@types/node@24.0.0"],
  "fixture: genuine nested peer version change fails",
);

const expectedLock = {
  lockfileVersion: "9.0",
  settings: before.settings,
  overrides,
  importers: {
    ".": {
      dependencies: before.dependencies,
      devDependencies: before.devDependencies,
    },
  },
  packages,
  snapshots,
};
assert.deepEqual(normalize(actual), normalize(expectedLock));
const knownPeers = new Set([
  ...graphNodeIds(actual),
  ...graphNodeIds(expectedLock),
]);
const unresolved = unresolvedPeers(actual, knownPeers);
assert.deepEqual(
  unresolved,
  [],
  `nested peer versions do not resolve to graph nodes: ${unresolved.join(", ")}`,
);
assert.deepEqual(load(read("docs/atlas/pnpm-workspace.yaml")), {
  packages: ["."],
  allowBuilds: {},
  overrides,
});
const manifest = JSON.parse(read("docs/atlas/package.json"));
const expectedManifest = JSON.parse(original("docs/atlas/package.json"));
expectedManifest.packageManager = JSON.parse(
  read("package.json"),
).packageManager;
assert.deepEqual(manifest, expectedManifest);
console.log(
  JSON.stringify({
    base,
    snapshots: Object.keys(snapshots).length,
    metadataRecords: Object.keys(packages).length,
    patchedNodes: patched,
    unrelatedGraphPreserved: true,
  }),
);
