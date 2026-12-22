import { Closing } from "./closing";
import { FinishedWorld } from "./finished-world";
import { Guardians } from "./guardians";
import { Questions } from "./questions";
import { WhatStaysYours, WhoItIsFor } from "./who-and-yours";
import { WorldGrows } from "./world-grows";

/** The homepage below the opening: one story, told once. */
export function HomeStory() {
  return (
    // The brand gold is a bright yellow. The story uses a quieter antique gold for small details.
    <div className="bg-[var(--arc-cosmic-void)] [--story-gold:rgb(196_170_118)]">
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
