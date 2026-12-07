import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time";
import { registerGreet } from "./tools/greet";

// The factory that createMcpHandler calls on EVERY request.
// It builds a brand-new McpServer each time, so no request can see another
// request's server or state. Never move the server (or anything mutable) up
// to module level: one Worker isolate serves many requests at once.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "0.1.0",
  });

  registerGreet(server);
  registerGetTime(server);

  return server;
}
