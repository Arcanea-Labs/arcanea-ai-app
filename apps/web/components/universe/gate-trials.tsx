"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trackCtaClick } from "@/lib/analytics/track";
import styles from "./universe.module.css";

export interface TrialGate {
  slug: string;
  number: number;
  name: string;
  element: string;
  asks: string | null;
  lesson: string;
  inversion: string | null;
}

type Answer = "held" | "yielded";

/**
 * Nine questions, one per Gate that tests. Every sentence about a Gate comes
 * from its Guardian profile. Holding shows the lesson; yielding shows how the
 * corrupted Gate turns the seeker. The Source Gate has no question.
 */
export function GateTrials({ gates }: { gates: TrialGate[] }) {
  const tests = gates.filter((gate) => gate.asks !== null);
  const source = gates.find((gate) => gate.asks === null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [done, setDone] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const gate = tests[index];
  const answer = gate ? answers[gate.slug] : undefined;
  const held = Object.values(answers).filter((value) => value === "held").length;

  useEffect(() => {
    if (answer) nextRef.current?.focus();
  }, [answer]);

  // Move focus to the new question or result after the player advances, never on first load.
  const advanced = useRef(false);
  useEffect(() => {
    if (!advanced.current) {
      advanced.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [index, done]);

  const choose = (value: Answer) => {
    if (!gate || answer) return;
    if (index === 0 && Object.keys(answers).length === 0) {
      trackCtaClick({ cta: "trial_start", location: "gate_trials" });
    }
    setAnswers((prev) => ({ ...prev, [gate.slug]: value }));
  };

  const advance = () => {
    if (index + 1 < tests.length) {
      setIndex(index + 1);
    } else {
      trackCtaClick({ cta: "trial_complete", location: "gate_trials" });
      setDone(true);
    }
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setDone(false);
  };

  const progress = (
    <ol className={styles.trialProgress} aria-label="Progress through the nine trials">
      {tests.map((item, position) => (
        <li
          key={item.slug}
          data-state={
            answers[item.slug] ?? (!done && position === index ? "current" : "todo")
          }
          aria-label={`${item.name}: ${answers[item.slug] ?? "not answered"}`}
        />
      ))}
    </ol>
  );

  if (done) {
    return (
      <div className={styles.trial}>
        {progress}
        <h2 ref={headingRef} tabIndex={-1} className={styles.trialQuestion}>
          You held {held} of {tests.length} Gates.
        </h2>
        <ul className={styles.journeyLinks}>
          {tests.map((item) => (
            <li key={item.slug}>
              <Link href={`/lore/gates/${item.slug}`}>
                <b>
                  {item.number}. {item.name}
                </b>
                <span>{answers[item.slug] === "held" ? "Held" : "Yielded"}</span>
              </Link>
            </li>
          ))}
          {source ? (
            <li>
              <Link href={`/lore/gates/${source.slug}`}>
                <b>
                  {source.number}. {source.name}
                </b>
                <span>It receives, or it refuses</span>
              </Link>
            </li>
          ) : null}
        </ul>
        <div className={styles.outcome}>
          <p className={styles.pull}>
            The Source Gate does not test. It receives, or it refuses.
          </p>
          <p>
            No count here opens it. The only known attempt to take it by force
            was Malachar&rsquo;s, and Shinkami refused.
          </p>
        </div>
        <div className={styles.actions}>
          <Link className={`${styles.btn} ${styles.btnPrimary}`} href="/academy/gate-quiz">
            Find where to begin in the Academy
          </Link>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={restart}>
            Take the trials again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.trial} ${styles.accent}`} data-element={gate.element}>
      {progress}
      <p className={styles.eyebrow}>
        Gate {gate.number}: {gate.name} · Trial {index + 1} of {tests.length}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className={styles.trialQuestion}>
        {gate.asks}
      </h2>
      <div className={styles.choices} role="group" aria-label="Your answer">
        <button
          type="button"
          className={styles.choice}
          onClick={() => choose("held")}
          disabled={Boolean(answer)}
          aria-pressed={answer === "held"}
        >
          <b>Hold</b>
          <span>Stay with the question.</span>
        </button>
        <button
          type="button"
          className={styles.choice}
          onClick={() => choose("yielded")}
          disabled={Boolean(answer)}
          aria-pressed={answer === "yielded"}
        >
          <b>Yield</b>
          <span>Step back from it.</span>
        </button>
      </div>
      <div className={styles.outcome} aria-live="polite">
        {answer === "held" ? (
          <>
            <p className={styles.pull}>{gate.lesson}</p>
            <p>This is what the {gate.name} Gate teaches.</p>
          </>
        ) : null}
        {answer === "yielded" ? (
          <>
            <p className={styles.pull}>{gate.inversion}</p>
            <p>This is how the {gate.name} Gate turns when a seeker gives way.</p>
          </>
        ) : null}
        {answer ? (
          <div className={styles.actions} style={{ marginTop: "1.25rem" }}>
            <button
              type="button"
              ref={nextRef}
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={advance}
            >
              {index + 1 < tests.length ? "Next Gate" : "See your result"}
            </button>
            <Link className={`${styles.btn} ${styles.btnGhost}`} href={`/lore/gates/${gate.slug}`}>
              Read about this Gate
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
