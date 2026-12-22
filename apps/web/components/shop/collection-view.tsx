"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Entitlement {
  id: string;
  sku: string;
  work_id: string | null;
  tier: string | null;
  edition_no: number | null;
  status: string;
  license_refs: string[] | null;
  certificate_id: string | null;
  created_at: string;
}

type Load =
  | { s: "loading" }
  | { s: "anon" }
  | { s: "error" }
  | { s: "ok"; rows: Entitlement[] };

const TIER_SIZE: Record<string, number> = { folio: 100, archive: 10, keystone: 1 };

const STATUS_TEXT: Record<string, string> = {
  active: "Active",
  pending_refund: "Refund in progress",
  revoked: "Revoked",
};

function editionLine(r: Entitlement): string {
  const size = r.tier ? TIER_SIZE[r.tier] : undefined;
  if (r.edition_no && size) return `No. ${r.edition_no} of ${size}`;
  if (r.edition_no) return `No. ${r.edition_no}`;
  return "Open edition";
}

function Row({ r }: { r: Entitlement }) {
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const snippet = r.work_id && r.edition_no ? `arcanea-continue ${r.work_id}` : null;

  async function download() {
    if (!r.certificate_id) return;
    setMsg("");
    try {
      const res = await fetch(`/api/shop/download/${r.certificate_id}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const body = (await res.json().catch(() => null)) as { url?: string } | null;
        if (body?.url) window.location.assign(body.url);
        else setMsg("Download is ready, but no link was returned. Try again shortly.");
        return;
      }
      setMsg(
        res.status === 503
          ? "Files are being prepared. They are not released yet, and you will be told when they are."
          : "Download is unavailable right now. Try again shortly.",
      );
    } catch {
      setMsg("Download is unavailable right now. Try again shortly.");
    }
  }

  async function copy() {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <li className="sg-panel sg-row">
      <div className="sg-row-head">
        <h2>{r.work_id ?? r.sku}</h2>
        <span className="sg-status" data-s={r.status}>
          {STATUS_TEXT[r.status] ?? r.status}
        </span>
      </div>
      <p>
        {editionLine(r)}
        {r.tier ? ` · ${r.tier}` : ""} · {r.sku}
      </p>
      <div className="sg-actions">
        {r.certificate_id && (
          <Link className="sg-secondary" href={`/verify/${r.certificate_id}`}>
            View certificate
          </Link>
        )}
        {r.certificate_id && r.status === "active" && (
          <button type="button" className="shop-button" onClick={download}>
            Download files
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" style={{ marginTop: msg ? 12 : 0 }}>
        {msg}
      </p>
      {snippet && (
        <>
          <code className="sg-code">{snippet}</code>
          <div className="sg-actions">
            <button type="button" className="sg-secondary" onClick={copy}>
              {copied ? "Copied" : "Copy continue command"}
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export function CollectionView() {
  const welcome = useSearchParams().get("welcome") === "1";
  const [state, setState] = useState<Load>({ s: "loading" });

  useEffect(() => {
    let live = true;
    fetch("/api/shop/entitlements", { cache: "no-store" })
      .then(async (res) => {
        if (!live) return;
        if (res.status === 401) return setState({ s: "anon" });
        if (!res.ok) return setState({ s: "error" });
        const body = (await res.json()) as { entitlements?: Entitlement[] };
        setState({ s: "ok", rows: body.entitlements ?? [] });
      })
      .catch(() => live && setState({ s: "error" }));
    return () => {
      live = false;
    };
  }, []);

  return (
    <main className="sg-page">
      <p className="shop-eyebrow">Your collection</p>
      <h1>
        What you <em>hold.</em>
      </h1>
      <p className="sg-lede">
        Numbered works, their certificates and the files that come with them.
      </p>
      {welcome && (
        <div className="sg-banner" role="status">
          <p>
            Thank you. Your entry is recorded. If files are not released yet,
            they appear here when they are, and you will be told.
          </p>
        </div>
      )}
      {state.s === "loading" && <p className="sg-lede">Loading your collection…</p>}
      {state.s === "anon" && (
        <div className="sg-panel">
          <p>Sign in to see the works you hold.</p>
          <div className="sg-actions">
            <Link className="shop-button" href="/auth/login?next=/shop/collection">
              Sign in
            </Link>
          </div>
        </div>
      )}
      {state.s === "error" && (
        <div className="sg-panel">
          <p>Your collection is unavailable right now. Try again shortly.</p>
        </div>
      )}
      {state.s === "ok" && state.rows.length === 0 && (
        <div className="sg-panel">
          <p>You do not hold any works yet. Nothing is on sale during the preview.</p>
          <div className="sg-actions">
            <Link className="shop-button" href="/shop">
              Enter the collection
            </Link>
          </div>
        </div>
      )}
      {state.s === "ok" && state.rows.length > 0 && (
        <ul className="sg-list">
          {state.rows.map((r) => (
            <Row key={r.id} r={r} />
          ))}
        </ul>
      )}
    </main>
  );
}
