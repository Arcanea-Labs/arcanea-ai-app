"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UIMessage } from "ai";
import { useAuth } from "@/lib/auth/context";
import { requestImages } from "@/lib/imagine/request";
import {
  completeImageTurn,
  failImageTurn,
  imageErrorMessage,
  pendingImageTurn,
  usableImages,
} from "@/lib/chat/thread-image";

/**
 * Creates an image from the chat composer and places it in the conversation.
 * Credits are reserved and settled by /api/imagine/generate; this hook only
 * shows the outcome.
 */
export function useThreadImage({
  messages,
  setMessages,
  setError,
}: {
  messages: UIMessage[];
  setMessages: (messages: UIMessage[]) => void;
  setError: (message: string | null) => void;
}) {
  const { credentialScope } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const latest = useRef(messages);
  useEffect(() => {
    latest.current = messages;
  }, [messages]);

  const createImage = useCallback(
    async (prompt: string) => {
      const text = prompt.trim();
      if (!text || isCreating) return;
      const token = credentialScope.get();
      const id = crypto.randomUUID();
      const update = (next: UIMessage[]) => {
        // A sign-out or account switch clears the thread; never write into it.
        if (!credentialScope.isCurrent(token)) return;
        latest.current = next;
        setMessages(next);
      };
      setError(null);
      setIsCreating(true);
      update([...latest.current, ...pendingImageTurn(text, id)]);
      try {
        const response = await requestImages(
          { prompt: text, count: 1, aspectRatio: "1:1" },
          { scope: credentialScope, token },
        );
        const body: unknown = await response.json().catch(() => null);
        const images = response.ok ? usableImages(body) : [];
        if (images.length === 0) {
          update(failImageTurn(latest.current, id));
          if (credentialScope.isCurrent(token))
            setError(imageErrorMessage(response.status, body));
          return;
        }
        update(completeImageTurn(latest.current, id, text, images));
      } catch (error) {
        update(failImageTurn(latest.current, id));
        if (credentialScope.isCurrent(token))
          setError(
            token.actor?.startsWith("user:")
              ? error instanceof Error
                ? error.message
                : imageErrorMessage(0, null)
              : imageErrorMessage(401, null),
          );
      } finally {
        setIsCreating(false);
      }
    },
    [credentialScope, isCreating, setError, setMessages],
  );

  return { createImage, isCreating };
}
