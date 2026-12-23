"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { BEGIN_STORAGE_KEY, parseBeginState, type BeginState } from "./gates";

const EVENT = "arcanea:begin-state";
/** Used when localStorage is unavailable (private mode, blocked storage). */
let memoryRaw = "";
/** True after a failed write, so a stale stored value cannot shadow the newer in-memory copy. */
let pendingWrite = false;

function readRaw(): string {
  if (pendingWrite) return memoryRaw;
  try {
    return window.localStorage.getItem(BEGIN_STORAGE_KEY) ?? memoryRaw;
  } catch {
    return memoryRaw;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The onboarding state, persisted on this device. `state` is null during
 * server render and hydration, then the stored (or empty) state.
 */
export function useBeginState(): [
  BeginState | null,
  (update: (prev: BeginState) => BeginState) => void,
] {
  const raw = useSyncExternalStore<string | null>(
    subscribe,
    readRaw,
    () => null,
  );
  const state = useMemo(
    () => (raw === null ? null : parseBeginState(raw || null)),
    [raw],
  );

  const update = useCallback((fn: (prev: BeginState) => BeginState) => {
    const next = JSON.stringify(fn(parseBeginState(readRaw() || null)));
    memoryRaw = next;
    pendingWrite = true;
    try {
      window.localStorage.setItem(BEGIN_STORAGE_KEY, next);
      pendingWrite = false;
    } catch {
      /* keep the in-memory copy */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [state, update];
}
