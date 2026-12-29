import type { PluginClientContext } from "@getpaseo/plugin/client";
import type { PendingRequest } from "../shared/delegate";

export interface PendingStore {
  get(agentId: string): readonly PendingRequest[];
  subscribe(listener: () => void): () => void;
}

const NONE: readonly PendingRequest[] = [];

/** Every agent's pending requests, which the SDK's agent hook for components does not carry. */
export function watchPending(client: PluginClientContext): PendingStore & { stop(): void } {
  const pending = new Map<string, readonly PendingRequest[]>();
  const listeners = new Set<() => void>();
  const lifetime = new AbortController();

  function set(agentId: string, requests: readonly PendingRequest[]): void {
    if (requests.length === 0 && !pending.has(agentId)) return;
    if (requests.length === 0) pending.delete(agentId);
    else pending.set(agentId, requests);
    for (const listener of listeners) listener();
  }

  void client.paseo.agents
    .list({ subscribe: {}, signal: lifetime.signal })
    .then(({ subscription }) => {
      subscription.subscribe({
        snapshot: ({ entries }) => {
          for (const { agent } of entries) set(agent.id, agent.pendingPermissions);
        },
        update: (message) => {
          if (message.type !== "agent_update") return;
          const update = message.payload;
          if (update.kind === "remove") set(update.agentId, NONE);
          else set(update.agent.id, update.agent.pendingPermissions);
        },
      });
      return undefined;
    })
    .catch((error: unknown) => {
      if (!lifetime.signal.aborted) console.error("[decision-assist] Observation failed", error);
    });

  return {
    get: (agentId) => pending.get(agentId) ?? NONE,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    stop: () => lifetime.abort(),
  };
}
