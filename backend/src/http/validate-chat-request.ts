
import type {
  AIMessage
} from "../ai/types/provider.js";

import type {
  AIProvider,
  ModelCapability
} from "../ai/types/model.js";

export class ChatRequestError extends Error {
  constructor(
    public readonly code:
      | "INVALID_BODY"
      | "INVALID_MESSAGES"
      | "INVALID_CAPABILITIES"
      | "INVALID_PROVIDER"
  ) {
    super(code);
    this.name = "ChatRequestError";
  }
}

export interface ValidatedChatRequest {
  messages: AIMessage[];
  requiredCapabilities: ModelCapability[];
  preferredProvider?: AIProvider;
}

const validCapabilities: ModelCapability[] = [
  "conversation",
  "coding",
  "reasoning",
  "research",
  "vision",
  "audio",
  "translation",
  "long_context",
  "fast_response"
];

const validProviders: AIProvider[] = [
  "google",
  "openai",
  "anthropic",
  "xai",
  "deepseek",
  "mistral",
  "qwen",
  "meta",
  "custom"
];

export function validateChatRequest(
  body: unknown
): ValidatedChatRequest {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    throw new ChatRequestError("INVALID_BODY");
  }

  const data = body as Record<string, unknown>;

  if (
    !Array.isArray(data.messages) ||
    data.messages.length < 1
  ) {
    throw new ChatRequestError("INVALID_MESSAGES");
  }

  const messages: AIMessage[] = [];

  for (const item of data.messages) {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item)
    ) {
      throw new ChatRequestError("INVALID_MESSAGES");
    }

    const message = item as Record<string, unknown>;

    if (
      message.role !== "user" &&
      message.role !== "assistant"
    ) {
      throw new ChatRequestError("INVALID_MESSAGES");
    }

    if (
      typeof message.content !== "string" ||
      !message.content.trim()
    ) {
      throw new ChatRequestError("INVALID_MESSAGES");
    }

    messages.push({
      role: message.role,
      content: message.content
    });
  }

  if (messages[messages.length - 1].role !== "user") {
    throw new ChatRequestError("INVALID_MESSAGES");
  }

  if (
    !Array.isArray(data.requiredCapabilities) ||
    data.requiredCapabilities.length < 1 ||
    data.requiredCapabilities.length > validCapabilities.length
  ) {
    throw new ChatRequestError("INVALID_CAPABILITIES");
  }

  const requestedCapabilities: unknown[] =
    data.requiredCapabilities;

  const requiredCapabilities = [
    ...new Set(requestedCapabilities)
  ];

  if (
    !requiredCapabilities.every(
      (item) =>
        typeof item === "string" &&
        validCapabilities.includes(item as ModelCapability)
    )
  ) {
    throw new ChatRequestError("INVALID_CAPABILITIES");
  }

  let preferredProvider: AIProvider | undefined;

  if (data.preferredProvider !== undefined) {
    if (
      typeof data.preferredProvider !== "string" ||
      !validProviders.includes(data.preferredProvider as AIProvider)
    ) {
      throw new ChatRequestError("INVALID_PROVIDER");
    }

    preferredProvider = data.preferredProvider as AIProvider;
  }

  return {
    messages,
    requiredCapabilities: requiredCapabilities as ModelCapability[],
    ...(preferredProvider ? { preferredProvider } : {})
  };
}
