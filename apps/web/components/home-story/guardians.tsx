"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "@/lib/phosphor-icons";
import {
  BODY,
  DISPLAY,
  FOCUS_RING,
  QUIET_LINK,
  STORY_GUARDIANS,
} from "./story-data";

const PAGER = `flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white/60 disabled:cursor-default disabled:opacity-30 ${FOCUS_RING}`;

export function Guardians() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sync = () => {
      setAtStart(track.scrollLeft < 8);
      setAtEnd(track.scrollLeft + track.clientWidth > track.scrollWidth - 8);
    };
    sync();
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      track.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("figure");
    const step = card
      ? card.getBoundingClientRect().width + 16
      : track.clientWidth * 0.8;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: step * direction,
      behavior: still ? "auto" : "smooth",
    });
  };

  return (
    <section aria-labelledby="guardians-title" className="py-20 md:py-28">
      <div className="flex flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-10 lg:px-16">
        <div className="max-w-xl">
          <h2
            id="guardians-title"
            className={cn(DISPLAY, "text-5xl md:text-6xl lg:text-7xl")}
          >
            Meet the Guardians.
          </h2>
          <p className={cn(BODY, "mt-5")}>
            Arcanea is a world too. Ten figures of glass and light keep its
            Gates. Here are seven of them.
          </p>
          <Link href="/lore/guardians" className={cn(QUIET_LINK, "mt-2")}>
            Meet all ten
          </Link>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={atStart}
            aria-label="Previous Guardians"
            aria-controls="guardian-track"
            className={PAGER}
          >
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={atEnd}
            aria-label="Next Guardians"
            aria-controls="guardian-track"
            className={PAGER}
          >
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        id="guardian-track"
        ref={trackRef}
        role="region"
        aria-label="Guardian portraits, scroll sideways"
        tabIndex={0}
        className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] md:scroll-px-10 md:px-10 lg:scroll-px-16 lg:px-16 [&::-webkit-scrollbar]:hidden"
      >
        {STORY_GUARDIANS.map((guardian) => (
          <figure
            key={guardian.name}
            className="group relative w-[82vw] max-w-[28rem] shrink-0 snap-start overflow-hidden rounded-2xl md:w-[24rem] lg:w-[27rem]"
          >
            <div className="relative aspect-[4/5]">
              <Image
                src={guardian.src}
                alt={guardian.alt}
                fill
                sizes="(min-width: 1024px) 27rem, (min-width: 768px) 24rem, 82vw"
                className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                style={{ objectPosition: guardian.position }}
              />
            </div>
            <figcaption className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-[color-mix(in_srgb,var(--arc-cosmic-void)_85%,transparent)] p-4 backdrop-blur-md">
              <p className="font-serif text-2xl leading-tight text-white">
                {guardian.name}
              </p>
              <p className="mt-1 text-pretty text-[17px] leading-snug text-white/90">
                {guardian.line}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
