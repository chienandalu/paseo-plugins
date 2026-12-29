import { type PluginSurfaceProps, useSettings } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsCard,
  SettingsInput,
  SettingsSection,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import { useState } from "react";
import { Text } from "react-native";
import { type DecisionSettings, decisionSettings } from "../shared/settings";

export function DecisionSettingsScreen({ theme }: PluginSurfaceProps) {
  const settings = useSettings(decisionSettings);
  const [drafts, setDrafts] = useState<{ instructions?: string; excluded?: string }>({});
  const style = { color: theme.colors.foreground };
  if (settings.status === "loading") return <Text style={style}>Loading settings…</Text>;
  if (settings.status !== "ready") {
    return (
      <SettingsSection title="Decision assist">
        <Text style={style}>{settings.error}</Text>
        <SettingsAction label="Try again" actionLabel="Reload" onPress={settings.reload} />
      </SettingsSection>
    );
  }
  const { values } = settings;
  const save = (patch: Partial<DecisionSettings>) =>
    void settings.save({ ...values, ...patch }, settings.revision);
  const saveText = () =>
    save({
      instructions: drafts.instructions ?? values.instructions,
      excludedProviders: (drafts.excluded ?? values.excludedProviders.join(","))
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
  return (
    <SettingsSection title="Decision assist">
      <SettingsCard>
        <SettingsSwitch
          label="Guide agents"
          hint="Ask only when needed, with options and a recommendation. Applies when an agent next opens."
          value={values.guidance}
          onValueChange={(guidance) => save({ guidance })}
        />
        <SettingsSwitch
          label="Let the agent decide button"
          hint="Shown above pending questions that accept a written answer."
          value={values.delegateButton}
          onValueChange={(delegateButton) => save({ delegateButton })}
        />
        <SettingsInput
          label="Extra instructions"
          initialValue={values.instructions}
          onChangeText={(instructions) => setDrafts((d) => ({ ...d, instructions }))}
        />
        <SettingsInput
          label="Providers without guidance"
          hint="Comma separated IDs, such as codex, opencode."
          initialValue={values.excludedProviders.join(", ")}
          onChangeText={(excluded) => setDrafts((d) => ({ ...d, excluded }))}
        />
        <SettingsAction label="Save text fields" actionLabel="Save" onPress={saveText} />
      </SettingsCard>
      {settings.saveError ? <Text style={style}>{settings.saveError}</Text> : null}
    </SettingsSection>
  );
}
