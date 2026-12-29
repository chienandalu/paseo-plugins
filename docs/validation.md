# Validation

## Live (isolated daemon, web app in Chromium)

| Case | Result |
| --- | --- |
| Claude Haiku suggestion | 1.5-1.8 s, ~1,100 input / 10-14 output tokens |
| Codex GPT-6-Luna suggestion | 3.4 s, ~4,100 / 11 |
| OpenCode free models | LFM 14 s, router 10 s; Nemotron timed out at 25 s |
| Custom provider extending Claude | 1.6 s |
| Pi, helper agents off / on | Refused with a message / 6.6 s, no recursion |
| Desktop: placeholder, Tab, removal on clear, `/suggest` | Passed |
| Phone-sized web: suggestion card | Passed |
| Settings screen: provider and model selection | Passed |
| Questions and delegation: Claude, OpenCode, Codex async | Passed |
| Question still pending after a new client connects | Passed |
| Several agents waiting, one delegated | Only that one answered |
| Permission prompt | No delegate button |

## Simulated (unit tests only)

Cancellation when the next turn starts, simultaneous sessions, concurrency and hourly limits,
subagents, excluded providers and directories, cross-provider restriction, missing or disabled
providers, CLI errors and quota failures, secret masking, plan and secret questions.

## Pending

- iOS and Android native apps.
- A local model (none installed on the test host).
- Codex `request_user_input` in Plan mode, ACP, Pi and OMP questions.
- Electron desktop app (the web build of the same app was used).
