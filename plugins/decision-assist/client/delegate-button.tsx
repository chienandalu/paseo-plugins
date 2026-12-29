import {
  type PluginChatFooterItemProps,
  usePaseo,
  useSettings,
} from "@getpaseo/plugin/client";
import { useToast } from "@getpaseo/plugin/client/react-native";
import { useMutation } from "@tanstack/react-query";
import { type ComponentType, useCallback, useSyncExternalStore } from "react";
import { Pressable, Text } from "react-native";
import { type Delegation, delegation } from "../shared/delegate";
import { decisionSettings } from "../shared/settings";
import type { PendingStore } from "./pending";

/** Sits above Paseo's question card. Only a press answers; nothing is ever answered by itself. */
export function createDelegateButton(store: PendingStore): ComponentType<PluginChatFooterItemProps> {
  return function DelegateButton({ agentId, theme }: PluginChatFooterItemProps) {
    const settings = useSettings(decisionSettings);
    const paseo = usePaseo();
    const toast = useToast();
    const subscribe = useCallback((listener: () => void) => store.subscribe(listener), []);
    const requests = useSyncExternalStore(subscribe, () => store.get(agentId));
    const answer = useMutation({
      mutationFn: (choice: Delegation) => paseo.agents.ref(agentId).respondToPermission(choice),
      onError: (error) => toast.error(error instanceof Error ? error.message : String(error)),
    });

    if (settings.status !== "ready" || !settings.values.delegateButton) return null;
    // Paseo's card shows the oldest request first, so only that one is offered.
    const first = requests[0];
    const choice = first ? delegation(first) : null;
    if (!choice) return null;
    return (
      <Pressable
        accessibilityRole="button"
        disabled={answer.isPending}
        onPress={() => answer.mutate(choice)}
        style={{
          alignSelf: "flex-start",
          marginVertical: 8,
          paddingVertical: 10,
          paddingHorizontal: 14,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: theme.colors.border,
          opacity: answer.isPending ? 0.5 : 1,
        }}
      >
        <Text style={{ color: theme.colors.foreground }}>Let the agent decide</Text>
      </Pressable>
    );
  };
}
