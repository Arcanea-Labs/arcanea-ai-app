"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const CERT = /^cert_[0-9a-f]{24}$/;

export function VerifyForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const id = value.trim();
    if (!CERT.test(id)) {
      setError("A certificate id is cert_ followed by 24 characters from 0-9 and a-f.");
      return;
    }
    setError("");
    router.push(`/verify/${id}`);
  }

  return (
    <form className="sg-form" onSubmit={submit} noValidate>
      <label htmlFor="cert-id">Certificate id</label>
      <input
        id="cert-id"
        name="cert-id"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="cert_0123456789abcdef01234567"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "cert-err" : undefined}
      />
      {error && (
        <p id="cert-err" className="sg-error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="shop-button">
          Verify
        </button>
      </div>
    </form>
  );
}
