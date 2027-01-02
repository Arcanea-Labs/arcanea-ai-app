import { type NextRequest, NextResponse } from "next/server";
import {
  buildDeterministicAguiEvents,
  evaluateLiveExecutionGate,
  formatSseEvent,
  parseAguiRequestBody,
} from "@/lib/agent-companion/agui-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384;
const EVENT_PACE_MS = 28;

const JSON_HEADERS = {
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

function sleepWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function readBoundedText(request: Request): Promise<BoundedReadResult> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
      message: "Request body exceeds the 16 KB limit.",
    };
  }
  if (!request.body) return { ok: true, text: "{}" };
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
        message: "Request body exceeds the 16 KB limit.",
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
      message: "Request body must be valid UTF-8 encoded JSON.",
    };
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  const readResult = await readBoundedText(request);
  if (!readResult.ok) {
    return NextResponse.json(
      {
        error: {
          code: readResult.code,
          message: readResult.message,
        },
      },
      {
        status: readResult.status,
        headers: JSON_HEADERS,
      },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson =
      readResult.text.trim().length > 0 ? JSON.parse(readResult.text) : {};
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      {
        status: 400,
        headers: JSON_HEADERS,
      },
    );
  }

  const parsed = parseAguiRequestBody(parsedJson);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: { code: parsed.code, message: parsed.message } },
      {
        status: parsed.status,
        headers: JSON_HEADERS,
      },
    );
  }

  const gate = await evaluateLiveExecutionGate({
    workflowId: parsed.data.workflowId,
    threadId: parsed.data.threadId,
    requestLive: parsed.data.requestLive,
  });

  const events = buildDeterministicAguiEvents({
    input: parsed.data,
    gate,
    now: new Date(),
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (const event of events) {
          if (request.signal.aborted) break;
          controller.enqueue(encoder.encode(formatSseEvent(event)));
          await sleepWithAbort(EVENT_PACE_MS, request.signal);
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Stream may already be cancelled by client abort.
        }
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
      "x-content-type-options": "nosniff",
      "x-arcanea-execution-mode": gate.mode,
      "x-arcanea-fail-closed-reason": gate.reason,
    },
  });
}

export function GET(): NextResponse {
  return NextResponse.json(
    {
      error: {
        code: "METHOD_NOT_ALLOWED",
        message:
          "Use POST to start an AG-UI 1.0 stream, or open https://www.arcanea.ai/companion in a browser.",
      },
    },
    {
      status: 405,
      headers: {
        allow: "POST",
        ...JSON_HEADERS,
      },
    },
  );
}
