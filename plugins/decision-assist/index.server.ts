import type { PluginServerContext } from "@getpaseo/plugin/server";
import { guidanceFor } from "./server/guidance";
import { decisionSettings } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  const settings = server.registerSettings(decisionSettings);

  const remove = server.addHook("agent.open.before", async ({ request }) => {
    // Background agents are helpers with nobody to answer them.
    if (request.background || !request.capabilities.appendSystemPrompt) return;
    const state = await settings.read();
    if (state.status !== "ready") return;
    const guidance = guidanceFor(state.values, request.provider);
    if (!guidance) return;
    return { ...request, appendSystemPrompt: [...(request.appendSystemPrompt ?? []), guidance] };
  });

  return () => remove();
}
