# coder-frontend

A frontend for Coder, the Digital Reindeer: the coding agent of
[comfy-bot](https://github.com/Comfybot-Workshop/comfy-bot), running on a Jetson
TX2. [Starlight](https://starlight.astro.build) (Astro), built by GitHub
Actions and published by GitHub Pages at <https://coder.comfybot.ai>.

- `/` home: the splash, then the talk with the TX2 Coder himself (comfy-bot
  #2467). This site is GitHub Pages only, so the page calls comfy-bot's public
  route for the board, `https://comfybot.ai/api/coder/tx2/`, from the browser;
  nobody signs in here. `PUBLIC_CODER_API` at build time names another one.
  A browser that has comfybot.ai's sign-in cookie talks to Max, the bigger
  Coder, through `https://comfybot.ai/api/coder/site/` (`PUBLIC_CODER_MAX_API`);
  the TX2 answers when Max does not. His training and status page is the
  admin's, on comfy-bot, and is not linked from here.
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
