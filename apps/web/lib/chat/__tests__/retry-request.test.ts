import assert from "node:assert/strict";
import { Chat } from "@ai-sdk/react";
import type { ChatTransport, UIMessage, UIMessageChunk } from "ai";

import { buildRetryReplacement } from "../retry-request";

function userMessage(overrides: Partial<UIMessage> = {}): UIMessage {
  return {
    id: "user-1",
    role: "user",
    parts: [{ type: "text", text: "draw the first gate" }],
    ...overrides,
  };
}

function assistantMessage(): UIMessage {
  return {
    id: "assistant-1",
    role: "assistant",
    parts: [{ type: "text", text: "partial reply" }],
  };
}

function replyStream(): ReadableStream<UIMessageChunk> {
  const chunks: UIMessageChunk[] = [
    { type: "start" },
    { type: "start-step" },
    { type: "text-start", id: "text-1" },
    { type: "text-delta", id: "text-1", delta: "recovered" },
    { type: "text-end", id: "text-1" },
    { type: "finish-step" },
    { type: "finish" },
  ];
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
}

class FakeTransport implements ChatTransport<UIMessage> {
  sent: UIMessage[][] = [];

  async sendMessages(
    options: Parameters<ChatTransport<UIMessage>["sendMessages"]>[0],
  ): Promise<ReadableStream<UIMessageChunk>> {
    this.sent.push(options.messages);
    return replyStream();
  }

  async reconnectToStream(): Promise<ReadableStream<UIMessageChunk> | null> {
    return null;
  }
}

function testPartsTurnIsReplaced() {
  const user = userMessage();
  const request = buildRetryReplacement(user);

  assert.ok(request);
  assert.equal(request.messageId, user.id);
  assert.deepEqual(request.parts, user.parts);
  assert.equal("text" in request, false);
  console.log(
    "PASS  retrying a parts turn keeps its attachments and targets its id",
  );
}

function testLegacyTextTurnIsReplaced() {
  const user = userMessage({
    parts: [],
    content: "legacy text turn",
  } as Partial<UIMessage>);
  const request = buildRetryReplacement(user);

  assert.ok(request);
  assert.equal(request.messageId, user.id);
  assert.deepEqual(request, { text: "legacy text turn", messageId: user.id });
  console.log("PASS  retrying a legacy text turn targets its id");
}

function testEmptyTurnsAreIgnored() {
  assert.equal(buildRetryReplacement(undefined), null);
  assert.equal(buildRetryReplacement(userMessage({ parts: [] })), null);
  console.log("PASS  retry without a user turn or content stays inert");
}

async function testRetryDropsStaleTurnMetadata() {
  // The failed turn can accumulate runtime/assistant annotations (model route,
  // trace ids, a partial reply pointer). Retrying must not resend them.
  const user = userMessage({
    metadata: {
      arcaneaRuntime: { modelId: "anthropic/claude", traceId: "trace-9" },
      assistant: { id: "assistant-1", status: "error" },
    },
  } as Partial<UIMessage>);
  const request = buildRetryReplacement(user);

  assert.ok(request);
  assert.deepEqual(Object.keys(request).sort(), [
    "id",
    "messageId",
    "parts",
    "role",
  ]);

  const transport = new FakeTransport();
  const chat = new Chat<UIMessage>({
    transport,
    messages: [user, assistantMessage()],
  });

  await chat.sendMessage(request);

  const sent = transport.sent[0][0] as UIMessage & Record<string, unknown>;
  assert.equal(sent.role, "user");
  assert.equal(sent.id, user.id);
  assert.deepEqual(sent.parts, user.parts);
  // The SDK materializes an undefined metadata key; the value must stay empty.
  assert.equal(sent.metadata, undefined);
  assert.equal("assistant" in sent, false);
  assert.equal(JSON.stringify(sent).includes("assistant-1"), false);
  console.log(
    "PASS  retry sends only the user turn and drops stale turn metadata",
  );
}

async function testRetryReplacesInsteadOfAppending() {
  const user = userMessage();
  const transport = new FakeTransport();
  const chat = new Chat<UIMessage>({
    transport,
    messages: [user, assistantMessage()],
  });

  await chat.sendMessage(buildRetryReplacement(user)!);

  const messages = chat.messages;
  assert.equal(messages.filter((m) => m.role === "user").length, 1);
  assert.equal(messages[0].id, user.id);
  assert.deepEqual(messages[0].parts, user.parts);
  assert.notEqual(messages[1]?.id, "assistant-1");
  assert.equal(transport.sent.length, 1);
  assert.equal(transport.sent[0].length, 1);
  console.log(
    "PASS  retry replaces the failed turn and drops the partial reply",
  );
}

async function main() {
  testPartsTurnIsReplaced();
  testLegacyTextTurnIsReplaced();
  testEmptyTurnsAreIgnored();
  await testRetryDropsStaleTurnMetadata();
  await testRetryReplacesInsteadOfAppending();

  console.log("\n5 retry request test(s) passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
