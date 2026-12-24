import { Closing } from "./closing";
import { FinishedWorld } from "./finished-world";
import { Guardians } from "./guardians";
import { Questions } from "./questions";
import { WhatStaysYours, WhoItIsFor } from "./who-and-yours";
import { WorldGrows } from "./world-grows";

/** The homepage below the opening: one story, told once. */
export function HomeStory() {
  return (
    <div className="bg-[var(--arc-cosmic-void)] [--story-gold:var(--arc-emblem-champagne)]">
      <WorldGrows />
      <Guardians />
      <FinishedWorld />
      <WhoItIsFor />
      <WhatStaysYours />
      <Questions />
      <Closing />
    </div>
  );
}
