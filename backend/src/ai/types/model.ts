
export type AIProvider =
  | "google"
  | "openai"
  | "anthropic"
  | "xai"
  | "deepseek"
  | "mistral"
  | "qwen"
  | "meta"
  | "custom";

export type ModelCapability =
  | "conversation"
  | "coding"
  | "reasoning"
  | "research"
  | "vision"
  | "audio"
  | "translation"
  | "long_context"
  | "fast_response";

export type ModelModality =
  | "text"
  | "image"
  | "audio"
  | "video";

export type ModelStatus =
  | "available"
  | "unavailable"
  | "maintenance"
  | "untested";

export type CostTier =
  | "free"
  | "low"
  | "medium"
  | "high"
  | "variable"
  | "unknown";

export interface AIModel {
  id: string;
  name: string;
  provider: AIProvider;

  // Identificador exacto que utiliza la API del proveedor.
  providerModelId: string;

  capabilities: ModelCapability[];
  modalities: ModelModality[];

  status: ModelStatus;
  enabled: boolean;

  contextWindow?: number;
  costTier: CostTier;

  priority: number;
  updatedAt: string;
}

export type RoutingMode =
  | "automatic"
  | "manual"
  | "collaboration";

export interface RouterPreferences {
  mode: RoutingMode;
  selectedModelId?: string;
  allowCollaboration: boolean;
  requireConfirmationForSensitiveData: boolean;
}
