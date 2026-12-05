# coder-frontend

A frontend for Coder, the Digital Reindeer: the coding agent of
[comfy-bot](https://github.com/biggestsonicfan/comfy-bot), running on a Jetson
TX2. [Starlight](https://starlight.astro.build) (Astro), built by GitHub
Actions and published by GitHub Pages at <https://coder.comfybot.ai>.

- `/` home: the splash, then a pointer to his talk, which lives in comfy-bot at
  <https://comfybot.ai/coder> (#2464): this site is GitHub Pages only.
- `/about/`, `/endpoints/`: what he is and what the agent answers.
- `/status/`, `/status/talk/`: old links, sent on to <https://comfybot.ai/coder>.
- `/hosting/`: the GitHub and Cloudflare settings (the board's own name is
  `tx2.comfybot.ai`, for comfy-bot's host).

```sh
npm ci
npm run dev                 # http://localhost:4321
npm run build               # dist/
```

The Christmas look (holly green, cranberry red, the candy-cane stripe, snow,
and the talk card) is
`src/styles/christmas.css` and `src/styles/coder.css`.
