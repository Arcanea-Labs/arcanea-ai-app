/**
 * The four public journeys and the doors that lead out of them.
 * Every href here must resolve to a real route; journeys.test.ts checks that
 * against the app directory.
 */

export type JourneyId = "explore" | "create" | "become" | "play";

export interface JourneyLink {
  href: string;
  label: string;
  note: string;
}

export interface Journey {
  id: JourneyId;
  verb: string;
  title: string;
  line: string;
  primary: { href: string; label: string };
  links: readonly JourneyLink[];
}

export const JOURNEYS: readonly Journey[] = [
  {
    id: "explore",
    verb: "Explore",
    title: "Walk the map.",
    line: "Ten Gates, ten Guardians and a growing atlas of worlds. Start with the Gate that pulls at you.",
    primary: { href: "/explore", label: "Start exploring" },
    links: [
      { href: "/atlas", label: "World atlas", note: "Realms and the paths between them" },
      { href: "/lore/gates", label: "The Ten Gates", note: "One threshold at a time" },
      { href: "/lore/guardians", label: "Guardians", note: "Who keeps each Gate" },
      { href: "/lore/godbeasts", label: "Godbeasts", note: "The bonded companions" },
      { href: "/sanctuaries", label: "Sanctuaries", note: "Places that keep what they shelter" },
    ],
  },
  {
    id: "create",
    verb: "Create",
    title: "Make something in it.",
    line: "Start a world, a character or a scene. Bring your own model keys; keep every file as Markdown.",
    primary: { href: "/create", label: "Start creating" },
    links: [
      { href: "/worlds/create", label: "Build a world", note: "Begin with one place" },
      { href: "/chat", label: "Talk to a creative partner", note: "Think a scene through" },
      { href: "/imagine", label: "Make images", note: "Concept art and references" },
      { href: "/studio", label: "Studio", note: "Image, audio, video and writing" },
    ],
  },
  {
    id: "become",
    verb: "Become",
    title: "Learn the Gates.",
    line: "The Academy turns each Gate into a practice you can repeat: a lesson, an exercise, a next step.",
    primary: { href: "/become", label: "See the path" },
    links: [
      { href: "/academy", label: "Academy", note: "Courses and progression" },
      { href: "/academy/gate-quiz", label: "Gate quiz", note: "Find where to begin" },
      { href: "/academy/houses", label: "The seven Houses", note: "Institutions of the Academy" },
      { href: "/quiz", label: "Origin quiz", note: "Find your creative class" },
    ],
  },
  {
    id: "play",
    verb: "Play",
    title: "Take a trial.",
    line: "Answer what each Gate asks. Nine trials you can hold or yield, and one Gate that only receives.",
    primary: { href: "/play", label: "Start playing" },
    links: [
      { href: "/play/gate-trials", label: "Gate Trials", note: "Nine questions, one Gate that receives" },
      { href: "/gallery/firstlight-02", label: "Firstlight cooperation trial", note: "Experimental character collection" },
      { href: "/challenges", label: "Creative challenges", note: "Prompts with a finish line" },
      { href: "/arcs", label: "Story arcs", note: "Move through a story graph" },
    ],
  },
] as const;

export interface Door {
  id: string;
  title: string;
  line: string;
  href: string;
  cta: string;
}

/** Read, listen, collect: the three non-journey doors on the home page. */
export const DOORS: readonly Door[] = [
  {
    id: "library",
    title: "Read",
    line: "Published novels, chapter by chapter, and the Library of Arcanea.",
    href: "/library",
    cta: "Open the Library",
  },
  {
    id: "records",
    title: "Listen",
    line: "Arcanea Records: music written for the Gates and the worlds around them.",
    href: "/records",
    cta: "Open Arcanea Records",
  },
  {
    id: "shop",
    title: "Collect",
    line: "Editions, guides and kits for people who build their own worlds.",
    href: "/shop",
    cta: "Browse the shop",
  },
] as const;

/** Every route this experience links to, for tests and the sitemap. */
export const UNIVERSE_ROUTES = [
  "/explore",
  "/play",
  "/play/gate-trials",
  "/become",
  "/sanctuaries",
] as const;
