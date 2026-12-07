import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";

const inputSchema = z.object({
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .optional()
    .describe(
      "IANA time zone name, for example 'Asia/Karachi', 'Europe/London' or 'America/New_York'. Leave it out for UTC. Convert city names to their IANA zone first.",
    ),
});

const outputSchema = z.object({
  timezone: z.string().describe("The IANA time zone used, in its canonical form."),
  localTime: z.string().describe("The current date and time in that zone, written out for people."),
  utcOffset: z.string().describe("The zone's offset from UTC right now, for example 'GMT+05:00'."),
  isoUtc: z.string().describe("The same instant in ISO 8601, in UTC."),
});

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Return the current date and time in an IANA time zone (UTC if none is given). Use this whenever the user asks what time or date it is, anywhere. Not for greeting people.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        // The answer changes every second, so a repeat call is not the same result.
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ timezone = "UTC" }) => {
      // Intl rejects unknown zones with a RangeError. Turn that into a
      // recoverable tool error that tells the model how to fix its call.
      let local: Intl.DateTimeFormat;
      let offset: Intl.DateTimeFormat;
      try {
        local = new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone,
          dateStyle: "full",
          timeStyle: "medium",
        });
        offset = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, timeZoneName: "longOffset" });
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown time zone "${timezone}". Use an IANA name such as "Asia/Karachi" or "Europe/London", or leave timezone out for UTC.`,
            },
          ],
        };
      }

      const now = new Date();
      const output = {
        timezone: local.resolvedOptions().timeZone,
        localTime: local.format(now),
        utcOffset: offset.formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "GMT",
        isoUtc: now.toISOString(),
      };
      return {
        content: [
          { type: "text", text: `It is ${output.localTime} in ${output.timezone} (${output.utcOffset}).` },
        ],
        structuredContent: output,
      };
    },
  );
}
