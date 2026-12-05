import { beat, choices, initial, step, validate } from "./engine.mjs";

export const maxImageBytes = 1_000_000;
export const maxReceiptBytes = 4_000;
const receiptFormat = "arcanea.aetherforge.encounter-art.v1";
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const digestPattern = /^[a-f0-9]{64}$/;
const fields = [
  "format",
  "namespace",
  "cartridgeSha256",
  "record",
  "phase",
  "creator",
  "alt",
  "sourceRef",
  "rights",
  "visibility",
  "filename",
  "mime",
  "width",
  "height",
  "byteLength",
  "sha256",
];
const encoder = new TextEncoder();

export async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function inspectPng(bytes) {
  if (
    !(bytes instanceof Uint8Array) ||
    bytes.length < 57 ||
    bytes.length > maxImageBytes ||
    !pngSignature.every((value, i) => bytes[i] === value)
  ) {
    throw Error("Choose a PNG under 1 MB.");
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) {
    throw Error("The PNG header is invalid.");
  }

  const width = view.getUint32(16);
  const height = view.getUint32(20);
  if (width < 1 || height < 1 || width > 2048 || height > 2048) {
    throw Error("Use a PNG no larger than 2048 × 2048 pixels.");
  }

  let imageData = false;
  for (let offset = 33; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const type = view.getUint32(offset + 4);
    const next = offset + length + 12;
    if (next > bytes.length) break;
    if (type === 0x6163544c || type === 0x6663544c || type === 0x66644154) {
      throw Error("Use a still PNG for an encounter cue.");
    }
    if (type === 0x49444154 && length > 0) imageData = true;
    if (
      type === 0x49454e44 &&
      length === 0 &&
      next === bytes.length &&
      imageData
    ) {
      return { width, height };
    }
    offset = next;
  }

  throw Error("The PNG is incomplete or contains trailing data.");
}

export function artSlot(pack, record, phase) {
  validate(pack);
  if (pack.namespace === "bellwater" || pack.namespace === "reedglass") {
    throw Error("Fork a creator realm before attaching artwork.");
  }
  if (![pack.rules.first, pack.rules.last].includes(record)) {
    throw Error("Choose a creature in this realm.");
  }
  if (phase !== "open" && phase !== "closed") {
    throw Error("Choose an open or folded cue.");
  }
  return record + "." + phase;
}

function clean(value, max, label, required = true) {
  if (
    typeof value !== "string" ||
    value.length > max ||
    (required && !value.trim()) ||
    /\p{Cc}/u.test(value)
  ) {
    throw Error("Check " + label + ".");
  }
  return value.trim();
}

export async function createArtReceipt(pack, data, bytes) {
  const slot = artSlot(pack, data.record, data.phase);
  const { width, height } = inspectPng(bytes);
  return {
    format: receiptFormat,
    namespace: pack.namespace,
    cartridgeSha256: await sha256(encoder.encode(JSON.stringify(pack))),
    record: data.record,
    phase: data.phase,
    creator: clean(data.creator, 100, "creator name"),
    alt: clean(data.alt, 180, "image description"),
    sourceRef: clean(data.sourceRef, 300, "source reference", false),
    rights: "creator-owner-declared",
    visibility: "private-review",
    filename: slot + ".png",
    mime: "image/png",
    width,
    height,
    byteLength: bytes.length,
    sha256: await sha256(bytes),
  };
}

export async function verifyArtReceipt(pack, receipt, bytes) {
  if (
    !receipt ||
    typeof receipt !== "object" ||
    Object.keys(receipt).length !== fields.length
  ) {
    throw Error("Use an Aetherforge encounter art receipt.");
  }

  const expected = await createArtReceipt(pack, receipt, bytes);
  if (fields.some((key) => receipt[key] !== expected[key])) {
    throw Error("The receipt does not match this image, cue or cartridge.");
  }
  return expected;
}

export function simulateArtCue(pack, receipt) {
  artSlot(pack, receipt.record, receipt.phase);
  let state = initial();
  const actions = [];

  function move(action) {
    state = step(pack, state, action);
    actions.push(action);
  }

  move("enter");
  move("observe");
  for (let index = 0; index < 90; index += 1) {
    const fight = state.stage === "first" || state.stage === "last";
    if (fight) {
      const phase = beat(pack, state);
      if (
        pack.rules[state.stage] === receipt.record &&
        phase === receipt.phase
      ) {
        return { stage: state.stage, phase, cue: pack.cues[phase], actions };
      }
      move(
        phase === "closed"
          ? "brace"
          : choices(state).includes("ring")
            ? "ring"
            : "push",
      );
    } else if (state.stage === "bench") {
      move("pulseTool");
    } else {
      break;
    }
  }
  throw Error("This replay did not reach the selected encounter cue.");
}
