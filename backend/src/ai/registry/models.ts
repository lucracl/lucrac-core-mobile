
import type { AIModel } from "../types/model.js";

// Registro central de modelos de LUCRAC CORE.
// Los modelos se añadirán cuando sus proveedores estén configurados
// y su disponibilidad haya sido comprobada.

const models: AIModel[] = [];

export function registerModel(model: AIModel): void {
  const existingIndex = models.findIndex(
    (item) => item.id === model.id
  );

  if (existingIndex !== -1) {
    models[existingIndex] = model;
    return;
  }

  models.push(model);
}

export function getAllModels(): AIModel[] {
  return [...models];
}

export function getEnabledModels(): AIModel[] {
  return models.filter(
    (model) => model.enabled && model.status === "available"
  );
}

export function getModelById(id: string): AIModel | undefined {
  return models.find((model) => model.id === id);
}

export function removeModel(id: string): boolean {
  const index = models.findIndex(
    (model) => model.id === id
  );

  if (index === -1) return false;

  models.splice(index, 1);
  return true;
}
