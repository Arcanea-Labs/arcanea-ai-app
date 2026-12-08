import type { FileUIPart, UIMessage } from "ai";

/**
 * The payload accepted by the AI SDK's `sendMessage` when a retry targets an
 * existing user message.
 *
 * `messageId` is the SDK's replace selector: when it is present, `sendMessage`
 * truncates the history to that message, replaces it in place, and discards the
 * failed assistant reply. Without it the same payload would append a second
 * copy of the turn. Retry must always carry it.
 */
export type RetryReplacement =
  | (UIMessage & { messageId: string; text?: never; files?: never })
  | { text: string; messageId: string; files?: FileUIPart[]; parts?: never };

function textOf(message: UIMessage): string {
  if (message.parts && message.parts.length > 0) {
    const partsText = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("");
    if (partsText) return partsText;
  }
  const legacy = (message as { content?: string }).content;
  return typeof legacy === "string" ? legacy : "";
}

/**
 * Build the explicit replacement for a retry. Returns `null` when there is no
 * user turn or no text/parts to resend, so the caller can leave the retry
 * button inert instead of sending an empty message.
 */
export function buildRetryReplacement(
  lastUser: UIMessage | undefined,
): RetryReplacement | null {
  if (!lastUser) return null;

  // Reuse the full message (including attachments/metadata) and target the same
  // id, so the SDK replaces the failed turn instead of appending a new one.
  if (lastUser.parts?.length) {
    return { ...lastUser, messageId: lastUser.id };
  }

  const text = textOf(lastUser);
  if (!text) return null;
  return { text, messageId: lastUser.id };
}
