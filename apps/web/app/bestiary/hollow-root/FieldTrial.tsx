"use client";

import { useState } from "react";
import type {
  recipes as recipeCatalog,
  specimens as specimenCatalog,
} from "./field-guide";
import styles from "./field.module.css";

export function FieldTrial({
  recipes,
  specimens,
}: {
  recipes: typeof recipeCatalog;
  specimens: typeof specimenCatalog;
}) {
  const [specimenId, setSpecimenId] = useState<string>(specimens[0].id);
  const [kitId, setKitId] = useState<string>(recipes[0].id);
  const [stage, setStage] = useState<"bench" | "forged" | "tested">("bench");
  const specimen = specimens.find((s) => s.id === specimenId)!;
  const kit = recipes.find((k) => k.id === kitId)!;
  const matched = kit.id === specimen.kit;
  return (
    <div className={styles.trial}>
      <section className={styles.encounter} aria-labelledby="encounter-title">
        <label className={styles.label} htmlFor="specimen">
          Dungeon encounter
        </label>
        <select
          id="specimen"
          value={specimenId}
          onChange={(e) => {
            setSpecimenId(e.target.value);
            setStage("bench");
          }}
        >
          {specimens.map((s) => (
            <option key={s.id} value={s.id}>
              Floor {s.floor} · {s.place}
            </option>
          ))}
        </select>
        <div className={styles.survey} aria-hidden="true">
          <svg viewBox="0 0 500 128" preserveAspectRatio="none">
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                fill="none"
                stroke="currentColor"
                strokeWidth={i === 5 ? 2 : 0.8}
                d={
                  specimen.floor === 3
                    ? `M-10 ${12 + i * 8} C68 ${-8 + i * 9} 122 ${65 + i * 4} 185 ${34 + i * 4} S290 ${120 - i * 2} 333 ${48 + i * 5} S426 ${i * 4} 512 ${21 + i * 8}`
                    : `M${i * 18 - 55} -8 Q${155 + i * 9} 36 ${87 + i * 22} 137 M${350 + i * 17} -8 Q${300 + i * 12} 63 ${295 + i * 18} 140`
                }
              />
            ))}
          </svg>
          <span>
            Section {String(specimen.floor).padStart(2, "0")} / Ironwood
          </span>
        </div>
        <p className={styles.kicker}>{specimen.term}</p>
        <h2 id="encounter-title">{specimen.name}</h2>
        <p>{specimen.description}</p>
        <p className={styles.note}>{specimen.clue}</p>
      </section>
      <section className={styles.bench} aria-labelledby="bench-title">
        <p className={styles.kicker}>Equipment forge · Playtest</p>
        <h2 id="bench-title">The field bench</h2>
        <label className={styles.label} htmlFor="recipe">
          Equipment pattern
        </label>
        <select
          id="recipe"
          value={kitId}
          onChange={(e) => {
            setKitId(e.target.value);
            setStage("bench");
          }}
        >
          {recipes.map((k) => (
            <option value={k.id} key={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <p>{kit.description}</p>
        <details key={kit.id}>
          <summary>Material · {kit.ingredient}</summary>
          <p>{kit.property}</p>
        </details>
        <button
          type="button"
          className={styles.action}
          onClick={() =>
            setStage(
              stage === "bench"
                ? "forged"
                : stage === "forged"
                  ? "tested"
                  : "bench",
            )
          }
        >
          {stage === "bench"
            ? "Forge equipment"
            : stage === "forged"
              ? "Test in the encounter"
              : "Return to the bench"}
        </button>
        <p role="status" className={styles.result}>
          {stage === "bench"
            ? "One sample per trial. You can rework it freely."
            : stage === "forged"
              ? kit.name + " ready. Take it into " + specimen.place + "."
              : matched
                ? specimen.success
                : specimen.miss}
        </p>
      </section>
    </div>
  );
}
