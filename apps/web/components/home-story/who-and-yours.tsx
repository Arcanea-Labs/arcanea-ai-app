import Link from "next/link";
import { cn } from "@/lib/utils";
import { BODY, DISPLAY, QUIET_LINK } from "./story-data";

const PEOPLE = [
  {
    role: "The novelist",
    line: "Keep the characters, places and laws in one saved world, so you can check chapter twenty against chapter two.",
  },
  {
    role: "The game designer",
    line: "Draft the places, powers and rules, then push on them until they hold.",
  },
  {
    role: "The filmmaker",
    line: "Shape the characters, the locations and a first scene you can hand to a crew.",
  },
] as const;

/** Each line restates what the product and the privacy policy already say. */
const PROMISES = [
  "You own what you make, and Arcanea takes no share of it.",
  "Chat on your own provider key, with no Arcanea markup.",
  "Download your drafts as JSON and your chats as Markdown.",
  "Arcanea does not train models on your work without your consent.",
] as const;

export function WhoItIsFor() {
  return (
    <section
      aria-labelledby="who-title"
      className="px-5 py-20 md:px-10 md:py-28 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="who-title"
          className={cn(DISPLAY, "text-5xl md:text-6xl lg:text-7xl")}
        >
          Who it is for.
        </h2>
        <ul className="mt-10">
          {PEOPLE.map((person) => (
            <li
              key={person.role}
              className="grid gap-2 border-t border-white/10 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-baseline md:gap-12 md:py-9"
            >
              <h3 className="font-serif text-3xl leading-tight text-white md:text-5xl">
                {person.role}
              </h3>
              <p className={cn(BODY, "max-w-lg md:text-xl")}>{person.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhatStaysYours() {
  return (
    <section
      id="sovereignty"
      aria-labelledby="yours-title"
      className="px-5 py-20 md:px-10 md:py-28 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12">
        <h2 id="yours-title" className={cn(DISPLAY, "text-5xl md:text-6xl")}>
          What stays yours.
        </h2>
        <div>
          <ul className="flex flex-col gap-6">
            {PROMISES.map((line) => (
              <li
                key={line}
                className="flex gap-4 text-pretty font-serif text-2xl leading-snug text-white md:text-3xl"
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.6em] h-px w-5 shrink-0 bg-[var(--arc-brand-arcanean-gold)]"
                />
                {line}
              </li>
            ))}
          </ul>
          <Link href="/privacy" className={cn(QUIET_LINK, "mt-8")}>
            Read the privacy policy
          </Link>
        </div>
      </div>
    </section>
  );
}
