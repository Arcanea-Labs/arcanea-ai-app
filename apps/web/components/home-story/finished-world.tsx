import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BODY, DISPLAY, FOCUS_RING, QUIET_LINK } from "./story-data";

const COVER = "/images/books/heart-of-pyrathis-cover-v2.png";
const BOOK = "/books/heart-of-pyrathis";

const MORE = [
  {
    href: "/gallery/firstlight-02",
    title: "The Kindred Realms",
    line: "Ten characters with their stories, painted scenes and reference sheets.",
  },
  {
    href: "/shop/sample",
    title: "The free World Starter",
    line: "One worked example with its finished scene. No account needed.",
  },
  {
    href: "https://suno.com/playlist/898c6c67-1b25-495f-82ce-53d9139d9a25",
    title: "Arcanean Choir",
    line: "Music from the world, on Suno.",
  },
] as const;

export function FinishedWorld() {
  return (
    <section
      aria-labelledby="book-title"
      className="relative isolate overflow-hidden px-5 py-20 md:px-10 md:py-28 lg:px-16"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_30%_50%,color-mix(in_srgb,var(--story-gold)_16%,transparent),transparent_75%)]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <Image
          src={COVER}
          alt="Cover of The Heart of Pyrathis: a boy stands on a cliff edge above a canyon of lava, facing volcanic mountains, while a dragon of smoke spreads its wings overhead."
          width={848}
          height={1264}
          sizes="(min-width: 768px) 40vw, 19rem"
          className="mx-auto h-auto w-full max-w-[19rem] rounded-md shadow-2xl shadow-black/80 md:max-w-none"
        />
        <div>
          <h2
            id="book-title"
            className={cn(DISPLAY, "text-5xl md:text-6xl lg:text-7xl")}
          >
            Step into a world someone has already built.
          </h2>
          <p className={cn(BODY, "mt-6 max-w-xl")}>
            A Cinderfang who cannot shift, a dying dragon, and a descent to the
            core of a grieving planet. The Heart of Pyrathis is part of the
            Arcanea Saga, written in the open, chapter by chapter.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={`${BOOK}/the-cold-season`}
              className={`inline-flex min-h-12 items-center rounded-xl border border-[var(--arc-brand-atlantean-teal)] px-5 text-[17px] font-semibold text-[var(--arc-brand-atlantean-teal)] transition-colors hover:bg-[var(--arc-brand-atlantean-teal)] hover:text-[var(--arc-cosmic-void)] ${FOCUS_RING}`}
            >
              Read the first chapter
            </Link>
            <Link href={BOOK} className={QUIET_LINK}>
              About the book
            </Link>
          </div>
        </div>
      </div>
      <ul className="mx-auto mt-14 grid max-w-6xl gap-x-12 border-t border-white/10 md:mt-20 md:grid-cols-3">
        {MORE.map((item) => (
          <li
            key={item.href}
            className="border-b border-white/10 py-5 md:border-b-0 md:py-7"
          >
            <Link href={item.href} className={QUIET_LINK}>
              {item.title}
            </Link>
            <p className={BODY}>{item.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
