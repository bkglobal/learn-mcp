import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once, when the isolate starts. The handler holds only configuration
// (the route and the factory), never request data, so sharing it is safe.
// For each request it calls createServer() to get a fresh McpServer.
// route "/mcp" is also the default; we spell it out so the endpoint is visible.
const handler = createMcpHandler(createServer, { route: "/mcp" });

// The default export must be an object with fetch, not the handler itself:
// Wrangler treats a function default export as a WorkerEntrypoint class.
export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
