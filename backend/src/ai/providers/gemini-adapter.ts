
import type {
  AIProviderAdapter,
  AIRequest,
  AIResponse
} from "../types/provider.js";

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;

  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };

  error?: {
    message?: string;
  };
}

export class GeminiAdapter implements AIProviderAdapter {
  readonly provider = "google" as const;

  async generate(
    request: AIRequest
  ): Promise<AIResponse> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error(
        "Falta configurar GEMINI_API_KEY en el backend."
      );
    }

    if (request.model.provider !== this.provider) {
      throw new Error(
        "El modelo seleccionado no pertenece a Google."
      );
    }

    const systemMessages = request.messages
      .filter((message) => message.role === "system")
      .map((message) => message.content);

    const contents = request.messages
      .filter((message) => message.role !== "system")
      .map((message) => ({
        role:
          message.role === "assistant"
            ? "model"
            : "user",
        parts: [{ text: message.content }]
      }));

    if (contents.length === 0) {
      throw new Error(
        "La solicitud necesita mensajes de conversación."
      );
    }

    const generationConfig = {
      ...(request.temperature !== undefined
        ? { temperature: request.temperature }
        : {}),
      ...(request.maxOutputTokens !== undefined
        ? { maxOutputTokens: request.maxOutputTokens }
        : {})
    };

    const body = {
      ...(systemMessages.length > 0
        ? {
            systemInstruction: {
              parts: [
                { text: systemMessages.join("\n\n") }
              ]
            }
          }
        : {}),
      contents,
      ...(Object.keys(generationConfig).length > 0
        ? { generationConfig }
        : {})
    };

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      `${encodeURIComponent(request.model.providerModelId)}:generateContent`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000)
    });

    const data = await response.json() as GeminiResponse;

    if (!response.ok) {
      throw new Error(
        `Gemini API (${response.status}): ${
          data.error?.message ?? "Error desconocido."
        }`
      );
    }

    const content = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!content) {
      throw new Error(
        "Gemini no devolvió texto. La respuesta pudo estar vacía o bloqueada."
      );
    }

    return {
      provider: "google",
      modelId: request.model.id,
      content,
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount
    };
  }
      }
