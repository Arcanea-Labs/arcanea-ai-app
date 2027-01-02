import { type NextRequest, NextResponse } from "next/server";
import { validateLearningFeedback } from "@/lib/agent-companion/learning-feedback";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8_192;

const SECURE_HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

type BoundedReadResult =
  | { readonly ok: true; readonly text: string }
  | {
      readonly ok: false;
      readonly status: 400 | 413;
      readonly code: "INVALID_UTF8" | "PAYLOAD_TOO_LARGE";
      readonly message: string;
    };

async function readBoundedText(request: Request): Promise<BoundedReadResult> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
      message: "Feedback payload exceeds the 8 KB limit.",
    };
  }
  if (!request.body) return { ok: true, text: "" };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return {
        ok: false,
        status: 413,
        code: "PAYLOAD_TOO_LARGE",
        message: "Feedback payload exceeds the 8 KB limit.",
      };
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(merged);
    return { ok: true, text };
  } catch {
    return {
      ok: false,
      status: 400,
      code: "INVALID_UTF8",
      message: "Feedback request body must be valid UTF-8 encoded JSON.",
    };
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const readResult = await readBoundedText(request);
  if (!readResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: readResult.code,
        message: readResult.message,
      },
      { status: readResult.status, headers: SECURE_HEADERS },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(readResult.text);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400, headers: SECURE_HEADERS },
    );
  }

  const result = validateLearningFeedback(parsedJson, new Date());
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: result.code,
        message: result.message,
        ...(result.redacted ? { redacted: true } : {}),
        ...(result.findings ? { findings: result.findings } : {}),
      },
      { status: result.status, headers: SECURE_HEADERS },
    );
  }

  return NextResponse.json(result, { status: 200, headers: SECURE_HEADERS });
}

export function GET(): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      persisted: false,
      code: "METHOD_NOT_ALLOWED",
      message:
        "Use POST to validate learning feedback, or open https://www.arcanea.ai/companion.",
    },
    {
      status: 405,
      headers: {
        allow: "POST",
        ...SECURE_HEADERS,
      },
    },
  );
}
