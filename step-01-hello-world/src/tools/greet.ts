import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";

// One schema gives us the TypeScript type, the runtime check and the JSON Schema
// the model reads. Keep inputs tight: required, trimmed, length-limited.
const inputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example 'Ayesha'."),
});

const outputSchema = z.object({
  greeting: z.string().describe("The greeting text."),
});

export function registerGreet(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      // The description is a prompt for the model: say what it does and when to use it.
      description:
        "Return a short, friendly greeting for a person by name. Use this when the user asks you to greet or say hello to someone. Not for telling the time.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ name }) => {
      const output = { greeting: `Hello, ${name}! Welcome to Stockroom's MCP server.` };
      return {
        content: [{ type: "text", text: output.greeting }],
        structuredContent: output,
      };
    },
  );
}
