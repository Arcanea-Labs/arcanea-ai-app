"use client";

import { useState } from "react";
import styles from "./galleries-of-hope.module.css";

export function CopyPrompt({
  prompt,
  label,
}: {
  prompt: string;
  label: string;
}) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage("Prompt copied.");
    } catch {
      setMessage("Select the prompt and use your device's Copy command.");
    }
  }
  return (
    <details className={styles.prompt}>
      <summary>Read and copy the prompt</summary>
      <textarea
        readOnly
        value={prompt}
        aria-label={`Prompt for ${label}`}
        onFocus={(e) => e.currentTarget.select()}
      />
      <button type="button" onClick={copy}>
        Copy prompt
      </button>
      <span role="status">{message}</span>
    </details>
  );
}
