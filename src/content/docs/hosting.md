---
title: How this site is served
description: GitHub Pages at coder.comfybot.ai; the agent on the TX2 has a name of its own, reached through comfy-bot.
---

This site is the [coder-frontend](https://github.com/Comfybot-Workshop/coder-frontend)
repository, built by its GitHub Actions workflow and published by GitHub
Pages at the custom domain `coder.comfybot.ai`. That name is this site and
nothing else (comfy-bot #2464): the agent on the TX2 is not on it.

- **People** talk to him on this site's [home page](/#talk) (comfy-bot #2467):
  the page calls comfy-bot's public route for the board,
  `https://comfybot.ai/api/coder/tx2/`, from the browser, and comfy-bot's host
  lets this origin in (CORS) and passes the ask on. His status, and Max, the
  bigger Coder on comfy-bot's server, are in comfy-bot:
  [comfybot.ai/coder](https://comfybot.ai/coder), for someone signed in there.
  This site's `/status/` and `/status/talk/` send old links there.
- **comfy-bot's host** calls the board at `tx2.comfybot.ai` (its
  `CODER_TX2_URL`), the TX2's Cloudflare Tunnel, behind Cloudflare Access with
  a service token.

## On GitHub, once

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.** The
   workflow is `.github/workflows/deploy.yml` (`withastro/action`, then
   `actions/deploy-pages`); it runs on every push to `main`.
2. **Custom domain**: `coder.comfybot.ai`. Its DNS record points at GitHub,
   so the DNS check passes and GitHub makes the certificate; then turn
   **Enforce HTTPS** on.
3. `public/CNAME` holds the same domain, so a deploy never drops it.

## On Cloudflare, once

1. **DNS** of `comfybot.ai`: a CNAME `coder` → `comfybot-workshop.github.io`
   (the repository is the Comfybot-Workshop organisation's now),
   **DNS only** (grey cloud), so GitHub sees its own record and serves its own
   certificate. A named record wins over comfy-bot's `*.comfybot.ai`.
2. **Zero Trust → Networks → Connectors → coder-tx2 → Published application
   routes**: `tx2.comfybot.ai`, no path, service **HTTP** `coder:8091`. Drop
   the old `coder.*` routes on this tunnel. Nothing changes for `coder-llm`:
   the model server is still published nowhere.
3. **Access controls → Applications → the `coder` application**: its public
   hostname is `tx2.comfybot.ai` (no paths), and keep the **Service Auth**
   policy with the `coder-client` token: comfy-bot's host and `tx2/step.sh`
   use it.

## Checking

```sh
# the site
curl -sI https://coder.comfybot.ai/ | head -1
# the board, with the token
curl -s https://tx2.comfybot.ai/health \
    -H "CF-Access-Client-Id: $CODER_ACCESS_ID" -H "CF-Access-Client-Secret: $CODER_ACCESS_SECRET"
```

## Running it here

```sh
npm ci
npm run dev                 # http://localhost:4321
npm run build               # dist/
```
