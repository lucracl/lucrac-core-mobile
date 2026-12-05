
import type {
  AIProviderAdapter
} from "../types/provider.js";

import type {
  AIProvider
} from "../types/model.js";

const providers = new Map<
  AIProvider,
  AIProviderAdapter
>();

export function registerProvider(
  adapter: AIProviderAdapter
): void {
  providers.set(adapter.provider, adapter);
}

export function getProvider(
  provider: AIProvider
): AIProviderAdapter | undefined {
  return providers.get(provider);
}

export function getRegisteredProviders(): AIProvider[] {
  return [...providers.keys()];
}

export function removeProvider(
  provider: AIProvider
): boolean {
  return providers.delete(provider);
}
