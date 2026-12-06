
import type { IncomingMessage } from "node:http";

export class JsonBodyError extends Error {
  constructor(
    public readonly code:
      | "BODY_TOO_LARGE"
      | "EMPTY_BODY"
      | "INVALID_JSON"
  ) {
    super(code);
    this.name = "JsonBodyError";
  }
}

const DEFAULT_MAX_BODY_BYTES = 5 * 1024 * 1024;

export async function readJsonBody<T = unknown>(
  req: IncomingMessage,
  maxBytes = DEFAULT_MAX_BODY_BYTES
): Promise<T> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk);

    totalBytes += buffer.length;

    if (totalBytes > maxBytes) {
      throw new JsonBodyError("BODY_TOO_LARGE");
    }

    chunks.push(buffer);
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");

  if (!rawBody.trim()) {
    throw new JsonBodyError("EMPTY_BODY");
  }

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    throw new JsonBodyError("INVALID_JSON");
  }
}
