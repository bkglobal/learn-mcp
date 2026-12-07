import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// Every 2026-07-28 request describes itself: protocol version, client and
// capabilities travel in _meta, and Mcp-Method / Mcp-Name repeat the body in headers.
const meta = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "0" },
  "io.modelcontextprotocol/clientCapabilities": {},
};

function greetRequest(id: number, name: string): Request {
  return new Request("http://localhost/mcp", {
    method: "POST",
    headers: {
      // A Request built in a test has no Host header, but real HTTP always
      // does. The handler rejects requests without an allowed Host (a DNS
      // rebinding guard), so we send the one wrangler dev would send.
      host: "localhost",
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2026-07-28",
      "mcp-method": "tools/call",
      "mcp-name": "greet",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: { name: "greet", arguments: { name }, _meta: meta },
    }),
  });
}

interface GreetResponse {
  id: number;
  result: { structuredContent: { greeting: string }; isError?: boolean };
}

// The handler may answer as plain JSON or as one Server-Sent Event; accept both.
async function readJsonRpc(response: Response): Promise<GreetResponse> {
  const text = await response.text();
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const data = text
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice("data:".length).trim())
      .join("");
    return JSON.parse(data) as GreetResponse;
  }
  return JSON.parse(text) as GreetResponse;
}

describe("stateless server", () => {
  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Customer-${String(i + 1).padStart(2, "0")}`);

    // Fire all 20 at once into the same isolate, so the requests overlap.
    // Note: greet does no I/O yet, so requests barely overlap and a shared
    // module-level McpServer would still pass. From step 2, when tools await
    // KV, the SDK rejects a reused server (HTTP 500) and this test catches it.
    const responses = await Promise.all(
      names.map((name, i) => exports.default.fetch(greetRequest(i + 1, name))),
    );

    const bodies = await Promise.all(responses.map(readJsonRpc));

    bodies.forEach((body, i) => {
      expect(responses[i]?.status).toBe(200);
      // The reply belongs to this request (same JSON-RPC id)...
      expect(body.id).toBe(i + 1);
      expect(body.result.isError).toBeFalsy();
      // ...and carries exactly this request's name, so no one else's.
      expect(body.result.structuredContent.greeting).toBe(
        `Hello, ${names[i]}! Welcome to Stockroom's MCP server.`,
      );
    });
  });
});
