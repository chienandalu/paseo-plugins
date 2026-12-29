# Architecture

## Two plugins

Suggestions and questions share no state, settings or lifecycle, so each is its own plugin and can
be installed, tested and proposed upstream alone.

| Concern | Where |
| --- | --- |
| Suggestion policy (who gets one) | `prompt-suggestions/shared/settings.ts` |
| Context reduction and masking | `server/transcript.ts`, `server/redact.ts`, `server/prompt.ts` |
| Provider and model selection | `server/backends.ts` |
| Generation | `server/generate.ts`, `codex.ts`, `opencode.ts`, `helper-agent.ts` |
| Lifecycle, cancel, concurrency | `server/suggestions.ts` |
| Presentation | `client/` |
| Interaction guidance | `decision-assist/server/guidance.ts` |
| Delegating a question | `decision-assist/shared/delegate.ts`, `client/` |

Questions are Paseo's and the providers': decision-assist only adds a system prompt line set through
`agent.open.before` and a button that answers with the same `respondToPermission` call the card uses.

## Why the CLIs and not a Paseo agent

Plugins have no lightweight inference API, and internal agents are no longer public. A background
agent works with any provider but loads that provider's whole system prompt. Same prediction:

| Provider | Helper agent input tokens | Tool-less CLI input tokens |
| --- | --- | --- |
| Claude Haiku | ~30,700 (cached) | ~700 |
| Codex | ~16,700 | ~4,000 |
| OpenCode (free model) | ~28,100 | ~340 |

So the helper agent is opt-in, only for providers without such a CLI.

## Against the original plugin

The original runs the same `claude -p` without `--effort`; current Haiku then spends about 180 to
290 thinking tokens per prediction (about 260 output tokens against 24 with `--effort low`). Input
is unchanged apart from two extra lines of system prompt. Live predictions took 1.5 to 1.8 s.

## Native suggestions

Not used. Paseo does not forward Claude's `prompt_suggestion` event, and wrapping the CLI to tee
its output would depend on internals. Forwarding it needs a change in Paseo; `native` mode is
reserved for that and suggests nothing until then.
