import type { DecisionSettings } from "../shared/settings";

/**
 * Names no single tool: each provider has its own, and some only in certain modes (Codex offers
 * `request_user_input` in Plan mode). Kept short, since every request of the agent carries it.
 */
export const GUIDANCE = `Working with your user, who supervises several agents and answers by exception:
- Ask only when a decision needs human judgment. Settle trivial, reversible choices yourself and mention them.
- To ask, use your structured question tool (such as AskUserQuestion, request_user_input or question) when this mode offers one; otherwise ask in one short message.
- Give concrete, concise options, the recommended one first and marked "(Recommended)", with a brief reason. Group independent decisions into one request.
- The user may answer that you decide: take your recommendation and carry on.
- Keep working on whatever a pending decision does not block.
- Permissions and security approvals are separate: never ask for them as questions.`;

export function guidanceFor(settings: DecisionSettings, provider: string): string | null {
  if (!settings.guidance || settings.excludedProviders.includes(provider)) return null;
  return settings.instructions ? `${GUIDANCE}\n${settings.instructions}` : GUIDANCE;
}
