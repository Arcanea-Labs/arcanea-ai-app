export interface ChatErrorMessage {
  title: string;
  action: string;
  /** Where the creator fixes it. Defaults to provider settings. */
  link?: { href: string; label: string };
}

/** Fixed recovery copy: provider responses may contain credentials or private text. */
export function getErrorMessage(error: string | Error): ChatErrorMessage {
  const message = (
    typeof error === "string" ? error : error.message
  ).toLowerCase();
  // Arcanea account and credit states come first: they are not provider faults.
  if (message.includes("sign in to")) {
    return {
      title: "Sign in to continue",
      action:
        "Sign in to use your Arcanea credits, or add your own provider key in Settings → Providers.",
      link: { href: "/auth/login?next=%2Fchat", label: "Sign in" },
    };
  }
  if (
    message.includes("out of credits") ||
    message.includes("not enough credits")
  ) {
    return {
      title: "Out of credits",
      action:
        "Add credits in Settings → Billing, or use your own provider key in Settings → Providers.",
      link: { href: "/settings/billing", label: "Add credits" },
    };
  }
  if (message.includes("credits are unavailable")) {
    return {
      title: "Credits unavailable right now",
      action:
        "Nothing was charged. Try again shortly, or use your own provider key in Settings → Providers.",
    };
  }
  if (message.includes("account changed")) {
    return {
      title: "Your account changed",
      action: "Reload the page before sending again.",
    };
  }
  if (message.includes("still being recovered")) {
    return {
      title: "Image still in progress",
      action:
        "Send the same prompt again to check on it. You will not be charged twice.",
    };
  }
  if (message.includes("credits were returned")) {
    return {
      title: "Image failed",
      action: "Its credits were returned. Try again.",
    };
  }
  if (message.includes("describe the image")) {
    return {
      title: "Prompt too long",
      action: "Describe the image in up to 2,000 characters.",
    };
  }
  if (message.includes("image could not be created")) {
    return {
      title: "Image not created",
      action: "Try again shortly.",
    };
  }
  if (message.includes("empty response")) {
    return {
      title: "No text returned",
      action:
        "Your message remains available. Check your provider before sending again; it may charge for work already started.",
    };
  }
  if (
    message.includes("connect your provider key") ||
    message.includes("customer_key_required") ||
    message.includes("no api key")
  ) {
    return {
      title: "Connect your provider",
      action:
        "Add your own provider key in Settings → Providers, then send your message when you’re ready.",
    };
  }
  if (
    message.includes("api key") ||
    message.includes("401") ||
    message.includes("403")
  ) {
    return {
      title: "Check your provider key",
      action:
        "Check the selected provider and key in Settings → Providers before sending again.",
    };
  }
  if (message.includes("rate") || message.includes("429")) {
    return {
      title: "Provider rate limit reached",
      action:
        "Wait a moment, or check your provider’s usage limit before sending again.",
    };
  }
  if (message.includes("network") || message.includes("fetch")) {
    return {
      title: "Connection lost",
      action: "Check your connection before sending again.",
    };
  }
  if (
    message.includes("token") ||
    message.includes("length") ||
    message.includes("too long")
  ) {
    return {
      title: "Message too long",
      action: "Shorten your message or start a new chat.",
    };
  }
  if (message.includes("timeout") || message.includes("etimedout")) {
    return {
      title: "Response timed out",
      action:
        "Check your provider before sending again. It may charge for work already started.",
    };
  }
  return {
    title: "Response interrupted",
    action:
      "Check your provider before sending again. Text already received remains available.",
  };
}
