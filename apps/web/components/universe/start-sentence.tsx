"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { trackCtaClick } from "@/lib/analytics/track";
import styles from "./universe.module.css";

/** One sentence in, the chat opens with it. No fake status, no model names. */
export function StartSentence({ location }: { location: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    trackCtaClick({ cta: "start_sentence", location });
    router.push(text ? `/chat?prompt=${encodeURIComponent(text)}` : "/chat");
  };

  return (
    <form className={styles.sentence} onSubmit={submit}>
      <label htmlFor={`sentence-${location}`}>Start with one sentence</label>
      <div className={styles.sentenceRow}>
        <input
          id={`sentence-${location}`}
          name="prompt"
          type="text"
          autoComplete="off"
          maxLength={400}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="A town that trades in lost names"
        />
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
          Open the chat
        </button>
      </div>
    </form>
  );
}
