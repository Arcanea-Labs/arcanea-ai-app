"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { brand } from "@arcanea/design-system/tokens";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import { MotionProvider, m, EASE } from "@/lib/motion";
import { useAuth } from "@/lib/auth/context";
import { createClient } from "@/lib/supabase/client";
import { updateProfile } from "@/lib/database/services/profile-service";
import { useBeginState } from "@/lib/onboarding/store";
import {
  EMPTY_BEGIN_STATE,
  GATES,
  GATE_BY_ID,
  MAKER_KINDS,
  QUESTIONS,
  composeFirstPage,
  matchGate,
  needsDarkInk,
  type MakerKind,
} from "@/lib/onboarding/gates";
import { GateRings } from "./gate-rings";
import {
  BackLink,
  Choice,
  GuardianPortrait,
  Heading,
  PrimaryButton,
  SERIF,
} from "./parts";

type Stage =
  "threshold" | "maker" | "q0" | "q1" | "q2" | "reveal" | "seed" | "page";

const STAGES: Stage[] = [
  "threshold",
  "maker",
  "q0",
  "q1",
  "q2",
  "reveal",
  "seed",
  "page",
];
const NEUTRAL = brand.atlanteanTeal;
const SEEDS = [
  "A city that remembers everyone who left it",
  "A song that only plays for the person who needs it",
  "A tool that finishes the sentence I cannot",
];

/** Keep in step with how account chat is actually provisioned. */
const CHAT_NOTE = "Chat runs on your own provider key.";

export default function BeginExperience() {
  return (
    <MotionProvider>
      <Scene />
    </MotionProvider>
  );
}

