
import { createServer } from "node:http";

import { registerDefaultAI } from "./ai/bootstrap.js";
import { getAllModels } from "./ai/registry/models.js";
import { authenticateRequest } from "./auth/auth-middleware.js";

// Inicializar proveedores y modelos
registerDefaultAI();

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  try {
    // Comprobar estado del servidor
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200);
      res.end(JSON.stringify({
        status: "online",
        name: "LUCRAC CORE",
        version: "0.2.0"
      }));
      return;
    }

    // Consultar modelos registrados
    if (req.method === "GET" && req.url === "/ai/models") {
      const models = getAllModels();

      res.writeHead(200);
      res.end(JSON.stringify({
        total: models.length,
        models
      }));
      return;
    }

    // Consultar la sesión del usuario autenticado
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

    // Ruta inexistente
    res.writeHead(404);
    res.end(JSON.stringify({
      error: "Ruta no encontrada"
    }));

  } catch {
    // Evitar respuestas duplicadas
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
  console.log(
    `LUCRAC CORE Backend activo en puerto ${PORT}`
  );
});
