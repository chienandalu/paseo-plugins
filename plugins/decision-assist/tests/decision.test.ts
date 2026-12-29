import { describe, expect, test, vi } from "vitest";
import contribute from "../index.server";
import { GUIDANCE, guidanceFor } from "../server/guidance";
import { DELEGATE_ANSWER, delegation } from "../shared/delegate";
import { decisionSettings } from "../shared/settings";

const settings = (values: object = {}) => decisionSettings.schema.parse(values);

const question = (extra: object = {}) => ({
  header: "Database",
  question: "Which database?",
  options: [{ label: "Postgres" }],
  allowOther: true,
  ...extra,
});
const request = (questions: object[], kind = "question") => ({
  id: "p1",
  kind,
  input: { questions },
});

describe("delegation", () => {
  test("answers every question in the card's own shape, keeping the request's input", () => {
    const second = question({ header: "Name", question: "Which name?", id: "name", options: [] });
    const result = delegation(request([question({ multiSelect: true }), second]));
    expect(result?.requestId).toBe("p1");
    expect(result?.response.behavior).toBe("allow");
    expect(result?.response.updatedInput.answers).toEqual({
      Database: DELEGATE_ANSWER,
      "Which database?": DELEGATE_ANSWER,
      Name: DELEGATE_ANSWER,
      "Which name?": DELEGATE_ANSWER,
      name: DELEGATE_ANSWER,
    });
    expect(result?.response.updatedInput.questions).toHaveLength(2);
  });

  test("survives providers that split multiple choice on commas", () => {
    expect(DELEGATE_ANSWER).not.toContain(",");
  });

  test.each([
    ["a tool permission", request([question()], "tool")],
    ["a plan approval", request([question()], "plan")],
    ["listed options only", request([question({ allowOther: false })])],
    ["a secret", request([question({ isSecret: true })])],
    ["one unanswerable question of two", request([question(), question({ allowOther: false })])],
    ["no questions", request([])],
  ])("is not offered for %s", (_, pending) => {
    expect(delegation(pending)).toBeNull();
  });
});

describe("guidance", () => {
  test("can be turned off, excluded per provider and extended", () => {
    expect(guidanceFor(settings(), "claude")).toBe(GUIDANCE);
    expect(guidanceFor(settings({ guidance: false }), "claude")).toBeNull();
    expect(guidanceFor(settings({ excludedProviders: ["codex"] }), "codex")).toBeNull();
    expect(guidanceFor(settings({ instructions: "Ask in Spanish." }), "claude")).toContain(
      "Ask in Spanish.",
    );
  });

  function hook() {
    let handler!: (input: unknown) => Promise<{ appendSystemPrompt: string[] } | undefined>;
    contribute({
      registerSettings: () => ({ read: async () => ({ status: "ready", values: settings() }) }),
      addHook: vi.fn((_, h) => ((handler = h), () => {})),
    } as never);
    return (request: object) => handler({ request });
  }
  const open = {
    provider: "claude",
    capabilities: { appendSystemPrompt: true },
    appendSystemPrompt: ["existing"],
  };

  test("is added after what other plugins added", async () => {
    const result = await hook()(open);
    expect(result?.appendSystemPrompt).toEqual(["existing", GUIDANCE]);
  });

  test("skips helpers and providers that cannot take it", async () => {
    await expect(hook()({ ...open, background: true })).resolves.toBeUndefined();
    await expect(
      hook()({ ...open, capabilities: { appendSystemPrompt: false } }),
    ).resolves.toBeUndefined();
  });
});
