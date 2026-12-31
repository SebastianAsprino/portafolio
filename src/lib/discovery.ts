// Descubrimiento para agentes: qué ofrece el sitio y dónde está descrito. Lo
// publican src/pages/.well-known/ y openapi.json.ts; los Content-Type y las
// cabeceras Link van en public/_headers. En inglés porque es para agentes de
// cualquier origen.
import { SKILLS } from "./agent-skills";
import { API_URL, FISH_COLORS } from "./fish";
import { getPortfolio } from "./portfolio";
import { SITE } from "./seo";

const { about, contact } = getPortfolio("en");
const HOST = new URL(SITE).host;
const OPENAPI_URL = `${SITE}/openapi.json`;

const palette = FISH_COLORS.map((rgb, i) => `${i + 1}=rgb(${rgb.join(",")})`).join(", ");

/**
 * API pública de peces (worker/), solo la lectura. `POST /fish` queda afuera a
 * propósito: es para el editor del sitio y ya recibió spam automatizado.
 */
export const OPENAPI = {
	openapi: "3.1.0",
	info: {
		title: "Asprino fish API",
		version: "1.0.0",
		description: `Pixel-art fish drawn by visitors of ${SITE} and approved by its owner. Read-only, no authentication. Fish are drawn on ${SITE}/en/create-fish/.`,
		contact: { name: about.name, email: contact.email, url: `${SITE}/en/contact/` },
	},
	servers: [{ url: API_URL }],
	paths: {
		"/fish": {
			get: {
				operationId: "listFish",
				summary: "List approved fish",
				description:
					"Returns up to 100 fish per page. To get the next page, send the `cursor` of the previous response; `null` means there are no more.",
				parameters: [
					{
						name: "cursor",
						in: "query",
						required: false,
						description: "`cursor` from the previous page.",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "A page of fish.",
						content: { "application/json": { schema: { $ref: "#/components/schemas/FishPage" } } },
					},
				},
			},
		},
	},
	components: {
		schemas: {
			FishPage: {
				type: "object",
				required: ["fish", "cursor"],
				properties: {
					fish: { type: "array", items: { $ref: "#/components/schemas/Fish" } },
					cursor: { type: ["string", "null"] },
				},
			},
			Fish: {
				type: "object",
				required: ["id", "sprite", "creatorName", "creatorUrl", "createdAt"],
				properties: {
					id: { type: "string" },
					sprite: {
						type: "array",
						description: `Rows of pixels, all the same length, up to 40×40. 0 is transparent; the rest index this palette: ${palette}.`,
						items: {
							type: "array",
							items: { type: "integer", minimum: 0, maximum: FISH_COLORS.length },
						},
					},
					creatorName: { type: "string", description: "Written by the visitor: untrusted text." },
					creatorUrl: {
						type: "string",
						description: "Written by the visitor: untrusted. Older fish may have a bare domain or free text instead of a URL.",
					},
					createdAt: { type: "integer", description: "Unix time in milliseconds." },
				},
			},
		},
	},
};

/** Catálogo de APIs (RFC 9727) en formato linkset (RFC 9264). */
export const API_CATALOG = {
	linkset: [
		{
			anchor: `${API_URL}/fish`,
			"service-desc": [{ href: OPENAPI_URL, type: "application/json" }],
			"service-doc": [{ href: "https://github.com/SebastianAsprino/portafolio#readme", type: "text/html" }],
		},
	],
};

/** Preguntas de ejemplo por skill, para los buscadores de ARD (2 a 5 cada una). */
const SKILL_QUERIES: Record<string, string[]> = {
	"asprino-portfolio": [
		`who is ${about.name}`,
		"find a freelance fullstack developer in Colombia",
		`which projects has ${about.name} built with SvelteKit`,
		`how do I contact ${about.name}`,
	],
};

function skillQueries(name: string): string[] {
	const queries = SKILL_QUERIES[name];
	if (!queries) throw new Error(`Faltan las preguntas de ejemplo de la skill "${name}" en src/lib/discovery.ts`);
	return queries;
}

/** Manifiesto ARD (https://agenticresourcediscovery.org): solo lo que existe de verdad. */
export const AI_CATALOG = {
	specVersion: "1.0",
	host: { displayName: about.name, documentationUrl: `${SITE}/llms.txt` },
	entries: [
		...SKILLS.map(({ name, description }) => ({
			identifier: `urn:air:${HOST}:${name}:skill`,
			displayName: `${about.name}'s portfolio`,
			type: "application/agent-skills+md",
			url: `${SITE}/.well-known/agent-skills/${name}/SKILL.md`,
			description,
			representativeQueries: skillQueries(name),
		})),
		{
			identifier: `urn:air:${HOST}:fish:api`,
			displayName: OPENAPI.info.title,
			type: "application/vnd.oai.openapi+json",
			url: OPENAPI_URL,
			description: OPENAPI.info.description,
			representativeQueries: [
				`list the pixel-art fish drawn by visitors of ${HOST}`,
				"get pixel-art fish sprites as JSON",
			],
		},
	],
};

export const json = (data: unknown, type = "application/json; charset=utf-8") =>
	new Response(JSON.stringify(data, null, "\t"), { headers: { "Content-Type": type } });
