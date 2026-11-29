import { createServer as createHttpServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { openLibrary } from "./library.js";
import { createServer } from "./server.js";
import { readData } from "./transport-data.js";

const library = await openLibrary(readData(import.meta.url));
const host = process.env.SCENEBENTO_MCP_HOST || "127.0.0.1";
const port = Number(process.env.SCENEBENTO_MCP_PORT || 8787);
const origin = process.env.SCENEBENTO_MCP_ORIGIN ? new URL(process.env.SCENEBENTO_MCP_ORIGIN).origin : undefined;
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Invalid SCENEBENTO_MCP_PORT");

const app = createHttpServer(async (req, res) => {
  const address = app.address();
  if (!address || typeof address === "string") return res.writeHead(503).end();
  const local = `http://${host}:${address.port}`;
  const endpoint = new URL(origin || local);
  if (req.headers.host !== endpoint.host && req.headers.host !== new URL(local).host)
    return res.writeHead(421).end();
  if (req.headers.origin && req.headers.origin !== endpoint.origin)
    return res.writeHead(403).end();
  if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ name: "scenebento", lessons: library.index.lessons.length }));
  }
  if (req.url !== "/mcp") return res.writeHead(404).end();
  if (req.method !== "POST") return res.writeHead(405, { allow: "POST" }).end();

  const server = createServer(library);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined,
    enableJsonResponse: true, maxRequestBodySize: 65536 });
  res.once("close", () => { void server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "MCP request failed");
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

app.listen(port, host, () => {
  const address = app.address();
  if (address && typeof address !== "string")
    console.error(`SceneBento MCP listening at http://${host}:${address.port}/mcp`);
});
