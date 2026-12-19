"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  VolumeX,
  Play,
  RotateCcw,
} from "lucide-react";
import s from "./forge.module.css";

const art = (id: string) => "/images/weight-of-wonders/" + id + ".webp";
const scenes = [
  [
    "Glassroot Hunger",
    "glassroot-hunger",
    "A lone traveler stands beneath a colossal creature in a flooded vault.",
  ],
  [
    "The Storm Orchard",
    "storm-orchard",
    "A hillside orchard overlooks a city built across a gorge.",
  ],
  [
    "The Brine Tribunal",
    "brine-tribunal",
    "A canal cuts through a great stone hall in the last light of day.",
  ],
];
const studios = [
  [
    "Character",
    "Give a stranger a reason to stay.",
    "/guardians/v3/lyssandria-hero-v3.webp",
    "Build a Character Bible",
    "/studios/character",
    "Who would your character cross a sea to find? Write their first line before you give them a name.",
  ],
  [
    "World",
    "Write the rule of the river.",
    art("breathing-city"),
    "Explore worlds",
    "/worlds",
    "Every bridge in this city has a price. The keeper takes a memory of the opposite shore. Where would you put the market?",
  ],
  [
    "Game",
    "Make the ground give way.",
    art("glassroot-sepulchre"),
    "Play the Hollow Root",
    "/bestiary/hollow-root",
    "In the Sinking Hall, a gesture triples your weight. Watch the platforms before you choose what to carry.",
  ],
  [
    "Story",
    "Let a single detail betray a secret.",
    art("unreturned-names"),
    "Open the writing studio",
    "/studio/author",
    "Ila had spent seven years learning to splice a rope in the dark. That was how she knew the fourth name was her brother’s.",
  ],
  [
    "Music",
    "Score the moment before the bell.",
    art("spawning-stair"),
    "Open the music studio",
    "/music-studio",
    "A low note for the water. Three bright overtones for the bells. Listen to the crossing below, then write the sound of the shore.",
  ],
  [
    "Cinema",
    "Show the scale of a promise.",
    art("qorath"),
    "Open the cinema studio",
    "/cinema-studio",
    "Start close on the silver thread. Cut to the river from above. Hold until the boat disappears beneath the first bridge.",
  ],
];
const character = "/studios/character";
function Action({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className={s.action} href={href}>
      {children}
      <ArrowUpRight size={19} />
    </Link>
  );
}
function Score() {
  const audio = useRef<AudioContext | null>(null);
  const [on, set] = useState(false),
    [error, fail] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  async function toggle() {
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
      set(false);
      return;
    }
    try {
      const ctx = new AudioContext();
      audio.current = ctx;
      await ctx.resume();
      if (audio.current !== ctx) return;
      set(true);
      fail(false);
      const start = ctx.currentTime;
      const notes = [
        146.83, 220, 329.63, 440, 293.66, 246.94, 196, 220, 130.81, 196, 293.66,
        392, 329.63, 246.94, 220, 146.83,
      ];
      notes.forEach((f, i) => {
        for (const overtone of [1, 2.003, 3.01]) {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain(),
            t = start + i * 0.78;
          osc.frequency.value = f * overtone;
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(0.065 / overtone, t + 0.055);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.4 / overtone);
          osc.start(t);
          osc.stop(t + 3.5);
          if (i === notes.length - 1 && overtone === 1)
            osc.onended = () => {
              if (audio.current === ctx) {
                void ctx.close();
                audio.current = null;
                set(false);
              }
            };
        }
      });
    } catch {
      void audio.current?.close();
      audio.current = null;
      set(false);
      fail(true);
    }
  }
  return (
    <button className={s.sound} onClick={toggle} aria-pressed={on}>
      {on ? <VolumeX size={18} /> : <AudioLines size={18} />}
      {error ? "Retry sound" : on ? "Stop music" : "Play score"}
    </button>
  );
}
function Opening() {
  const [index, show] = useState(0);
  const [title, id, alt] = scenes[index];
  return (
    <section className={s.hero} aria-label="Scenes from Arcanea">
      <Image
        key={id}
        className={s.heroArt}
        src={art(id)}
        alt={alt}
        fill
        priority
        sizes="100vw"
        quality={85}
      />
      <div className={s.copy}>
        <h1>
          Build worlds
          <br />
          of your own.
        </h1>
        <p>
          Create characters, games, stories, music and entire universes with AI.
          Explore the knowledge, tools and creative systems behind extraordinary
          worlds.
        </p>
        <div className={s.actions}>
          <Action href={character}>Start creating</Action>
          <a href="#crossing" className={s.explore}>
            Explore Arcanea <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <div className={s.rail}>
        <Score />
        <div className={s.slides}>
          <span aria-live="polite">
            <small>0{index + 1} / 03</small>
            {title}
          </span>
          <button
            aria-label="Previous landscape"
            onClick={() => show((index + 2) % 3)}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            aria-label="Next landscape"
            onClick={() => show((index + 1) % 3)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
function Encounter() {
  const [step, go] = useState<"begin" | "drift" | "ring" | "lost">("begin");
  const ending = step === "ring" || step === "lost";
  return (
    <section id="crossing" className={s.chapter}>
      <h2>
        One character.
        <br />
        Endless possibilities.
      </h2>
      <div className={s.encounter}>
        <div className={s.frame}>
          <Image
            src={art(
              step === "begin"
                ? "vesrane"
                : step === "lost"
                  ? "unreturned-names"
                  : step === "ring"
                    ? "brine-tribunal"
                    : "breathing-city",
            )}
            alt=""
            fill
            sizes="(max-width:760px) 100vw, 48vw"
          />
        </div>
        <div className={s.script}>
          <small>Playable story · Reed Quay</small>
          <h3 aria-live="polite">
            {
              {
                begin: "Ila Venn",
                drift: "One knot left.",
                ring: "A name in the rope.",
                lost: "The river recedes.",
              }[step]
            }
          </h3>
          <p aria-live="polite">
            {
              {
                begin:
                  "Ila can bring her brother home with one ring of the ferry bell. Two knots hold the boat. Does she wait to read the names woven into the rope?",
                drift:
                  "One knot slips under the rail. Three ferrymen have left their names here. A fourth, her brother’s, is half sewn.",
                ring: "Her brother steps ashore. His name tightens on the rope. Tomorrow he takes the oar, and Ila must find a way to bring him home again.",
                lost: "Mud closes around the keel. The old ferryman keeps his post. On the far bank her brother lights a lamp.",
              }[step]
            }
          </p>
          <div className={s.actions}>
            {ending ? (
              <>
                <Action href={character + "?example=ila"}>Rewrite Ila</Action>
                <button onClick={() => go("begin")}>
                  <RotateCcw size={16} /> Replay
                </button>
              </>
            ) : (
              <>
                <button className={s.action} onClick={() => go("ring")}>
                  <Play size={16} /> Ring the bell
                </button>
                <button onClick={() => go(step === "begin" ? "drift" : "lost")}>
                  Drift {step === "drift" ? "again" : "closer"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
function Directory() {
  const [selected, select] = useState(0);
  const item = studios[selected];
  return (
    <section className={s.chapter} id="studios">
      <h2>The studios</h2>
      <div className={s.directory}>
        <div className={s.list}>
          {studios.map(([name], i) => (
            <button
              key={name}
              onClick={() => select(i)}
              aria-pressed={i === selected}
            >
              <small>0{i + 1}</small>
              {name}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div className={s.feature}>
          <Image
            key={item[2]}
            src={item[2]}
            fill
            sizes="(max-width:760px) 100vw, 60vw"
            alt=""
          />
          <div>
            <h3>{item[1]}</h3>
            <Action href={"/studios/" + item[0].toLowerCase()}>
              Enter {item[0]} Studio
            </Action>
          </div>
        </div>
      </div>
    </section>
  );
}
export function StudioIndex() {
  return (
    <div className={s.root}>
      <h1 className={s.intro}>Choose your craft.</h1>
      <Directory />
      <Encounter />
    </div>
  );
}
export function StudioFocus({ discipline }: { discipline: string }) {
  const item = studios.find((i) => i[0].toLowerCase() === discipline)!;
  return (
    <div className={s.root}>
      <section className={s.feature}>
        <Image src={item[2]} alt="" fill priority sizes="100vw" />
        <div>
          <Link href="/studios">← All studios</Link>
          <h1>{item[0]} Studio</h1>
          <p>{item[5]}</p>
          <div className={s.actions}>
            <Action href={item[4]}>{item[3]}</Action>
            {discipline === "music" && <Score />}
          </div>
        </div>
      </section>
      <Encounter />
      <Directory />
    </div>
  );
}
function Guild() {
  const [status, set] = useState("");
  return (
    <section className={s.guild}>
      <Image src={art("storm-orchard")} fill sizes="100vw" alt="" />
      <div>
        <h2>Join the Founding Guild</h2>
        <p>
          We’re preparing a year of Intelligence access, the Character &amp;
          Worldbuilding Toolkit and shared creation challenges. Managed compute
          is separate.
        </p>
        <p>
          Proposed price €297 for 12 months. Join the interest list for dates
          and terms. No payment or commitment.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const email = new FormData(e.currentTarget).get("email");
            set("Saving…");
            try {
              const r = await fetch("/api/waitlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, source: "founding_guild" }),
              });
              const body = await r.json();
              if (!r.ok || !body.success) throw Error();
              set("You’re on the interest list.");
            } catch {
              set("Couldn’t save your email. Please try again.");
            }
          }}
        >
          <input
            required
            type="email"
            name="email"
            aria-label="Email for Guild updates"
            autoComplete="email"
            placeholder="Your email address"
          />
          <button className={s.action} disabled={status === "Saving…"}>
            Join the list <ArrowRight size={17} />
          </button>
        </form>
        <p role="status">{status}</p>
      </div>
    </section>
  );
}
export function WorldForge() {
  return (
    <div className={s.root}>
      <Opening />
      <Encounter />
      <Directory />
      <section className={s.paper}>
        <div>
          <small>Arcanea Intelligence</small>
          <h2>What makes a world legendary?</h2>
          <p>
            The ground rises before a Gravity-Shaper strikes. That small warning
            gives a player time to act. Study how the Hollow Root teaches a rule
            through a creature, a place and a tool.
          </p>
          <Action href="/bestiary/hollow-root">Try the field trial</Action>
        </div>
        <div className={s.frame}>
          <Image
            src="/images/sovereign-depths/b15.webp"
            fill
            sizes="(max-width:760px) 100vw, 42vw"
            alt="A colossal figure of roots towering over a forest crossing"
          />
        </div>
      </section>
      <section className={s.chapter}>
        <h2>Your AI creative team</h2>
        <div className={s.split}>
          <p>
            Give a writing assistant your character’s source notes. Ask it to
            find a contradiction, quote the evidence and leave the decision to
            you.
          </p>
          <div>
            <Action href="/skills">Browse skills</Action>
            <Link href="/developers">Developer tools and MCP ↗</Link>
            <a href="https://github.com/Arcanea-Labs/arcanea-ai-app/tree/main/packages/arcanea-mcp">
              Read the server setup ↗
            </a>
          </div>
        </div>
      </section>
      <section className={s.chapter}>
        <h2>From player to creator</h2>
        <div className={s.tracks}>
          {[
            ["Gamers", "Survive the Hollow Root", "/bestiary/hollow-root"],
            ["Game developers", "Design a first encounter", "/studios/game"],
            ["Authors", "Write the next scene", "/studios/story"],
            ["Musicians", "Score a crossing", "/studios/music"],
            ["Streamers", "Build a recurring character", character],
            ["Independent studios", "Explore production kits", "/shop"],
          ].map(([who, task, url]) => (
            <Link key={who} href={url}>
              <small>{who}</small>
              <span>
                {task} <ArrowUpRight size={20} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <Guild />
      <div className={s.mark} aria-hidden>
        Arcanea
      </div>
    </div>
  );
}
