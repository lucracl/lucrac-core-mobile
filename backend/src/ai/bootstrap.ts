
import { registerModel } from "./registry/models.js";
import { registerProvider } from "./providers/provider-registry.js";
import { GeminiAdapter } from "./providers/gemini-adapter.js";

export function registerDefaultAI(): void {
  registerProvider(new GeminiAdapter());

  registerModel({
    id: "google-gemini-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "google",
    providerModelId:
      process.env.GEMINI_MODEL_ID ?? "gemini-3.5-flash-lite",

    capabilities: [
      "conversation",
      "fast_response"
    ],

    modalities: ["text"],

    status: "untested",
    enabled: true,

    costTier: "unknown",
    priority: 100,
    updatedAt: new Date().toISOString()
  });
}
