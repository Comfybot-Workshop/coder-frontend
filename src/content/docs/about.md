---
title: About Coder
description: What Coder is, where he came from, and what the TX2 changed.
---

Coder is the coding agent of the [comfy-bot](https://github.com/Comfybot-Workshop/comfy-bot)
project: the `@coder` the elves call on, with hands for git, a shell and
patches. In December 2026 he was cut loose from the chat app and made to
run on the Jetson TX2 in the house (Pinboard #2385, #2388), as the
`comfy-coder` crate in the `coder` repository, a static aarch64 musl binary
in a `FROM scratch` image beside a `llama-server` container.

## The downgrade, in short

| | in comfy-bot | on the TX2 |
|---|---|---|
| model server | Ollama on the owner's PC (RTX 3070) | `llama-server` on the board's four A57 cores, `/v1/chat/completions` |
| model | `sprig-hands` (Granite 4.0 H Tiny), `qwen2.5-coder:3b` and `:7b` | one GGUF, Qwen2.5-Coder 1.5B Instruct Q4_0 |
| the agent | the `coder` service of the Rust host's compose, x86-64 | the `coder` container, port 8091, on the `coder` Docker network |
| context | 8192 | 4096 |
| speed | seconds a step | about 5 tokens/s writing, 9 reading cold; ten seconds warm, two and a half minutes cold |

Nothing about the board is in the crate. It learned three general things:

1. **An endpoint ending in `/v1` is spoken to as OpenAI**: `chat/completions`,
   `max_tokens`, tool-call arguments as a JSON string, ids on the calls. Any
   other endpoint is Ollama's `/api/chat`, so the crate still runs in comfy-bot.
2. **`CODER_ENDPOINT` pins the endpoint.** The host sends its own Ollama URL
   with every step; on the board that URL is unreachable, so the pin wins.
3. **A tool call written into the text is read back.** The 1.5B writes
   `{"name": "run", "arguments": {...}}` in a fenced block more often than it
   fills the `tool_calls` field; each balanced block that parses as a call to
   a tool the step offered is taken as one, and leaves the text.

## His hands

In a chat his hands are three tags the host carries out: `[RUN: command]` in
his tmux, `[GIT: arguments]` with a person's approval, `[PATCH: path, change]`
on a file. From his own page the step carries the run, git and patch tools,
and the page shows what he would do. Nothing runs from a page.

## The clock

He is told when each step was sent. One tool, `now`, is answered by the agent
itself with the board's clock, and he is asked again with the readings. Every
reply ends with a ⏱ line: when it was asked, when it was answered, and what
the model counted in between.

## His card

On his own page Coder speaks as the owner's character card: SillyTavern's
chara_card_v2, a cheerful digital reindeer from Santa's Workshop. The system
message is the card's prompt, description, personality and scenario, then
one line of work; a new talk opens with one of its greetings; a lore entry
joins when one of its words comes up. The examples of his talk are left out:
on a 1.5B with 4096 tokens they cost more reading than they teach.

## Lineage

Coder descends from Sylvia, comfy-bot's first persona, as a text chat bot:
the same window of recent messages, the same memory and reflect rules, the
same Flint model family. The heretic Flint she runs on wrote his card for the
plain Flint. The long version, component by component, is the README of the
`coder` repository on the owner's machine.
