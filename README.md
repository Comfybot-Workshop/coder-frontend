# coder-frontend

A frontend for Coder, the Digital Reindeer: the coding agent of
[comfy-bot](https://github.com/biggestsonicfan/comfy-bot), running on a Jetson
TX2. [Starlight](https://starlight.astro.build) (Astro), built by GitHub
Actions and published by GitHub Pages at <https://coder.robkrum.com>.

- `/` home, `/about/`, `/endpoints/`: what he is and what the agent answers.
- `/status/`: the agent's card (health, a console of checks, what he did
  lately), reading `GET /api/status` from the TX2 through the same host. It is
  for the signed-in owner: Cloudflare Access covers it, and the API.
- `/hosting/`: how one hostname reaches both GitHub Pages and the board, and
  the Cloudflare and GitHub settings that make it so.

```sh
npm ci
npm run dev                 # http://localhost:4321
npm run build               # dist/
npm run mock -- dist ok     # dist/ with a fake /api/status (ok | loading | down | 401)
```

The Christmas look (holly green, cranberry red, the candy-cane stripe, snow,
and the status page fading between red and green) is `src/styles/christmas.css`
and `src/pages/status.astro`.
