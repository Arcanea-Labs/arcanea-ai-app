import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SHOP_EDITIONS, editionReleased } from "@/lib/shop/catalog";
import { EditionCard } from "@/components/shop/edition-card";
import { GALLERIES_OF_HOPE } from "@/lib/visual-encyclopedia/galleries-of-hope";
import { HOPE_TIER_PRICING, hopeSalesReadiness } from "@/lib/shop/hope-offers";

const eur = (minor: number) => `€${(minor / 100).toLocaleString("en-US")}`;

const LADDER = [
  {
    id: "open",
    name: "Open",
    size: "Unlimited",
    body: "Free to read and inspect. The World Starter and gallery previews live here, with no certificate.",
  },
  {
    id: "folio",
    name: "Numbered",
    size: "1 of 100",
    body: "Each copy carries its own number and a register entry. Open entry to a gallery.",
  },
  {
    id: "archive",
    name: "Archive",
    size: "1 of 10",
    body: "Ten numbered copies. Story-continuation rights are a planned add-on, not included yet.",
  },
  {
    id: "keystone",
    name: "Keystone",
    size: "1 of 1",
    body: "One panorama per biotope. Planned for reserve auction, never a buy button.",
  },
] as const;

const GRADE = [
  ["Edition size", "How many copies can exist."],
  ["Story significance", "How central the work is to the world it is set in."],
  [
    "Provenance",
    "Generator, model, prompt hash and the name of the human who approved it.",
  ],
] as const;

const CONTINUE_TIERS = [
  ["L1", "Personal continuation", "Write and make for yourself, privately."],
  ["L2", "Derivative", "Publish work built on the character."],
  ["Steward", "Collaborative", "Continue the story alongside Arcanea. A licence, not a canon seat."],
] as const;

export const metadata: Metadata = {
  title: "Shop — worldbuilding kits and original editions",
  description:
    "Explore Arcanea's original art editions and worldbuilding production kits. Inspect a free worked example, editable templates and proposed individual or studio editions.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Arcanea Editions",
    description: "Enter a world worth exploring. Create one of your own.",
    url: "https://www.arcanea.ai/shop",
    type: "website",
  },
};

