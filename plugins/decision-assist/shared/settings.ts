import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const decisionSettings = defineSettings({
  id: "decisions",
  scope: "host",
  version: 1,
  schema: z.object({
    /** Add the interaction guidance to agents as they open. */
    guidance: z.boolean().default(true),
    /** Appended to the built-in guidance. */
    instructions: z.string().trim().max(2000).default(""),
    /** Agent providers that get no guidance. */
    excludedProviders: z.array(z.string().trim().min(1)).default([]),
    /** Show the button that hands a pending question back to the agent. */
    delegateButton: z.boolean().default(true),
  }),
});

export type DecisionSettings = z.output<typeof decisionSettings.schema>;
