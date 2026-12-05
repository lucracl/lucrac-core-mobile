
import type {
  AIMessage,
  AIResponse
} from "../types/provider";

import type {
  ModelCapability,
  AIProvider
} from "../types/model";

import { getEnabledModels } from "../registry/models";
import { getProvider } from "../providers/provider-registry";
import { selectBestModel } from "./selector";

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
