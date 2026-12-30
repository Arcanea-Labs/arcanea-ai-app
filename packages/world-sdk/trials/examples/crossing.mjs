import { createTrial } from "../trial.mjs";
const trial = createTrial(["S.BbG", "##*##"], 7);
const route = ["east", "east", "south", "north", "shift", "east", "east"];
const training = createTrial(["S*G", "..."], 2);
console.log("Training", training.replay(["east", "east"]).at(-1));
console.log("Practice", trial.replay(route).at(-1));
