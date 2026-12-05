---
title: How this site is served
description: GitHub Pages behind the TX2's Cloudflare Tunnel, with the status page and the API behind Cloudflare Access.
---

This site is the [coder-frontend](https://github.com/biggestsonicfan/coder-frontend)
repository, built by its GitHub Actions workflow and published by GitHub
Pages at the custom domain `coder.robkrum.com`. The agent on the TX2 keeps
answering `/api/status`, `/v1/step` and `/health` on the same host. One
hostname, two origins: the TX2's Cloudflare Tunnel does the split, and
Cloudflare Access keeps the status page and the API to the owner.

## Why the tunnel does the split

`coder.robkrum.com`'s DNS record is the tunnel's (`<uuid>.cfargotunnel.com`).
A CNAME to GitHub instead would take the API off the host, and Cloudflare's
other way to send one path elsewhere, an Origin Rule with a DNS record
override, is an Enterprise feature. So `cloudflared` on the board gets two
published routes for the hostname: the API paths to the agent, everything
else to GitHub Pages. GitHub serves a custom domain by the `Host` header the
request carries, which stays `coder.robkrum.com`; TLS to GitHub is made with
the server name `biggestsonicfan.github.io`, which its certificate covers.

## On GitHub, once

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.** The
   workflow is `.github/workflows/deploy.yml` (`withastro/action`, then
   `actions/deploy-pages`); it runs on every push to `main`.
2. **Custom domain**: `coder.robkrum.com`. GitHub's DNS check will say the
   record does not point at GitHub (it points at the tunnel); that is
   expected, and the site is still served for that `Host`. Leave
   **Enforce HTTPS** off: Cloudflare terminates TLS, and GitHub cannot get a
   certificate for a name whose DNS is not its own.
3. `public/CNAME` holds the same domain, so a deploy never drops it.

## On Cloudflare, once

In Zero Trust, **Networks → Tunnels → coder-tx2 → Published application
routes** (the dashboard's name for the public hostnames). Order matters:
the first route whose hostname and path match wins.

1. `coder.robkrum.com`, path `^/(api/.*|v1/.*|health)$`, service **HTTP**
   `coder:8091`. Keep **Protect with Access** on under its origin settings.
2. `coder.robkrum.com`, no path, service **HTTPS** `biggestsonicfan.github.io`.
   Under its additional settings: **TLS → Origin Server Name**
   `biggestsonicfan.github.io`, and **HTTP Settings → HTTP Host Header**
   `coder.robkrum.com`. Protect with Access off.

Route 1 is the existing route with a path added and `/status` left out of
it, so the status page is this site's. Route 2 is new. Nothing changes for
`coder-llm`: the model server is still published nowhere.

Then **Access controls → Applications → the `coder` application**:

1. Under its public hostnames, replace the bare `coder.robkrum.com` with
   four entries, each `coder.robkrum.com` with a path: `status`, `api`,
   `v1`, `health`. Access protects a path and what is under it, so
   `/status/` and `/api/status` are both covered, and the rest of the site
   (`/`, `/about/`, this page) is public.
2. Keep the **Service Auth** policy with the `coder-client` token: comfy-bot's
   host and `tx2/step.sh` use it.
3. Add an **Allow** policy, "owner", with an Include rule **Emails** and the
   owner's address, and the login method the account has (one-time PIN or
   Google). This is what "signed in" means on the status page.
4. If a browser gets a bare 401 instead of Cloudflare's login page, turn
   **401 Response for Service Auth policies** off under Additional settings:
   it is for applications that only have Service Auth.

What a visitor sees at `/status/` (and at `/status/talk/`, which sits under
it for this reason) after this: the owner, after signing in
once, the page; a program with the service token, the page's HTML and the
JSON behind it; anyone else, Cloudflare's login, and after a login with any
other identity Access's own refusal (its 403). Access cannot answer a plain
403 to a browser without first offering the login; that is as close as the
service gets to "403 everyone else".

## What else moved

- The agent's own talk page lived at `/` on this host. Through
  `coder.robkrum.com` that is now this site's home, with the talk under its splash
  (and on its own at [`/status/talk/`](/status/talk/)); the home page is public, the
  `/v1/step` it sends is not, so a visitor signs in first; the agent still serves its own at
  `/` on the board and through comfy-bot's `/api/coder/site/`, which fetches
  it with the service token.
- comfy-bot's `CODER_URL` stays `https://coder.robkrum.com`: `/v1/step` and
  `/health` route to the board as before.

## Checking

```sh
# the site, no sign-in needed
curl -sI https://coder.robkrum.com/ | head -1
# the API with the token
curl -s https://coder.robkrum.com/health \
    -H "CF-Access-Client-Id: $CODER_ACCESS_ID" -H "CF-Access-Client-Secret: $CODER_ACCESS_SECRET"
# GitHub serving the custom domain by Host header, the way cloudflared asks
curl -sI https://biggestsonicfan.github.io/ -H "Host: coder.robkrum.com" | head -1
```

## Running it here

```sh
npm ci
npm run dev                 # http://localhost:4321
npm run build               # dist/
npm run mock -- dist ok     # dist/ plus a fake /api/status and /v1/step (ok | loading | down | 401)
```