function Scene() {
  const reduced = !!useReducedMotion();
  const router = useRouter();
  const params = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const [stored, update] = useBeginState();
  const ready = stored !== null;
  const state = stored ?? EMPTY_BEGIN_STATE;
  // A finished run opens on its card; everything else starts at the threshold.
  const [override, setStage] = useState<Stage | null>(null);
  const stage: Stage =
    override ?? (state.completedAt && state.gate ? "page" : "threshold");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "failed">(
    "idle",
  );
  const saveStarted = useRef(false);
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the new scene's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (ready) headingRef.current?.focus({ preventScroll: true });
  }, [stage, ready]);

  const gate = state.gate ? GATE_BY_ID[state.gate] : null;
  const accent = gate?.color ?? NEUTRAL;
  const dark = needsDarkInk(accent);
  // Raw accents such as Sight's deep blue fail contrast as small text on near-black; lift them for text.
  const accentText = `color-mix(in srgb, ${accent} 62%, white)`;
  const index = STAGES.indexOf(stage);
  const lit = Math.min(10, Math.round((index / (STAGES.length - 1)) * 10));
  const focus =
    gate && index >= STAGES.indexOf("reveal") ? GATES.indexOf(gate) : null;

  const go = useCallback((s: Stage) => setStage(s), []);
  const back = () => go(STAGES[Math.max(0, index - 1)]);

  const choose = (qIndex: number, optionId: string) => {
    const q = QUESTIONS[qIndex];
    const answers = { ...state.answers, [q.id]: optionId };
    const next: Stage =
      qIndex === QUESTIONS.length - 1 ? "reveal" : (`q${qIndex + 1}` as Stage);
    update((s) => ({
      ...s,
      answers,
      gate: qIndex === QUESTIONS.length - 1 ? matchGate(answers).id : s.gate,
    }));
    window.setTimeout(() => go(next), reduced ? 0 : 280);
  };

  const page = useMemo(
    () =>
      gate
        ? composeFirstPage({ gate, maker: state.maker, seed: state.seed })
        : null,
    [gate, state.maker, state.seed],
  );

  const finish = () => {
    update((s) => ({ ...s, completedAt: new Date().toISOString() }));
    go("page");
  };

  const restart = () => {
    update(() => EMPTY_BEGIN_STATE);
    setSaveStatus("idle");
    saveStarted.current = false;
    go("threshold");
  };

  // Signed-in people get the result written to their profile. A failure here must
  // never block the card: the profile write is a convenience, not the product.
  useEffect(() => {
    if (stage !== "page" || !user || !gate || saveStarted.current) return;
    saveStarted.current = true;
    const supabase = createClient();
    updateProfile(supabase, user.id, {
      guardian: gate.guardian as Parameters<
        typeof updateProfile
      >[2]["guardian"],
      activeGate: gate.gate as Parameters<
        typeof updateProfile
      >[2]["activeGate"],
      gatesOpen: 1,
      metadata: {
        onboardingComplete: true,
        onboardingDate: new Date().toISOString(),
        onboardingVersion: "begin-1",
        makerKind: state.maker,
        firstSeed: state.seed || null,
      },
    })
      .then(() => setSaveStatus("saved"))
      .catch(() => setSaveStatus("failed"));
  }, [stage, user, gate, state.maker, state.seed]);

  const copyCard = async () => {
    if (!page) return;
    const text = [
      `${page.gate.gate} Gate · ${page.gate.hz} Hz · ${page.gate.guardian}`,
      page.epigraph ? `Your original text\n${state.seed}` : "",
      [
        "Arcanea starter template",
        page.charge,
        ...page.moves.map((mv, i) => `${i + 1}. ${mv}`),
      ].join("\n"),
      "Source: https://arcanea.ai/begin · begin-1",
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const fromAccount = params.get("from") === "account";
  const fade = {
    initial: reduced ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: reduced ? { opacity: 0 } : { opacity: 0, y: -10 },
    transition: { duration: reduced ? 0 : 0.5, ease: EASE.smooth },
  } as const;

  return (
    <div
      className="relative isolate -mt-[var(--nav-h)] min-h-[100svh] overflow-hidden bg-[var(--arc-cosmic-void)] text-white"
      style={{ ["--begin-accent" as string]: accent }}
    >
      <GateRings lit={lit} focus={focus} accent={accent} reduced={reduced} />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="rounded text-xs tracking-[0.3em] text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--begin-accent)]"
        >
          ARCANEA
        </Link>
        <div
          role="progressbar"
          aria-label="Progress through the Ten Gates"
          aria-valuemin={0}
          aria-valuemax={10}
          aria-valuenow={lit}
          className="flex gap-1"
        >
          {GATES.map((g, i) => (
            <span
              key={g.id}
              className="h-1 w-3 rounded-full transition-colors duration-500 sm:w-5"
              style={{
                background: i < lit ? accent : "rgba(255,255,255,0.12)",
              }}
            />
          ))}
        </div>
        {user || fromAccount ? (
          <Link
            href="/dashboard"
            className="rounded text-xs text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--begin-accent)]"
          >
            Skip
          </Link>
        ) : (
          <Link
            href="/auth/login?next=%2Fbegin"
            className="rounded text-xs text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--begin-accent)]"
          >
            Sign in
          </Link>
        )}
      </header>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-3xl flex-col items-center justify-center px-5 pb-28 pt-24 text-center sm:px-8">
        <div aria-live="polite" className="sr-only">
          {ready ? `Scene ${index + 1} of ${STAGES.length}` : ""}
        </div>

        {ready && (
          <AnimatePresence mode="wait">
            {stage === "threshold" && (
              <m.section
                key="threshold"
                {...fade}
                aria-labelledby="h-threshold"
              >
                <p className="mb-6 text-[11px] uppercase tracking-[0.4em] text-white/45">
                  Before the first gate
                </p>
                <h1
                  id="h-threshold"
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-5xl leading-[1.05] outline-none sm:text-7xl"
                  style={SERIF}
                >
                  There was light,
                  <br />
                  <span className="italic text-white/70">
                    and the dark that holds it.
                  </span>
                </h1>
                <m.p
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    delay: reduced ? 0 : 1.4,
                    duration: reduced ? 0 : 1,
                  }}
                  className="mx-auto mt-8 max-w-md text-base text-white/60"
                >
                  Ten Gates open the way to making things. Answer three
                  questions and a Guardian will meet you at yours.
                </m.p>
                <m.div
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduced ? 0 : 2,
                    duration: reduced ? 0 : 0.8,
                    ease: EASE.smooth,
                  }}
                  className="mt-10"
                >
                  <PrimaryButton dark={dark} onClick={() => go("maker")}>
                    Approach the first gate
                  </PrimaryButton>
                  <p className="mt-4 text-xs text-white/40">
                    About a minute. No account needed.
                  </p>
                </m.div>
              </m.section>
            )}

            {stage === "maker" && (
              <m.section
                key="maker"
                {...fade}
                aria-labelledby="h-maker"
                className="w-full"
              >
                <Heading id="h-maker" refEl={headingRef}>
                  What do you make?
                </Heading>
                <div className="mx-auto mt-10 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {MAKER_KINDS.map((k) => (
                    <Choice
                      key={k.id}
                      label={k.label}
                      line={k.line}
                      selected={state.maker === k.id}
                      onClick={() => {
                        update((s) => ({ ...s, maker: k.id as MakerKind }));
                        window.setTimeout(() => go("q0"), reduced ? 0 : 280);
                      }}
                    />
                  ))}
                </div>
                <BackLink onClick={back} />
              </m.section>
            )}

            {(stage === "q0" || stage === "q1" || stage === "q2") && (
              <QuestionScene
                key={stage}
                qIndex={Number(stage[1])}
                selected={state.answers[QUESTIONS[Number(stage[1])].id]}
                onChoose={choose}
                onBack={back}
                headingRef={headingRef}
                fade={fade}
              />
            )}

            {stage === "reveal" && gate && (
              <m.section
                key="reveal"
                {...fade}
                aria-labelledby="h-reveal"
                className="w-full"
              >
                <p
                  className="text-[11px] uppercase tracking-[0.4em]"
                  style={{ color: accentText }}
                >
                  {gate.gate} Gate · {gate.hz} Hz
                </p>
                <GuardianPortrait gate={gate} reduced={reduced} />
                <h2
                  id="h-reveal"
                  ref={headingRef}
                  tabIndex={-1}
                  className="mt-6 text-5xl outline-none sm:text-6xl"
                  style={SERIF}
                >
                  {gate.guardian} is waiting.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-base text-white/65">
                  Guardian of {gate.domain.toLowerCase()}. {gate.charge}
                </p>
                <div className="mt-10">
                  <PrimaryButton dark={dark} onClick={() => go("seed")}>
                    Bring something to the gate
                  </PrimaryButton>
                </div>
                <BackLink onClick={back} />
              </m.section>
            )}

            {stage === "seed" && gate && (
              <m.section
                key="seed"
                {...fade}
                aria-labelledby="h-seed"
                className="w-full"
              >
                <Heading id="h-seed" refEl={headingRef}>
                  What would you bring into being?
                </Heading>
                <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
                  One sentence is enough. It becomes the first line of your
                  page.
                </p>
                <form
                  className="mx-auto mt-8 w-full max-w-xl"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (state.seed.trim()) finish();
                  }}
                >
                  <label htmlFor="begin-seed" className="sr-only">
                    Your first sentence
                  </label>
                  <textarea
                    id="begin-seed"
                    name="seed"
                    value={state.seed}
                    onChange={(e) =>
                      update((s) => ({
                        ...s,
                        seed: e.target.value.slice(0, 160),
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (state.seed.trim()) finish();
                      }
                    }}
                    rows={3}
                    maxLength={160}
                    autoComplete="off"
                    placeholder="A city that remembers everyone who left it…"
                    className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-lg text-white placeholder-white/30 outline-none backdrop-blur-sm transition-colors focus:border-[var(--begin-accent)] focus-visible:ring-2 focus-visible:ring-[var(--begin-accent)]/40"
                    style={SERIF}
                  />
                  <div className="mt-2 flex items-center justify-between text-xs text-white/40">
                    <span>{state.seed.length}/160</span>
                    <span>Enter to continue</span>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {SEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => update((st) => ({ ...st, seed: s }))}
                        className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/60 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--begin-accent)]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="mt-8">
                    <PrimaryButton
                      dark={dark}
                      type="submit"
                      disabled={!state.seed.trim()}
                    >
                      Open my first page
                    </PrimaryButton>
                  </div>
                </form>
                <BackLink onClick={back} />
              </m.section>
            )}

            {stage === "page" && page && (
              <m.section
                key="page"
                {...fade}
                aria-labelledby="h-page"
                className="w-full text-left"
              >
                <article
                  className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm"
                  style={{ boxShadow: `0 0 80px ${accent}22` }}
                >
                  <div
                    className="h-px w-full"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                    }}
                  />
                  <div className="p-6 sm:p-10">
                    <p
                      className="text-[11px] uppercase tracking-[0.35em]"
                      style={{ color: accentText }}
                    >
                      {page.gate.gate} Gate · {page.gate.hz} Hz ·{" "}
                      {page.gate.guardian}
                    </p>
                    <h2
                      id="h-page"
                      ref={headingRef}
                      tabIndex={-1}
                      className="sr-only"
                    >
                      Your first page
                    </h2>
                    {page.epigraph && (
                      <blockquote
                        className="mt-6 text-3xl leading-snug sm:text-4xl"
                        style={SERIF}
                      >
                        <span className="italic">“{page.epigraph}”</span>
                      </blockquote>
                    )}
                    <p className="mt-6 text-base text-white/75">
                      {page.charge}
                    </p>
                    <ol className="mt-8 space-y-3 border-t border-white/10 pt-6">
                      {page.moves.map((mv, i) => (
                        <li
                          key={mv}
                          className="flex gap-4 text-sm text-white/80"
                        >
                          <span
                            className="font-mono text-xs"
                            style={{ color: accentText }}
                          >
                            0{i + 1}
                          </span>
                          <span>{mv}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-8 text-[11px] text-white/35">
                      Written from your answers by a fixed template, not
                      generated by a model.
                    </p>
                  </div>
                </article>

                <div className="mx-auto mt-8 flex max-w-2xl flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                  {page.chatPrompt && (
                    <PrimaryButton
                      dark={dark}
                      onClick={() =>
                        router.push(
                          `/chat?prompt=${encodeURIComponent(page.chatPrompt)}`,
                        )
                      }
                    >
                      Continue with {page.gate.guardian}
                    </PrimaryButton>
                  )}
                  {!user && !authLoading && (
                    <Link
                      href="/auth/signup?next=%2Fbegin"
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/15 px-5 text-sm text-white/85 transition-colors hover:border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--begin-accent)]"
                    >
                      Keep this: create a free account
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={copyCard}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--begin-accent)]"
                  >
                    {copied ? "Copied" : "Copy card"}
                  </button>
                </div>
                <p
                  role="status"
                  className="mx-auto mt-4 max-w-2xl text-xs text-white/40"
                >
                  {user
                    ? saveStatus === "saved"
                      ? `Saved to your profile. ${CHAT_NOTE}`
                      : saveStatus === "failed"
                        ? `Your card is safe on this device; the profile save did not go through. ${CHAT_NOTE}`
                        : CHAT_NOTE
                    : `Your card is stored on this device only until you create an account. ${CHAT_NOTE}`}{" "}
                  <Link
                    href="/settings/providers"
                    className="underline underline-offset-2 hover:text-white/70"
                  >
                    Add a key
                  </Link>
                </p>
                <div className="mx-auto mt-6 max-w-2xl">
                  <button
                    type="button"
                    onClick={restart}
                    className="text-xs text-white/40 underline underline-offset-2 transition-colors hover:text-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--begin-accent)]"
                  >
                    Begin again
                  </button>
                </div>
              </m.section>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function QuestionScene({
  qIndex,
  selected,
  onChoose,
  onBack,
  headingRef,
  fade,
}: {
  qIndex: number;
  selected: string | undefined;
  onChoose: (qIndex: number, optionId: string) => void;
  onBack: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  fade: Record<string, unknown>;
}) {
  const q = QUESTIONS[qIndex];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length)
        onChoose(qIndex, q.options[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, qIndex, onChoose]);

  return (
    <m.section {...fade} aria-labelledby={`h-q${qIndex}`} className="w-full">
      <p className="mb-4 text-[11px] uppercase tracking-[0.4em] text-white/45">
        Question {qIndex + 1} of {QUESTIONS.length}
      </p>
      <Heading id={`h-q${qIndex}`} refEl={headingRef}>
        {q.prompt}
      </Heading>
      <div className="mx-auto mt-10 grid max-w-xl gap-3">
        {q.options.map((o, i) => (
          <Choice
            key={o.id}
            label={o.label}
            line={o.line}
            hint={String(i + 1)}
            selected={selected === o.id}
            onClick={() => onChoose(qIndex, o.id)}
            wide
          />
        ))}
      </div>
      <BackLink onClick={onBack} />
    </m.section>
  );
}
