/**
 * Image turns in the chat thread.
 *
 * The composer's Image mode sends the prompt to /api/imagine/generate (which
 * reserves and settles credits) and shows the result in the conversation. The
 * result is stored as a `generate_image` tool part, which the message bubble
 * already knows how to render.
 */
import type { UIMessage } from "ai";

export type ComposerMode = "chat" | "image";

export interface ThreadImage {
  url?: string;
  data?: string;
  prompt?: string;
  revisedPrompt?: string;
}

/** The creator's prompt and a placeholder answer, appended while the image renders. */
export function pendingImageTurn(prompt: string, id: string): UIMessage[] {
  return [
    {
      id: `${id}:prompt`,
      role: "user",
      parts: [{ type: "text", text: prompt }],
    },
    {
      id: `${id}:image`,
      role: "assistant",
      parts: [{ type: "text", text: "Creating your image…" }],
    },
  ];
}

/** Replace the placeholder with the finished images. */
export function completeImageTurn(
  messages: UIMessage[],
  id: string,
  prompt: string,
  images: ThreadImage[],
): UIMessage[] {
  return messages.map((message) =>
    message.id === `${id}:image`
      ? ({
          ...message,
          parts: [
            // Text keeps the turn non-empty when the thread is sent to a model.
            { type: "text", text: "Image created." },
            {
              type: "tool-generate_image",
              toolCallId: id,
              state: "output-available",
              input: { prompt },
              output: { images },
            },
          ],
        } as UIMessage)
      : message,
  );
}

/** Drop the placeholder answer after a failure; the prompt stays visible. */
export function failImageTurn(messages: UIMessage[], id: string): UIMessage[] {
  return messages.filter((message) => message.id !== `${id}:image`);
}

/** Images the thread can display: an https URL or inline data, nothing else. */
export function usableImages(body: unknown): ThreadImage[] {
  const images = (body as { images?: unknown } | null)?.images;
  if (!Array.isArray(images)) return [];
  return images.flatMap((image): ThreadImage[] => {
    if (!image || typeof image !== "object") return [];
    const { url, data, prompt, revisedPrompt } = image as Record<
      string,
      unknown
    >;
    const safeUrl =
      typeof url === "string" && url.startsWith("https://") ? url : undefined;
    const safeData = typeof data === "string" && data ? data : undefined;
    if (!safeUrl && !safeData) return [];
    return [
      {
        ...(safeUrl ? { url: safeUrl } : { data: safeData }),
        ...(typeof prompt === "string" ? { prompt } : {}),
        ...(typeof revisedPrompt === "string" ? { revisedPrompt } : {}),
      },
    ];
  });
}

/** One sentence the creator can act on, for each way image generation fails. */
export function imageErrorMessage(status: number, body: unknown): string {
  const reason = (body as { reason?: unknown } | null)?.reason;
  if (status === 401) return "Sign in to create images with your credits.";
  if (status === 402 || reason === "insufficient_credits")
    return "Not enough credits for this image. Add credits in Settings → Billing.";
  if (reason === "account_changed")
    return "Your account changed. Reload before creating this image.";
  if (reason === "operation_pending")
    return "This image is still being recovered. Send the same prompt again to check on it; you will not be charged twice.";
  if (reason === "generation_failed")
    return "The image failed and its credits were returned. Try again.";
  if (status === 400) return "Describe the image in up to 2,000 characters.";
  return "The image could not be created right now. Try again shortly.";
}
