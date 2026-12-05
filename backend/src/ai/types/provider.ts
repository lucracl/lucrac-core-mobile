
import type {
  AIProvider,
  AIModel
} from "./model.js";

export type MessageRole =
  | "system"
  | "user"
  | "assistant";

export interface AIMessage {
  role: MessageRole;
  content: string;
}

export interface AIRequest {
  model: AIModel;
  messages: AIMessage[];
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AIResponse {
  provider: AIProvider;
  modelId: string;
  content: string;
  inputTokens?: number;
  outputTokens?: number;
}

export interface AIProviderAdapter {
  readonly provider: AIProvider;

  generate(
    request: AIRequest
  ): Promise<AIResponse>;
}
