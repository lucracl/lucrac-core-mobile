
import { createServer } from "node:http";

import { registerDefaultAI } from "./ai/bootstrap.js";
import { getAllModels } from "./ai/registry/models.js";

// Inicializar proveedores y modelos
registerDefaultAI();

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  // Comprobar estado del servidor
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        status: "online",
        name: "LUCRAC CORE",
        version: "0.2.0"
      })
    );
    return;
  }

  // Consultar modelos registrados
  if (req.method === "GET" && req.url === "/ai/models") {
    const models = getAllModels();

    res.writeHead(200);
    res.end(
      JSON.stringify({
        total: models.length,
        models
      })
    );
    return;
  }

  // Ruta inexistente
  res.writeHead(404);
  res.end(
    JSON.stringify({
      error: "Ruta no encontrada"
    })
  );
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `LUCRAC CORE Backend activo en puerto ${PORT}`
  );
});
