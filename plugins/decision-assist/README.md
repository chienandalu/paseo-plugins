<!-- npm shows this file; the Paseo registry shows OVERVIEW.md. Change both together. -->

# Decision assist for Paseo

Decision assist is for people who supervise several agents and want to be interrupted only for real decisions.

It does two things, without any model call of its own:

- **Guides agents** as they open: ask only when a decision needs your judgment, use the provider's own question tool when there is one, offer concrete options with a recommendation, group independent decisions, keep working on what is not blocked, and never ask for permissions as questions.
- **Adds a Let the agent decide button** above a pending question. Pressing it answers "You decide: go with your recommendation and continue." in Paseo's own format.

Questions themselves stay in Paseo's question card, with its options, multiple choice, free text and descriptions. The plugin never answers by itself, and never offers the button for permission or plan approvals, for secrets, or for questions that only accept their listed options.

## Install

Not published yet. From a copy of this repository:

```bash
paseo plugin install /absolute/path/to/paseo-plugins/plugins/decision-assist
```

## Setup

Requires Paseo 0.21.5 or later. No CLI, account or token.

Which agents can ask with a question card depends on the provider:

- Claude Code: `AskUserQuestion`.
- OpenCode: the `question` tool.
- Codex: depends on the model and mode. Plan mode offers `request_user_input`; some models also offer `request_user_input_async` in other modes. Otherwise the agent asks in plain text.
- Other providers: whatever Paseo already shows as a question; without it the agent asks in plain text.

## Settings

In Settings → Plugins, open the ⋯ menu of Decision assist and choose Settings:

- **Guide agents** (on): adds the guidance to agents whose provider accepts extra system instructions. It applies when an agent next opens.
- **Let the agent decide button** (on).
- **Extra instructions**: your own lines, appended to the guidance.
- **Providers without guidance**: comma separated provider IDs.

## What it reads and sends

The plugin sends nothing anywhere and stores only its settings. The guidance, about 200 tokens plus your extra instructions, is part of the agent's system prompt, so it goes to that agent's provider with each request. Helper (background) agents get none.

## Limits

The guidance is advice: a model can still ask in text or decide on its own. The button sits in the chat just above the question card and follows the oldest pending request. Its text is in English. The iOS and Android apps have not been tested, only phone-sized web.

## License

MIT.
