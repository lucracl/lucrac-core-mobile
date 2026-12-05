
import type {
  AIModel,
  ModelCapability
} from "../types/model.js";

export interface RoutingRequest {
  requiredCapabilities: ModelCapability[];
  preferredProvider?: AIModel["provider"];
  excludedModels?: string[];
}

export function selectBestModel(
  models: AIModel[],
  request: RoutingRequest
): AIModel | undefined {
  const excluded = new Set(
    request.excludedModels ?? []
  );

  const candidates = models.filter((model) => {
    if (!model.enabled) return false;
    if (model.status !== "available") return false;
    if (excluded.has(model.id)) return false;

    return request.requiredCapabilities.every(
      (capability) =>
        model.capabilities.includes(capability)
    );
  });

  candidates.sort((a, b) => {
    const aPreferred =
      a.provider === request.preferredProvider ? 1 : 0;

    const bPreferred =
      b.provider === request.preferredProvider ? 1 : 0;

    if (aPreferred !== bPreferred) {
      return bPreferred - aPreferred;
    }

    return b.priority - a.priority;
  });

  return candidates[0];
}