export default function ShopPage() {
  const hasReleasedEdition = SHOP_EDITIONS.some(editionReleased);
  const readiness = hopeSalesReadiness();
  const hope = GALLERIES_OF_HOPE;
  return (
    <>
      <section className="shop-hero">
        <div className="shop-hero-copy">
          <p className="shop-eyebrow">
            The first collection / {hasReleasedEdition ? "Editions" : "Preview"}
          </p>
          <h1>
            Worlds worth
            <br />
            entering.
            <br />
            <em>Make one yours.</em>
          </h1>
          <p className="shop-intro">
            Art to live with. Stories to carry. A production method for the
            world only you can create.
          </p>
          <div className="shop-inline-actions">
            <Link href="/shop/first-collection-bundle" className="shop-button">
              Enter the collection
            </Link>
            <Link href="/shop/sample" className="shop-text-link">
              Read the free World Starter
            </Link>
          </div>
          <div className="shop-hero-note">
            <span>Preview</span>
            <p>
              Nothing here is on sale yet. Join the founding cohort on an
              edition page and you are told when files are ready. No payment is
              taken before then.
            </p>
          </div>
        </div>
        <figure className="shop-hero-art">
          <Image
            src="/images/sovereign-depths/b03.webp"
            alt="A vast luminous sea creature passes through the arches of a submerged city."
            fill
            sizes="(max-width: 760px) 100vw, 48vw"
            priority
          />
          <figcaption>
            <span>From the Arcanea gallery</span>
            <Link href="/gallery/sovereign-depths">
              Explore Sovereign Depths{" "}
            </Link>
          </figcaption>
        </figure>
      </section>
      <section id="ladder" className="shop-section sg-section" aria-labelledby="ladder-h">
        <div className="shop-section-heading">
          <div>
            <p className="shop-eyebrow">The edition ladder</p>
            <h2 id="ladder-h">
              Four rungs. <em>One honest number each.</em>
            </h2>
          </div>
          <p>
            Scarcity here is a fixed edition size, stated up front and recorded
            in a public register.
          </p>
        </div>
        <ol className="sg-ladder">
          {LADDER.map((r, i) => (
            <li key={r.id} className="sg-rung">
              <span className="sg-rung-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.name}</h3>
              <p className="sg-rung-size">{r.size}</p>
              <p>{r.body}</p>
            </li>
          ))}
        </ol>
        <div className="sg-grade">
          <h3>Provenance grade</h3>
          <p>
            A work is described by three facts, not a score we pick for it.
          </p>
          <dl>
            {GRADE.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section id="hope" className="shop-section sg-section" aria-labelledby="hope-h">
        <div className="shop-section-heading">
          <div>
            <p className="shop-eyebrow">Galleries of Hope / Provisional</p>
            <h2 id="hope-h">
              Six biotopes. <em>Twelve characters, each with a hope.</em>
            </h2>
          </div>
          <p>
            Artwork is not published yet. The plates below are palette studies,
            not images of the work. {readiness.sellable} of {readiness.works}{" "}
            works are on sale.
          </p>
        </div>
        <ul className="sg-biotopes">
          {hope.biotopes.map((b) => (
            <li
              key={b.id}
              className="sg-biotope"
              style={
                {
                  "--a": b.palette[0],
                  "--b": b.palette[1],
                  "--c": b.palette[2],
                } as React.CSSProperties
              }
            >
              <div className="sg-plate" aria-hidden="true" />
              <p className="sg-biotope-meta">
                {b.element} / {b.hope}
              </p>
              <h3>{b.name}</h3>
            </li>
          ))}
        </ul>
        <div className="sg-tiers">
          {hope.rarityTiers
            .slice()
            .reverse()
            .map((t) => {
              const price = HOPE_TIER_PRICING[t.id];
              return (
                <div key={t.id} className="sg-tier">
                  <p className="sg-tier-name">{t.label}</p>
                  <p className="sg-tier-size">
                    {t.editionSize === 1 ? "1 of 1" : `1 of ${t.editionSize}`}
                  </p>
                  <p className="sg-tier-price">
                    {eur(price.priceMinor)}
                    {price.mode === "auction" ? " reserve" : ""}
                  </p>
                  <p className="sg-tier-state">Provisional, not on sale</p>
                </div>
              );
            })}
        </div>
        <Link href="/gallery/galleries-of-hope" className="shop-text-link sg-tap">
          View the Galleries of Hope
        </Link>
      </section>
      <section id="continue" className="shop-section sg-section" aria-labelledby="continue-h">
        <div className="shop-section-heading">
          <div>
            <p className="shop-eyebrow">Continue the story</p>
            <h2 id="continue-h">
              Own a character. <em>Write what happens next.</em>
            </h2>
          </div>
          <p>
            Owners of a numbered work are planned to receive a Character Pack,
            and can run the Arcanea continue command in the Arcanea MCP or
            plugin to pick the story up.
          </p>
        </div>
        <ul className="sg-license">
          {CONTINUE_TIERS.map(([k, n, d]) => (
            <li key={k}>
              <span className="sg-chip">{k}</span>
              <h3>{n}</h3>
              <p>{d}</p>
              <p className="sg-tier-state">Draft, pending counsel review</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="verify" className="shop-section sg-section sg-verify" aria-labelledby="verify-h">
        <div>
          <p className="shop-eyebrow">Provenance register</p>
          <h2 id="verify-h">
            Check a certificate <em>without an account.</em>
          </h2>
          <p>
            Every numbered work gets a certificate id and an entry in a
            hash-chained register. The public record shows the work, tier,
            number, status and signature. It shows no owner.
          </p>
        </div>
        <div className="sg-verify-actions">
          <Link href="/verify" className="shop-button">
            Verify a certificate
          </Link>
          <Link href="/shop/collection" className="shop-text-link sg-tap">
            Your collection
          </Link>
        </div>
      </section>
      <section id="editions" className="shop-section">
        <div className="shop-section-heading">
          <div>
            <p className="shop-eyebrow">A small catalog, with a purpose</p>
            <h2>
              Explore. Create. <em>Carry it forward.</em>
            </h2>
          </div>
          <p>
            Each edition has a defined audience, contents and license. Released
            editions and previews are marked individually; the free sample is
            available now.
          </p>
        </div>
        <div className="shop-editions-grid">
          {SHOP_EDITIONS.map((edition, i) => (
            <EditionCard
              key={edition.slug}
              edition={edition}
              number={String(i + 1).padStart(2, "0")}
            />
          ))}
        </div>
      </section>
      <section className="shop-proof">
        <div className="shop-proof-number">
          The work
          <br />
          <em>before the promise.</em>
        </div>
        <div>
          <h2>Read the scene. Inspect the method.</h2>
          <p>
            The free World Starter contains an original example world, a scene
            that makes its central rule visible, and editable materials to adapt
            for your own project.
          </p>
          <Link href="/shop/sample" className="shop-text-link">
            Open the World Starter{" "}
          </Link>
        </div>
      </section>
      <section className="shop-section shop-field-notes">
        <p className="shop-eyebrow">Field notes</p>
        <h2>
          Give the imagination <em>something to stand on.</em>
        </h2>
        <div className="shop-guide-row">
          <Link href="/shop/guides/worldbuilding-bible">
            <span>01 / Worldbuilding</span>
            <h3>A world bible that earns its pages.</h3>
            <p>
              Start with a rule, a cost and a scene. Add only what the story
              needs.
            </p>
            <span className="shop-text-link">Read the field note </span>
          </Link>
          <Link href="/shop/guides/visual-continuity">
            <span>02 / Art direction</span>
            <h3>Keep a character recognizable.</h3>
            <p>
              Use reference sheets and review decisions across images, scenes
              and tools.
            </p>
            <span className="shop-text-link">Read the field note </span>
          </Link>
          <Link href="/shop/guides/ai-disclosure-canon-provenance">
            <span>03 / Provenance & Legal</span>
            <h3>AI disclosure & canon provenance.</h3>
            <p>
              Review Steam, KDP, and Copyright Office rules with a worked
              canon-state workflow.
            </p>
            <span className="shop-text-link">Read the field note </span>
          </Link>
        </div>
      </section>
    </>
  );
}
