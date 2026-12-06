
import { createServer } from "node:http";

import { registerDefaultAI } from "./ai/bootstrap.js";
import { getAllModels } from "./ai/registry/models.js";
import { authenticateRequest } from "./auth/auth-middleware.js";
import { readJsonBody, JsonBodyError } from "./http/read-json-body.js";
import {
  validateChatRequest,
  ChatRequestError
} from "./http/validate-chat-request.js";
import { routeChat } from "./ai/router/router.js";

registerDefaultAI();

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  try {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200);
      res.end(JSON.stringify({
        status: "online",
        name: "LUCRAC CORE",
        version: "0.2.0"
      }));
      return;
    }

    if (req.method === "GET" && req.url === "/ai/models") {
      const models = getAllModels();

      res.writeHead(200);
      res.end(JSON.stringify({
        total: models.length,
        models
      }));
      return;
    }

    if (req.method === "GET" && req.url === "/auth/me") {
      const user = await authenticateRequest(req, res);
      if (!user) return;

      res.writeHead(200);
      res.end(JSON.stringify({
        authenticated: true,
        userId: user.id
      }));
      return;
    }

    if (req.method === "POST" && req.url === "/v1/chat/messages") {
      const user = await authenticateRequest(req, res);
      if (!user) return;

      const contentType = req.headers["content-type"] ?? "";

      if (!contentType.toLowerCase().includes("application/json")) {
        res.writeHead(415);
        res.end(JSON.stringify({
          error: "Se requiere contenido JSON."
        }));
        return;
      }

      let body: unknown;

      try {
        body = await readJsonBody(req);
      } catch (error) {
        if (error instanceof JsonBodyError) {
          const status = error.code === "BODY_TOO_LARGE" ? 413 : 400;

          res.writeHead(status);
          res.end(JSON.stringify({
            error:
              error.code === "BODY_TOO_LARGE"
                ? "La solicitud supera el tamaño permitido."
                : "El cuerpo JSON está vacío o no es válido."
          }));
          return;
        }

        throw error;
      }

      let chatRequest;

      try {
        chatRequest = validateChatRequest(body);
      } catch (error) {
        if (error instanceof ChatRequestError) {
          res.writeHead(400);
          res.end(JSON.stringify({
            error: "La solicitud del chat no es válida.",
            code: error.code
          }));
          return;
        }

        throw error;
      }

      try {
        const result = await routeChat(chatRequest);

        res.writeHead(200);
        res.end(JSON.stringify({
          success: true,
          userId: user.id,
          response: result.content,
          provider: result.provider,
          modelId: result.modelId,
          usage: {
            inputTokens: result.inputTokens,
            outputTokens: result.outputTokens
          }
        }));
      } catch {
        res.writeHead(503);
        res.end(JSON.stringify({
          error: "No hay un modelo disponible para completar la solicitud."
        }));
      }

      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({
      error: "Ruta no encontrada."
    }));

  } catch {
    if (res.writableEnded) return;

    if (!res.headersSent) {
      res.writeHead(500);
      res.end(JSON.stringify({
        error: "Error interno del servidor."
      }));
    } else {
      res.destroy();
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`LUCRAC CORE Backend activo en puerto ${PORT}`);
});
