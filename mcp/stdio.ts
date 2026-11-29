import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { openLibrary } from "./library.js";
import { createServer } from "./server.js";
import { readData } from "./transport-data.js";

const server = createServer(await openLibrary(readData(import.meta.url)));
await server.connect(new StdioServerTransport());
