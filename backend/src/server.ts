
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        status: "online",
        name: "LUCRAC CORE",
        version: "0.1.0"
      })
    );
    return;
  }

  res.writeHead(404);
  res.end(
    JSON.stringify({
      error: "Ruta no encontrada"
    })
  );
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`LUCRAC CORE Backend activo en puerto ${PORT}`);
});
