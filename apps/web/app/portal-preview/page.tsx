import Link from "next/link";

const directions = [
  { title: "The First Light", description: "Explore a world through its places, stories and people.", href: "/library", action: "Explore the library" },
  { title: "Living Intelligence", description: "Discover creative practices and prompts for working with AI.", href: "/sanctum", action: "Explore the Sanctum" },
  { title: "World Foundry", description: "Start with a worked scene and editable continuity records.", href: "/shop/sample", action: "Get the World Starter" },
] as const;

export default function PortalPreview() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-12">
      <header className="max-w-3xl">
        <p className="text-sm opacity-70">Arcanea / Portal direction review</p>
        <h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-7xl">Build living worlds.</h1>
        <p className="mt-6 text-lg leading-relaxed opacity-80">Explore the creative multiverse through three existing entry points. This is a review edition, not a replacement for the homepage.</p>
        <Link href="/shop/sample" className="mt-8 inline-flex min-h-12 items-center rounded-lg border border-current px-5">Start with the free World Starter</Link>
      </header>
      <section aria-label="Portal directions" className="mt-20 space-y-12">
        {directions.map((direction, index) => (
          <article key={direction.title} className="grid gap-5 border-t border-current/20 py-8 md:grid-cols-[1fr_2fr]">
            <p className="text-sm opacity-60">Direction {index + 1}</p>
            <div>
              <h2 className="text-3xl font-semibold">{direction.title}</h2>
              <p className="mt-4 leading-relaxed opacity-80">{direction.description}</p>
              <Link href={direction.href} className="mt-5 inline-flex min-h-12 items-center underline underline-offset-4">{direction.action}</Link>
            </div>
          </article>
        ))}
      </section>
      <Link href="/" className="inline-flex min-h-12 items-center underline underline-offset-4">Return to Arcanea</Link>
    </main>
  );
}
