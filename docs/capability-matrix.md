# Capability matrix

Paseo 0.21.5, Claude Code 2.1.347, Codex 0.177.4, OpenCode 2.5.1. "Live" means run against a real
daemon and model; "Source" means read in the provider's or Paseo's code and not run.

## Next-prompt suggestions

| Provider | Native suggestion | Reachable by a plugin | Custom prediction |
| --- | --- | --- | --- |
| Claude Code | `--prompt-suggestions` emits a `prompt_suggestion` event (live) | No: Paseo's provider drops the event | `claude -p`, no tools (live) |
| Codex | `thread/sample`, experimental schema only, a second inference over the whole thread (source) | No | `codex exec --ephemeral` (live) |
| OpenCode | None found (source) | - | `opencode run`, tools denied (live) |
| Custom provider extending one of the above | As its base | No | Base CLI with its command and env (live, Claude) |
| ACP, Pi, others | None exposed to plugins | No | Helper agent, opt-in (live, Pi) |

## Questions to the user

Paseo already renders one question card for every provider: single and multiple choice, free text,
descriptions, previews, grouping, dismiss and submit. The plugins add no second UI.

| Provider | Tool | When it is available | Free text | Verified |
| --- | --- | --- | --- | --- |
| Claude Code | `AskUserQuestion` | All modes, including bypass | Yes | Live (Haiku) |
| Codex | `request_user_input` | Plan mode; other modes only with the under-development feature `default_mode_request_user_input` in `~/.codex/config.toml` | Per question | Source |
| Codex | `request_user_input_async` | Models that list it (GPT-6.2 and 6.3 families here), any mode; the agent keeps working | Yes | Live (GPT-6.2-Sol) |
| Codex, other models | None in default mode | The agent asks in text | - | Source |
| OpenCode | `question` | Default | Yes; v2 forms only for custom fields | Live (free model) |
| ACP | Form elicitation | If the agent implements it | Per form | Source |
| Pi, OMP | Ask-user extensions | If installed | Per extension | Source |

## Let the agent decide

| Request | Button |
| --- | --- |
| Question accepting written answers | Shown (live: Claude, OpenCode, Codex async) |
| Tool permission | Not shown (live: Claude Bash and Edit) |
| Plan approval, secret, options-only question | Not shown (unit tests) |
