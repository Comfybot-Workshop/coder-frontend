// Coder's card as his talk page uses it: a port of the agent's persona.rs
// (coder/src/persona.rs), which puts the same shape into the page the TX2
// serves at /. The card is src/data/coder.json, a copy of the agent's
// persona/coder.json (SillyTavern chara_card_v2): the system prompt is the
// card's system prompt, description, personality and scenario, then how to
// answer; the greetings open a talk; `after` is held after the talk; the lore
// entries come up when their words do.
export type Lore = { keys: string[]; always: boolean; content: string };
export type Persona = { name: string; system: string; after: string; greetings: string[]; lore: Lore[] };
type Data = Record<string, unknown>;

/** `{{user}}` in the card: whoever opened the page. */
const USER = 'the visitor';
/** What the card leaves to the page: he answers the ask. */
const WORK = "Answer the visitor's questions about code briefly and concretely, with the code or the commands they ask for. A few sentences, then the code.";

function fill(v: unknown, name: string) {
	return (typeof v === 'string' ? v : '').replaceAll('{{char}}', name).replaceAll('{{user}}', USER).trim();
}

function loreOf(data: Data, name: string): Lore[] {
	const book = data.character_book as { entries?: Data[] } | undefined;
	const out: Lore[] = [];
	for (const e of book?.entries || []) {
		if (e.enabled === false) continue;
		const content = fill(e.content, name);
		const keys = (Array.isArray(e.keys) ? e.keys : [])
			.filter((k): k is string => typeof k === 'string')
			.map((k) => k.trim().toLowerCase())
			.filter(Boolean);
		const always = e.constant === true;
		if (content && (always || keys.length)) out.push({ keys, always, content });
	}
	return out;
}

/** The card as the page uses it. A card that does not read gives a plain coder. */
export function personaOf(card: unknown): Persona {
	const root = (card && typeof card === 'object' ? card : {}) as Data;
	const data = (root.data && typeof root.data === 'object' ? root.data : root) as Data;
	const name = (typeof data.name === 'string' && data.name.trim()) || 'Coder';
	const scenario = fill(data.scenario, name);
	const system = [fill(data.system_prompt, name), fill(data.description, name), fill(data.personality, name), scenario && `Scenario: ${scenario}`, WORK]
		.filter(Boolean)
		.join('\n\n');
	const more = Array.isArray(data.alternate_greetings) ? data.alternate_greetings : [];
	const greetings = [fill(data.first_mes, name), ...more.map((g) => fill(g, name))].filter(Boolean);
	return { name, system, after: fill(data.post_history_instructions, name), greetings, lore: loreOf(data, name) };
}
