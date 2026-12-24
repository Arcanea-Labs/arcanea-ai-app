"use client";

import Image from "next/image";
import Link from "next/link";
import { trackCtaClick } from "@/lib/analytics/track";
import { cn } from "@/lib/utils";
import { BODY, DISPLAY, PRIMARY_ACTION, STORY_GUARDIANS } from "./story-data";

const guardian = STORY_GUARDIANS.find((item) => item.name === "Lyria");

export function Closing() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate overflow-hidden"
    >
      {guardian ? (
        <div className="relative h-[52svh] md:h-[60svh] lg:absolute lg:inset-y-0 lg:left-[30%] lg:right-0 lg:-z-10 lg:h-auto">
          <Image
            src={guardian.src}
            alt={guardian.alt}
            fill
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-cover object-[50%_30%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--arc-cosmic-void)_0%,transparent_22%,transparent_60%,var(--arc-cosmic-void)_100%)] lg:bg-[linear-gradient(to_right,var(--arc-cosmic-void)_0%,transparent_35%),linear-gradient(to_bottom,var(--arc-cosmic-void)_0%,transparent_20%,transparent_80%,var(--arc-cosmic-void)_100%)]"
          />
        </div>
      ) : null}
      <div className="relative -mt-16 px-5 pb-20 md:px-10 lg:mt-0 lg:flex lg:min-h-[85svh] lg:items-center lg:px-16 lg:py-24">
        <div className="max-w-xl">
          <h2
            id="closing-title"
            className={cn(DISPLAY, "text-5xl md:text-6xl lg:text-7xl")}
          >
            What is the first thing you know about your world?
          </h2>
          <p className={cn(BODY, "mt-6 max-w-md")}>
            Write it down. You can change everything after it.
          </p>
          <Link
            href="/worlds/create"
            onClick={() =>
              trackCtaClick({ cta: "start_world", location: "home_final" })
            }
            className={cn(PRIMARY_ACTION, "mt-9")}
          >
            Start your world
          </Link>
        </div>
      </div>
    </section>
  );
}
