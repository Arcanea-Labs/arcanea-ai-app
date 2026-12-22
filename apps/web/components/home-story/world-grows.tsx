"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BODY, DISPLAY, FOCUS_RING } from "./story-data";

const SEED = "A city that only exists at low tide.";

const STEPS = [
  {
    label: "The place",
    title: "Vell",
    body: "Twice a day the sea pulls back and Vell rises out of the mud. The streets are paved with oyster shell. Every door has a high-water mark painted in the family’s colour.",
  },
  {
    label: "A person",
    title: "Ama Teodor, the bell-keeper",
    body: "She rings the tower bell the moment the water turns, and in forty years she has never once been late. Her brother was, once.",
  },
  {
    label: "A law of the world",
    title: "What the tide takes, it keeps for a year",
    body: "Anything still in the streets when the sea comes in belongs to the sea, people included. A year later, on the same tide, it gives them back.",
  },
  {
    label: "The first line",
    title: null,
    body: "The bell was silent, the water was at her knees, and somewhere under the fish market a door she had nailed shut a year ago began to knock.",
  },
] as const;

const STAGES = STEPS.length + 1;

/** The pinned version needs a tall, wide screen and permission to move. Everyone else gets the plain list. */
const ENHANCE_QUERY =
  "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

export function WorldGrows() {
  const sectionRef = useRef<HTMLElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const media = window.matchMedia(ENHANCE_QUERY);
    const apply = () => setEnhanced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!enhanced || !section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      setStage(Math.min(STAGES - 1, Math.floor(progress * STAGES)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enhanced]);

  const goToStage = (target: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + (travel * (target + 0.5)) / STAGES,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="living-world"
      aria-labelledby="grow-title"
      className={cn("relative", enhanced && "h-[340svh]")}
    >
      <div
        className={cn(
          "px-5 py-20 md:px-10 md:py-28 lg:px-16",
          enhanced && "sticky top-0 flex h-svh items-center md:py-0",
        )}
      >
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <h2
              id="grow-title"
              className={cn(DISPLAY, "text-5xl md:text-6xl lg:text-7xl")}
            >
              Watch a world grow.
            </h2>
            <p className={cn(BODY, "mt-5 max-w-sm")}>
              Here is an example of what one sentence can become.
            </p>
            <figure className="mt-9">
              <blockquote className="text-balance font-serif text-3xl leading-tight text-white md:text-4xl">
                &ldquo;{SEED}&rdquo;
              </blockquote>
              <figcaption className="mt-3 text-[17px] text-[var(--arc-brand-arcanean-gold)]">
                The first idea
              </figcaption>
            </figure>

            {enhanced && (
              <nav aria-label="Stages of the world" className="mt-9">
                <ol>
                  {STEPS.map((step, index) => {
                    const active = stage === index + 1;
                    return (
                      <li key={step.label}>
                        <button
                          type="button"
                          onClick={() => goToStage(index + 1)}
                          aria-current={active ? "step" : undefined}
                          className={cn(
                            "flex min-h-11 items-center gap-3 rounded text-[17px] transition-colors",
                            FOCUS_RING,
                            active
                              ? "text-white"
                              : "text-white/60 hover:text-white",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-px w-10 origin-left transition-transform duration-500",
                              active
                                ? "bg-[var(--arc-brand-arcanean-gold)]"
                                : "scale-x-50 bg-white/40",
                            )}
                          />
                          {step.label}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}
          </div>

          <ol
            aria-label="The world, built from that idea"
            className="flex flex-col gap-10 lg:gap-8"
          >
            {STEPS.map((step, index) => {
              const active = enhanced && stage === index + 1;
              const past = enhanced && stage > index + 1;
              const future = enhanced && stage < index + 1;
              return (
                <li
                  key={step.label}
                  className={cn(
                    "border-l border-white/15 pl-6 transition-[opacity,transform,border-color] duration-700 ease-out md:pl-8",
                    active && "border-[var(--arc-brand-arcanean-gold)]",
                    past && "opacity-60",
                    future && "translate-y-3 opacity-10",
                  )}
                >
                  <p className="text-[17px] text-[var(--arc-brand-arcanean-gold)]">
                    {step.label}
                  </p>
                  {step.title ? (
                    <h3 className="mt-1 font-serif text-2xl leading-snug text-white md:text-[1.75rem]">
                      {step.title}
                    </h3>
                  ) : null}
                  <p
                    className={cn(
                      "mt-2 max-w-xl",
                      step.title
                        ? BODY
                        : "text-pretty font-serif text-2xl italic leading-snug text-white md:text-[1.75rem]",
                    )}
                  >
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
