# Step 01 notes: Hello World MCP server

**Live MCP URL:** `https://learn-mcp-step-01.khatribilal5.workers.dev/mcp`

A minimal remote MCP server on Cloudflare Workers, served over Streamable HTTP at `/mcp`, with no auth. It has two read-only tools: `greet` (required `name`) and `get_time` (optional IANA `timezone`, UTC by default).

## How it is built

- `src/index.ts` creates the handler once with Cloudflare's stateless `createMcpHandler` (`agents/mcp/server`). The handler holds only configuration.
- `src/server.ts` is the factory the handler calls on every request. It builds a new `McpServer` (MCP SDK v2, `@modelcontextprotocol/server`) and registers the tools, so nothing about a request is kept in module scope.
- `src/tools/` has one file per tool: a Zod 4 input and output schema, a description written for the model, annotations, and a text summary plus `structuredContent`. An unknown time zone returns a recoverable `isError` result.

## Run it locally

From this folder:

```
npm ci            # install the exact versions in package-lock.json
npm run dev       # serves http://localhost:8787/mcp
```

In a second terminal, open the MCP Inspector:

```
npx @modelcontextprotocol/inspector@2.18.0
```

Choose **Streamable HTTP**, enter `http://localhost:8787/mcp`, connect, list the tools and call each one. A browser GET on `/mcp` returns 405, which is expected: the server only answers POST.

If you call it with curl, a 2026-07-28 request needs an `Mcp-Method` header (and `Mcp-Name` for `tools/call`), plus the protocol version, client info and capabilities in `params._meta`. See `test/greet-concurrency.test.ts` for a complete request.

## Test it

```
npm run typecheck   # wrangler types && tsc (TypeScript 7, type-check only)
npm test            # Vitest in the Workers runtime via @cloudflare/vitest-plugin
```

The test sends 20 concurrent `greet` calls with different names and checks that each reply has its own id and its own name. Because `greet` does no I/O yet, it would also pass with a shared module-level `McpServer`. From step 2, when tools await KV, the SDK rejects a reused server and this test fails if anyone moves the server out of the factory.

## Deploy it

```
npx wrangler login      # once, with the bootcamp-only Cloudflare account
npx wrangler whoami     # check the account
npm run typecheck && npm test
npm run deploy          # deploys the Worker learn-mcp-step-01
```

The MCP URL is the `workers.dev` URL printed by the deploy, plus `/mcp`. A new URL can take a minute or two to answer.

## Connect it

- **Claude:** Customize → Connectors → + Add → Add custom connector, paste the `/mcp` URL, sign-in method **No sign-in**. In a chat, turn it on under + → Connectors. Test prompt: _Use the greet tool from my learn-mcp-step-01 connector to greet my new client, Ayesha._
- **ChatGPT:** ChatGPT Plugins → + → Add custom MCP server, paste the `/mcp` URL, **No authentication**, accept the warning, create and install the plugin. In a chat, type `@` and pick it. After redeploying, select **Refresh** on the plugin.

Screenshots of `greet` being called: `claude.png` and `chatgpt.png` in this folder.

## Practice questions

Practice: <!-- your answers, for example 1 B, 2 D, 3 A, ... then your score -->

## Reflection

<!-- Write these three lines yourself, in your own words. -->

- What I learned: I learned how to create the mcp server using modelcontextprotocol McpServer and connect it to chatgpt and claude.
- What was hard, and how I got past it: Nothing looked hard, everything was smooth and aligned.
- What I will learn next on my own: The basic mcp server without authentication.
