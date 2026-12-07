// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// The site is served by GitHub Pages at the custom domain, so `site` is the
// domain and there is no `base` (docs/hosting.md says how the domain reaches it).
export default defineConfig({
	site: 'https://coder.comfybot.ai',
	integrations: [
		starlight({
			title: 'Coder',
			description: 'Coder, the Digital Reindeer: the coding agent of comfy-bot, answering from a Jetson TX2.',
			favicon: '/favicon.svg',
			customCss: ['./src/styles/christmas.css', './src/styles/coder.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Comfybot-Workshop/coder-frontend' },
			],
			sidebar: [
				{ label: 'Status', link: '/status/', badge: { text: 'signed in', variant: 'caution' } },
				{ label: 'Talk to Coder', link: '/status/talk/', badge: { text: 'signed in', variant: 'caution' } },
				{ label: 'About Coder', slug: 'about' },
				{ label: 'The API', slug: 'endpoints' },
				{ label: 'How this site is served', slug: 'hosting' },
			],
			lastUpdated: false,
			credits: false,
		}),
	],
});
