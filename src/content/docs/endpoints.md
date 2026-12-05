---
title: The API
description: What the agent on the TX2 answers, and what a caller needs.
---

The agent on the board answers five routes. Through `coder.comfybot.ai`
three of them come through the Cloudflare Tunnel (see
[How this site is served](/hosting/)); the rest of this host is this site.

| route | what |
|---|---|
| `GET /health` | `{"ok":true}`: the callers' check |
| `POST /v1/step` | one model step: `model`, `messages`, `tools`, `num_ctx`, `think`, `last`; answers `text`, `calls`, `ran`. The [talk page](/status/talk/) sends these with `X-Coder-From: page` |
| `GET /api/status` | what the [status page](/status/) reads (below) |
| `GET /` and `GET /status` on the board itself | the agent's own talk and status pages; here they are this site's |

## Behind Cloudflare Access

Coder has no login of his own: whoever reaches `POST /v1/step` runs the
board's CPU. So the three routes sit behind Cloudflare Access. A program
sends a service token's two halves as headers with every request; a browser
signs in once and carries the Access cookie.

```sh
curl -s https://coder.comfybot.ai/health \
    -H "CF-Access-Client-Id: $CODER_ACCESS_ID" -H "CF-Access-Client-Secret: $CODER_ACCESS_SECRET"
```

Without them Access answers 401 or 403; nothing reaches the board.

**Cloudflare cuts a response off at 100 s** (error 524). A warm step fits;
the first after a restart, with the prompt not cached, does not. A caller
should fall back when it can.

## `GET /api/status`

```json
{
  "name": "coder", "version": "0.1.0",
  "ok": true, "phase": "ready", "health": "ok", "ms": 12, "error": null,
  "endpoint": "http://coder-llm:8080/v1", "model": "qwen2.5-coder-1.5b-instruct-q4_0",
  "uptime": 5412, "steps": 7, "failed": 1, "time": 1796400000,
  "recent": [
    { "time": 1796399900, "from": "page", "ask": "How do I undo my last commit?", "ms": 10400,
      "reply": "git reset --soft HEAD~1 ...", "calls": [] }
  ]
}
```

- `ok`, `phase` (`ready`, `loading`, `down`), `health`, `ms` and `error`
  are the model server's health as the agent last saw it.
- `endpoint` and `model` are the pinned model server and the model it
  reports.
- `uptime`, `steps` and `failed` count from the agent's start.
- `recent` is the last 20 steps kept in memory, newest last: who sent each
  (`page` for a browser, `api` for comfy-bot's host), the ask, how long it
  took, the reply or the error, and the tool calls he would make. A
  restart empties it.
