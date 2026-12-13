"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Download, BookOpen } from "lucide-react";
import {
  examples,
  fields,
  keys,
  snapshot,
  validate,
  version,
  type Hero,
} from "./bible";
import s from "./character.module.css";

const groups = ["Identity", "Voice", "Abilities", "Character Bible"];
const storageKey = "arcanea.character.versions.v1";
type Revision = { time: string; character: Hero; schema: string };
type Project = { id: string; title: string };
function history(): Revision[] {
  const list = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  if (!Array.isArray(list))
    throw Error("Local history can’t be read. Export this draft first.");
  return list.map((row) => ({
    time: String(row.time),
    character: validate(row),
    schema: version,
  }));
}
async function request(path: string, body?: object, method = "POST") {
  const response = await fetch(
    path,
    body
      ? {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (response.status === 401)
    throw Error("Sign in to save to a project. Export a copy before leaving.");
  if (response.status === 409)
    throw Error(
      "That document changed. Your draft is still here. Check your project before saving a new copy.",
    );
  if (!response.ok)
    throw Error(
      "Couldn’t confirm the project request. Check your documents before retrying.",
    );
  const envelope = await response.json();
  if (!envelope.success || !envelope.data)
    throw Error("No confirmation from the project. Export a local copy.");
  return envelope.data;
}
function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export default function CharacterStudio() {
  const [hero, edit] = useState<Hero>(examples[0]),
    [step, move] = useState(0),
    [message, notify] = useState(""),
    [versions, list] = useState<Revision[] | null>(null),
    [projects, show] = useState<Project[] | null>(null),
    [busy, wait] = useState(false),
    [project, setProject] = useState(""),
    [dirty, mark] = useState(false);
  const short = (k: keyof Hero) =>
    ["name", "role", "archetype", "species", "setting", "equipment"].includes(
      k,
    );
  const fieldsHere =
    [keys.slice(0, 5), keys.slice(5, 9), keys.slice(9)][step] || [];
  function replace(h: Hero) {
    if (
      dirty &&
      !window.confirm("Replace your unsaved edits with this character?")
    )
      return;
    edit(h);
    mark(false);
    move(0);
    notify("Character loaded.");
    list(null);
  }
  function attempt(fn: () => void) {
    try {
      fn();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Please try again.");
    }
  }
  function save() {
    const { character } = snapshot(hero);
    const records = [
      { time: new Date().toISOString(), character, schema: version },
      ...history(),
    ];
    localStorage.setItem(storageKey, JSON.stringify(records));
    mark(false);
    list(records);
    notify("Saved on this browser. Export a file for a portable copy.");
  }
  async function cloud(write = false) {
    wait(true);
    notify(write ? "Saving a new document…" : "Finding your projects…");
    try {
      if (!write) {
        const { projects: rows } = await request("/api/projects");
        show(rows);
        setProject(rows[0]?.id ?? "");
        notify(
          rows.length
            ? "Select the destination for a new lore document."
            : "Create a project first. Export a copy before leaving.",
        );
        return;
      }
      const { document, character } = snapshot(hero);
      const base = "/api/projects/" + encodeURIComponent(project) + "/docs";
      const { doc } = await request(base, {
        title: character.name.slice(0, 450) + " · Character Bible",
        doc_type: "lore",
      });
      if (
        !doc?.id ||
        !doc.user_id ||
        doc.project_id !== project ||
        !Number.isSafeInteger(doc.save_revision)
      )
        throw Error(
          "A blank document may exist. Check the project before retrying.",
        );
      const op = crypto.randomUUID();
      const { receipt } = await request(
        base + "/" + doc.id,
        {
          expected_actor: doc.user_id,
          expected_revision: doc.save_revision,
          operation_id: op,
          patch: {
            content_text: document,
            word_count: document.split(/\s+/).length,
            content_json: {
              type: "doc",
              content: document
                .split("\n\n")
                .map((text) => ({
                  type: "paragraph",
                  content: [{ type: "text", text }],
                })),
            },
          },
        },
        "PATCH",
      );
      if (
        receipt?.doc_id !== doc.id ||
        receipt.project_id !== project ||
        receipt.user_id !== doc.user_id ||
        receipt.operation_id !== op ||
        receipt.revision !== doc.save_revision + 1
      )
        throw Error("Save could not be verified. Check your project.");
      notify("A new Character Bible was saved to your project.");
      show(null);
    } catch (e) {
      notify(
        e instanceof Error ? e.message : "Check your project before retrying.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className={s.root}>
      <div className={s.stage}>
        <Image
          src="/images/weight-of-wonders/vesrane.webp"
          alt="A traveler in a stone colonnade"
          fill
          sizes="(max-width:760px) 100vw, 40vw"
          priority
        />
        <Link href="/studios">
          <ArrowLeft size={17} /> Studios
        </Link>
        <div>
          <small>Art reference · Vesrane</small>
          <h1>
            Character
            <br />
            Studio
          </h1>
          <p>Write the person your world can’t do without.</p>
        </div>
      </div>
      <div className={s.editor}>
        <div className={s.tools}>
          <button
            disabled={busy}
            onClick={() => attempt(() => list(versions ? null : history()))}
          >
            Saved versions
          </button>
          <label>
            Open JSON
            <input
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                try {
                  if (file.size > 250000) throw Error();
                  replace(validate(JSON.parse(await file.text())));
                } catch {
                  notify(
                    "Choose a valid Character Studio JSON file under 250 KB. Your draft hasn’t changed.",
                  );
                }
              }}
            />
          </label>
          <button onClick={() => attempt(save)} disabled={busy}>
            Save version
          </button>
        </div>
        <div className={s.notice} role="status">
          {message}
        </div>
        {versions && (
          <div className={s.history}>
            <strong>On this browser</strong>
            {!versions.length && <p>No versions saved yet.</p>}
            {versions.map((v, i) => (
              <button
                disabled={busy}
                key={v.time + i}
                onClick={() => replace(v.character)}
              >
                {v.character.name} · {new Date(v.time).toLocaleString()}
              </button>
            ))}
          </div>
        )}
        <nav aria-label="Character steps" className={s.steps}>
          {groups.map((label, i) => (
            <button
              key={label}
              disabled={busy}
              aria-current={i === step ? "step" : undefined}
              onClick={() =>
                attempt(() => {
                  if (i === 3) snapshot(hero);
                  move(i);
                  notify("");
                })
              }
            >
              {i + 1}. {label}
            </button>
          ))}
        </nav>
        <h2>
          {step === 3
            ? hero.name
            : ["Who are they?", "What would they risk?", "How do they change?"][
                step
              ]}
        </h2>
        {step === 0 && (
          <div className={s.tools}>
            <span>Start with</span>
            {examples.map((h) => (
              <button key={h.name} onClick={() => replace(h)}>
                {h.name}
              </button>
            ))}
            <button
              onClick={() =>
                replace(Object.fromEntries(keys.map((k) => [k, ""])) as Hero)
              }
            >
              Blank page
            </button>
          </div>
        )}
        {step < 3 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              attempt(() => {
                if (step === 2) snapshot(hero);
                move(step + 1);
                notify("");
              });
            }}
          >
            <div className={s.form}>
              {fieldsHere.map((k) => (
                <label key={k} className={short(k) ? "" : s.wide}>
                  {fields[k]}
                  {short(k) ? (
                    <input
                      required
                      maxLength={800}
                      value={hero[k]}
                      onChange={(e) => {
                        edit({ ...hero, [k]: e.target.value });
                        mark(true);
                      }}
                    />
                  ) : (
                    <textarea
                      rows={2}
                      required
                      maxLength={800}
                      value={hero[k]}
                      onChange={(e) => {
                        edit({ ...hero, [k]: e.target.value });
                        mark(true);
                      }}
                    />
                  )}
                </label>
              ))}
            </div>
            <button className={s.primary}>
              {step === 2 ? "Build Character Bible" : "Continue"}
              <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <>
            <div className={s.tools}>
              {["JSON", "Markdown"].map((format) => (
                <button
                  key={format}
                  onClick={() =>
                    attempt(() => {
                      const data = snapshot(hero);
                      const json = format === "JSON";
                      download(
                        "character-bible." + (json ? "json" : "md"),
                        json ? JSON.stringify(data, null, 2) : data.document,
                        json ? "application/json" : "text/markdown",
                      );
                    })
                  }
                >
                  <Download size={16} />
                  {format}
                </button>
              ))}
              <button disabled={busy} onClick={() => cloud()}>
                <BookOpen size={16} /> Save to project
              </button>
            </div>
            {projects && (
              <div className={s.tools}>
                {projects.length > 0 && (
                  <>
                    <select
                      aria-label="Destination project"
                      value={project}
                      onChange={(e) => setProject(e.target.value)}
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={busy || !project}
                      onClick={() => cloud(true)}
                    >
                      Save a new copy
                    </button>
                  </>
                )}
                <Link href="/projects">Projects ↗</Link>
              </div>
            )}
            <article className={s.document}>
              {snapshot(hero)
                .document.split("\n\n")
                .slice(1)
                .map((text, i) =>
                  text.startsWith("## ") ? (
                    <h3 key={i}>{text.slice(3)}</h3>
                  ) : (
                    <p key={i}>{text}</p>
                  ),
                )}
            </article>
            <Link href="/studio/image">Open image studio ↗</Link>
          </>
        )}
        <p className={s.note}>
          This editor uses your words. No AI credits are spent. Saved versions
          stay on this device unless you choose a project or export a file.
        </p>
      </div>
    </div>
  );
}
