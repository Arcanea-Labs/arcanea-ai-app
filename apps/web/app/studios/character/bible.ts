export const fields = {
  name: "Name",
  concept: "Character concept",
  species: "Species",
  role: "Class or calling",
  archetype: "Archetype",
  personality: "Personality",
  want: "What do they want?",
  fear: "What could it cost?",
  voice: "A line only they would say",
  ability: "Signature ability",
  limit: "Limit",
  equipment: "Equipment",
  progression: "Progression",
  setting: "World or story",
  source: "Source notes",
};
export type Hero = Record<keyof typeof fields, string>;
export const examples: Hero[] = [
  {
    name: "Ila Venn",
    concept: "A rope mender who stole the last ferry bell.",
    species: "Human",
    role: "Rope mender",
    archetype: "Reluctant ferryman",
    personality: "Patient with knots, impatient with promises.",
    want: "Bring her brother home before low tide.",
    fear: "The ferry makes its passenger the next keeper.",
    voice: "Count the ropes again. One of them used to be a road.",
    ability: "She can read the last crossing by touch.",
    limit: "Salt water dissolves the freshest memories.",
    equipment: "A stolen bell and a needle of bone",
    progression: "Read a knot → mend a crossing → release a keeper",
    setting: "Reed Quay",
    source: "Reed Quay, original teaching example",
  },
  {
    name: "Oren Vale",
    concept: "A mapmaker draws bridges where the river used to run.",
    species: "Riverborn",
    role: "Surveyor",
    archetype: "Witness",
    personality: "He keeps two maps. Only one tells the truth.",
    want: "Find the family home before the valley floods.",
    fear: "The old route leads the city back to a broken dam.",
    voice: "The ink dries faster when the map is wrong.",
    ability: "He hears water through stone.",
    limit: "He can follow only one current at a time.",
    equipment: "A brass sounding line",
    progression: "Trace a current → uncover a well → redirect the river",
    setting: "The drowned terraces",
    source: "Original studio example",
  },
];
export const keys = Object.keys(fields) as (keyof Hero)[];
export const version = "arcanea.character.v1";
export function validate(input: unknown): Hero {
  if (!input || typeof input !== "object")
    throw Error("Choose a Character Studio JSON export.");
  const data = input as Record<string, unknown>;
  if (
    data.schema !== version ||
    !data.character ||
    typeof data.character !== "object"
  )
    throw Error("Unsupported edition. Choose a Character Studio JSON export.");
  const result = {} as Hero;
  for (const key of keys) {
    const value = (data.character as Record<string, unknown>)[key];
    if (
      typeof value !== "string" ||
      value.length > 800 ||
      !value.trim() ||
      value.includes("\u0000")
    )
      throw Error("Check the field “" + fields[key] + "”.");
    result[key] = value.trim();
  }
  return result;
}
export function bible(hero: Hero) {
  const lines = keys.slice(1).map((k) => "## " + fields[k] + "\n\n" + hero[k]);
  return [
    "# " + hero.name,
    "Character Bible · Creator draft",
    ...lines,
    "## Opening scene",
    "In " +
      hero.setting +
      ", " +
      hero.name +
      " has one chance to act. “" +
      hero.voice +
      "”",
    "Goal — " + hero.want,
    "Obstacle — " + hero.limit,
    "Put " +
      hero.equipment +
      " in someone else’s hands. What would " +
      hero.name +
      " offer to get it back?",
  ].join("\n\n");
}
export function snapshot(hero: Hero) {
  const character = validate({ schema: version, character: hero });
  return { schema: version, character, document: bible(character) };
}
