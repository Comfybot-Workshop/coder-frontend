// Serves a built site (dist/) with a fake GET /api/status and POST /v1/step, to look
// at the status and talk pages without the TX2: `node scripts/mock-status.mjs dist ok|loading|down|401 [port]`.
// Prints the URL. Nothing is written anywhere.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const [root = 'dist', mode = 'ok', wanted = '0'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const now = Math.floor(Date.now() / 1000);
const recent = [
	{ time: now - 3400, from: 'api', ask: 'Rename the test helper and keep the old name as an alias', ms: 48200, reply: 'I would add `alias old = new` at the bottom of helpers.py... ⏱ asked 14:02:10, answered 14:02:58', calls: [{ function: { name: 'patch', arguments: { path: 'tests/helpers.py', change: 'alias' } } }] },
	{ time: now - 900, from: 'page', ask: 'How do I undo my last commit but keep the changes?', ms: 10400, reply: 'git reset --soft HEAD~1 moves the branch back one commit and leaves the changes staged. ⏱ asked 14:44:01, answered 14:44:11, counted 10 s', calls: [] },
	{ time: now - 120, from: 'api', ask: 'What is in the current directory?', ms: 99000, error: 'no reply within 100 s' },
];
const STATUS = {
	ok: { name: 'coder', version: '0.1.0', ok: true, phase: 'ready', health: 'ok', ms: 12, error: null, endpoint: 'http://coder-llm:8080/v1', model: 'qwen2.5-coder-1.5b-instruct-q4_0', uptime: 5412, steps: 7, failed: 1, recent, time: now },
	loading: { name: 'coder', version: '0.1.0', ok: false, phase: 'loading', health: 'loading', ms: 0, error: 'the model is loading', endpoint: 'http://coder-llm:8080/v1', model: null, uptime: 40, steps: 0, failed: 0, recent: [], time: now },
	down: { name: 'coder', version: '0.1.0', ok: false, phase: 'down', health: 'no answer', ms: 0, error: 'connect: connection refused', endpoint: 'http://coder-llm:8080/v1', model: null, uptime: 90000, steps: 3, failed: 3, recent: recent.slice(0, 1), time: now },
};

async function file(path) {
	let full = normalize(join(root, path));
	if (!full.startsWith(normalize(root))) return null;
	try {
		if ((await stat(full)).isDirectory()) full = join(full, 'index.html');
		return { body: await readFile(full), type: TYPES[extname(full)] || 'application/octet-stream' };
	} catch {
		return null;
	}
}

/* A fake step: the ask back as a reindeer would, a clock read, a hand when the tools carry one. */
async function stepOf(req) {
	let raw = '';
	for await (const chunk of req) raw += chunk;
	const body = JSON.parse(raw || '{}');
	const ask = [...(body.messages || [])].reverse().find((m) => m.role === 'user')?.content || '';
	const hands = (body.tools || []).some((t) => t.function?.name === 'run');
	const calls = hands ? [{ function: { name: 'run', arguments: { command: 'git status --short' } } }] : [];
	return { text: `*antlers shimmer* ${ask.slice(0, 40)}… try git reset --soft HEAD~1 ⏱ asked 14:44:01, answered 14:44:11, counted 10 s`, calls, ran: [{ result: '1764900000 2026-12-04 23:30:00 UTC' }] };
}

const server = createServer(async (req, res) => {
	const url = new URL(req.url, 'http://x');
	if (url.pathname === '/v1/step' && req.method === 'POST') {
		if (mode === '401') { res.writeHead(401, { 'Content-Type': 'text/plain' }); return res.end('Access denied'); }
		if (mode === 'down') { res.writeHead(502, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ error: 'connect: connection refused' })); }
		res.writeHead(200, { 'Content-Type': 'application/json' });
		return res.end(JSON.stringify(await stepOf(req)));
	}
	if (url.pathname === '/api/status') {
		if (mode === '401') { res.writeHead(401, { 'Content-Type': 'text/plain' }); return res.end('Access denied'); }
		res.writeHead(200, { 'Content-Type': 'application/json' });
		return res.end(JSON.stringify(STATUS[mode] || STATUS.ok));
	}
	const got = (await file(url.pathname)) || (await file('/404.html'));
	if (!got) { res.writeHead(404); return res.end('not found'); }
	res.writeHead(200, { 'Content-Type': got.type });
	res.end(got.body);
});
server.listen(Number(wanted), '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}/status/  (${mode})`));
