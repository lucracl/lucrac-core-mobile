
import type {
  AIMessage,
  AIResponse
} from "../types/provider.js";

import type {
  ModelCapability,
  AIProvider
} from "../types/model.js";

import { getEnabledModels } from "../registry/models.js";
import { getProvider } from "../providers/provider-registry.js";
import { selectBestModel } from "./selector.js";

export interface ChatRequest {
  messages: AIMessage[];
  requiredCapabilities: ModelCapability[];
  preferredProvider?: AIProvider;
}

export async function routeChat(
  request: ChatRequest
): Promise<AIResponse> {
  const models = getEnabledModels();

  const model = selectBestModel(models, {
    requiredCapabilities: request.requiredCapabilities,
    preferredProvider: request.preferredProvider
  });

  if (!model) {
    throw new Error("No hay modelos disponibles para esta tarea.");
  }

  const provider = getProvider(model.provider);

  if (!provider) {
    throw new Error(
      `El proveedor ${model.provider} no está conectado.`
    );
  }

  return provider.generate({
    model,
    messages: request.messages
  });
}
