import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline/promises";

export function play(actions, hero) {
  let tide = 2;
  const log = [
    hero.name + " wants to " + hero.want + ".",
    "Fear: " + hero.fear,
    hero.voice,
    hero.choice,
    "Two white knots hold the boat. A bell hangs between them.",
  ];
  for (const action of actions) {
    if (action === "ring") {
      log.push(hero.consequence);
      return { end: "crossed", log };
    }
    if (action !== "drift") throw Error("Choose ring or drift");
    if (--tide === 0)
      return {
        end: "stranded",
        log: [
          ...log,
          "Mud closes around the keel. The old keeper stays. Nobody crosses.",
        ],
      };
    log.push(
      "One knot left. Three names run along the rope. A fourth, your passenger’s, is half sewn.",
    );
  }
  return { end: null, log };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const forge = process.argv[2] === "--forge";
  const filename = forge ? process.argv[4] : process.argv[2];
  const input = JSON.parse(
    readFileSync(
      filename ??
        new URL(
          "../../../oss/skills/creative/creator-examples.json",
          import.meta.url,
        ),
      "utf8",
    ),
  );
  const { compileCard } = forge
    ? await import("../../../packages/arcanea-mcp/dist/tools/creator-session.js")
    : {};
  const base = Array.isArray(input)
    ? null
    : (
        await import("../../../packages/arcanea-mcp/dist/tools/world-transfer.js")
      ).inspectWorldBundle(JSON.stringify(input));
  const cards = base
    ? base.payload.graph.nodes.map((n) => n.metadata.draft)
    : input;
  const hero = cards.findLast((c) => c?.skill === "character-forge")?.card;
  if (
    !hero ||
    !["name", "voice", "want", "consequence", "fear", "choice"].every(
      (k) =>
        typeof hero[k] === "string" &&
        hero[k].length <= 500 &&
        !/[\x00-\x1f\x7f-\x9f]/.test(hero[k]),
    )
  )
    throw Error("Supply a reviewed local character card");
  const ui = createInterface({ input: process.stdin, output: process.stdout });
  const actions = [];
  try {
    if (forge) {
      const path = process.argv[3];
      if (!path?.endsWith(".json")) throw Error("Choose a new .json filename");
      console.log(
        "Write an original ferry keeper story. Enter keeps the displayed answer.",
      );
      const edited = {};
      for (const [key, prompt] of Object.entries({
        name: "Who stands at the rope?",
        want: "Finish ‘They want to …’",
        fear: "What must they risk?",
        voice: "Give them one line",
        choice: "What makes ringing difficult?",
        consequence: "Who pays when they ring?",
      })) {
        const current = hero[key];
        if (
          typeof current !== "string" ||
          current.length > 500 ||
          /[\x00-\x1f\x7f-\x9f]/.test(current)
        )
          throw Error("Check character text");
        edited[key] =
          (await ui.question(prompt + " [" + current + "] ")).trim() || current;
      }
      const source = (
        await ui.question("Source note and page (required) > ")
      ).trim();
      const result = compileCard({
        project: base?.payload.source.sessionId ?? "reed-quay",
        draft: { skill: "character-forge", source, card: edited },
        previous: base
          ? {
              bundleJson: JSON.stringify(input),
              expectedHash: base.integrity.payloadHash,
            }
          : undefined,
      });
      writeFileSync(path, result.bundleJson, { flag: "wx", mode: 0o600 });
      Object.assign(hero, edited);
      console.log("Saved proposal " + result.hash);
    }
    let shown = 0;
    while (true) {
      const { log, end } = play(actions, hero);
      console.log(log.slice(shown).join("\n"));
      shown = log.length;
      if (end) break;
      const answer = (await ui.question("ring / drift / quit > "))
        .trim()
        .toLowerCase();
      if (answer === "quit") break;
      if (["ring", "drift"].includes(answer)) actions.push(answer);
      else console.log("The tide waits. Type ring or drift.");
    }
  } finally {
    ui.close();
  }
}
