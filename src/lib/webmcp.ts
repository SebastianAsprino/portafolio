// WebMCP (https://webmachinelearning.github.io/webmcp/): herramientas que el
// sitio le ofrece al agente del navegador. Todas leen o navegan. No hay una para
// crear peces, para no abrirle otra puerta al spam.
//
// Los datos se importan recién cuando se usa una herramienta: a quien visita el
// sitio sin agente no le suma peso.
import { navigate } from "astro:transitions/client";
import { ROUTES, projectPaths, type Lang, type PageId } from "./i18n";
import type { Project } from "./portfolio";

type Input = Record<string, unknown>;
type Schema = Record<string, unknown>;

interface Tool {
	name: string;
	title: string;
	description: string;
	inputSchema: Schema;
	outputSchema: Schema;
	/** `none`: solo lee. `modifies`: cambia algo fácil de deshacer, como la página abierta. */
	effect: "none" | "modifies";
	execute: (input: Input) => Promise<unknown>;
}

interface ToolManager {
	registerTool: (tool: object) => Promise<void>;
}

const language = {
	type: "string",
	enum: ["es", "en"],
	description: "Language of the answer. Defaults to the language of the open page.",
};
const text = { type: "string" };
const texts = { type: "array", items: text };
const link = { type: ["string", "null"] };

const projectFields = {
	slug: text,
	name: text,
	tagline: text,
	type: text,
	year: text,
	stack: texts,
	url: text,
	liveUrl: link,
	repoUrl: link,
};
const object = (properties: Schema, required = Object.keys(properties)): Schema => ({
	type: "object",
	properties,
	required,
});

const pageLang = (): Lang => (document.documentElement.lang === "en" ? "en" : "es");
const inputLang = (input: Input): Lang =>
	input.language === "es" || input.language === "en" ? input.language : pageLang();

const absolute = (path: string) => new URL(path, location.origin).href;

const summary = (p: Project, lang: Lang) => ({
	slug: p.slug,
	name: p.name,
	tagline: p.tagline,
	type: p.type,
	year: p.year,
	stack: p.stack,
	url: absolute(projectPaths(p.slug)[lang]),
	liveUrl: p.links.live,
	repoUrl: p.links.repo,
});

async function findProject(slug: unknown, lang: Lang): Promise<Project> {
	const { getPortfolio } = await import("./portfolio");
	const { projects } = getPortfolio(lang);
	const project = projects.find((p) => p.slug === slug);
	if (!project) {
		throw new Error(`Unknown project "${slug}". Use one of: ${projects.map((p) => p.slug).join(", ")}`);
	}
	return project;
}

const TOOLS: Tool[] = [
	{
		name: "list_projects",
		title: "List projects",
		description:
			"List Sebastian Asprino's projects, optionally only those that use a technology (e.g. Svelte, PostgreSQL, Docker). If the technology is not in the catalog, the list comes back empty with the known names in `technologies`.",
		inputSchema: object({ technology: text, language }, []),
		outputSchema: object({ projects: { type: "array", items: object(projectFields) }, technologies: texts }, [
			"projects",
		]),
		effect: "none",
		execute: async (input) => {
			const [{ getPortfolio }, { TECHS, resolveTech }] = await Promise.all([
				import("./portfolio"),
				import("../data/techs"),
			]);
			const lang = inputLang(input);
			const { projects } = getPortfolio(lang);
			const wanted = String(input.technology ?? "").trim().toLowerCase();
			if (!wanted) return { projects: projects.map((p) => summary(p, lang)) };

			const tech = TECHS.find((t) =>
				[t.id, t.label, ...(t.aliases ?? [])].some((name) => name.toLowerCase() === wanted),
			);
			if (!tech) return { projects: [], technologies: TECHS.map((t) => t.label) };
			return {
				projects: projects
					.filter((p) => p.stack.some((name) => resolveTech(name).id === tech.id))
					.map((p) => summary(p, lang)),
			};
		},
	},
	{
		name: "get_project",
		title: "Get project details",
		description:
			"Get one project in detail: description, role, highlights, stack and links. Take the slug from list_projects.",
		inputSchema: object({ slug: text, language }, ["slug"]),
		outputSchema: object({ ...projectFields, description: text, role: text, highlights: texts }),
		effect: "none",
		execute: async (input) => {
			const lang = inputLang(input);
			const project = await findProject(input.slug, lang);
			const { description, role, highlights } = project;
			return { ...summary(project, lang), description, role, highlights };
		},
	},
	{
		name: "get_contact",
		title: "Get contact details",
		description: "Get Sebastian Asprino's contact channels, location and what kind of work they are available for.",
		inputSchema: object({ language }, []),
		outputSchema: object({
			name: text,
			email: text,
			whatsapp: text,
			linkedin: text,
			github: text,
			location: text,
			availableFor: text,
			currently: text,
		}),
		effect: "none",
		execute: async (input) => {
			const { getPortfolio } = await import("./portfolio");
			const { about, contact } = getPortfolio(inputLang(input));
			return {
				name: about.name,
				email: contact.email,
				whatsapp: contact.whatsapp,
				linkedin: contact.linkedin,
				github: contact.github,
				location: `${about.location.city}, ${about.location.country}`,
				availableFor: contact.available_for,
				currently: about.currently,
			};
		},
	},
	{
		name: "open_page",
		title: "Open a page",
		description:
			"Open a page of this site in the current tab: a section (`page`) or the detail page of a project (`project`, its slug). Send exactly one of the two.",
		inputSchema: object({ page: { type: "string", enum: Object.keys(ROUTES) }, project: text, language }, []),
		outputSchema: object({ url: text }),
		effect: "modifies",
		execute: async (input) => {
			const lang = inputLang(input);
			if ((input.page === undefined) === (input.project === undefined)) {
				throw new Error("Send exactly one of `page` or `project`.");
			}
			let path: string;
			if (input.project !== undefined) {
				path = projectPaths((await findProject(input.project, lang)).slug)[lang];
			} else {
				if (!Object.hasOwn(ROUTES, String(input.page))) {
					throw new Error(`Unknown page. Use one of: ${Object.keys(ROUTES).join(", ")}`);
				}
				path = ROUTES[input.page as PageId][lang];
			}
			await navigate(path);
			return { url: absolute(path) };
		},
	},
];

/** Registra las herramientas si el navegador soporta WebMCP; si no, no hace nada. */
export function registerWebMcpTools(): void {
	const { toolManager } = window as { toolManager?: ToolManager };
	// Chrome todavía no trae window.toolManager: usa document.modelContext, con todo en un nivel.
	const { modelContext } = document as { modelContext?: ToolManager };

	for (const { name, title, description, inputSchema, outputSchema, effect, execute } of TOOLS) {
		const registered = toolManager
			? toolManager.registerTool({
					name,
					naturalLanguageProperties: {
						title,
						description,
						inputSchema,
						outputSchema,
						annotations: { effectHint: effect, outputTrustHint: "trusted", audienceHint: "user" },
					},
					execute,
				})
			: modelContext?.registerTool({
					name,
					title,
					description,
					inputSchema,
					annotations: { readOnlyHint: effect === "none" },
					execute,
				});
		Promise.resolve(registered).catch((e) => console.warn(`WebMCP: no se registró ${name}`, e));
	}
}
