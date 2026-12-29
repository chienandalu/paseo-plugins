import type { PluginClientContext } from "@getpaseo/plugin/client";
import { createDelegateButton } from "./client/delegate-button";
import { watchPending } from "./client/pending";
import { DecisionSettingsScreen } from "./client/settings-screen";

export default function contribute(client: PluginClientContext) {
  const pending = watchPending(client);
  client.addChatFooterItem({ id: "delegate", Component: createDelegateButton(pending) });
  client.addSettingsScreen({
    id: "decisions",
    title: "Settings",
    icon: "Signpost",
    Component: DecisionSettingsScreen,
  });
  return () => pending.stop();
}
