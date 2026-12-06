
import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import type { User } from "@supabase/supabase-js";

import { verifyAccessToken } from "./auth.js";

export async function authenticateRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<User | null> {
  const authHeader = req.headers.authorization;

  if (typeof authHeader !== "string") {
    res.writeHead(401);
    res.end(JSON.stringify({
      error: "Autenticación requerida."
    }));
    return null;
  }

  const match = authHeader.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    res.writeHead(401);
    res.end(JSON.stringify({
      error: "Token de autenticación inválido."
    }));
    return null;
  }

  try {
    const user = await verifyAccessToken(
      match[1].trim()
    );

    if (!user) {
      res.writeHead(401);
      res.end(JSON.stringify({
        error: "Sesión inválida o expirada."
      }));
      return null;
    }

    return user;

  } catch {
    res.writeHead(503);
    res.end(JSON.stringify({
      error: "Servicio de autenticación no disponible."
    }));
    return null;
  }
}
