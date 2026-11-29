import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "./server.js";
import { openLibrary } from "./library.js";

interface Env { LIBRARY: { fetch(request: Request): Promise<Response> } }
let snapshot: Awaited<ReturnType<typeof openLibrary>> | undefined;

async function currentLibrary(env: Env, origin: string) {
  if (snapshot) return snapshot;
  const data = await openLibrary(async file => {
    const response = await env.LIBRARY.fetch(new Request(new URL(file, origin)));
    if (!response.ok) throw new Error(`Unable to read bundled data: ${file} (${response.status})`);
    return response.text();
  });
  snapshot = data;
  return data;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({ name: "scenebento", transport: "streamable-http", readOnly: true });
    }
    if (url.pathname !== "/mcp") return new Response(null, { status: 404 });
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return new Response(null, { status: 403 });
    try {
      const library = await currentLibrary(env, url.origin);
      const server = createServer(library);
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 65536,
      });
      await server.connect(transport);
      try {
        return await transport.handleRequest(request);
      } finally {
        await server.close();
      }
    } catch (error) {
      console.error("MCP request failed", error);
      return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "SceneBento is temporarily unavailable." } }, { status: 503 });
    }
  },
};
