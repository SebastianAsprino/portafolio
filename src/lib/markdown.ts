// Versión Markdown de las páginas de contenido, para LLMs y agentes. Sale de los
// mismos datos que el HTML. La publica src/pages/[...page].md.ts como
// `<página>/index.md` y functions/_middleware.ts la sirve por `Accept`.
import { LANGS, ROUTES, projectPaths, type Lang } from "./i18n";
import { getPortfolio, type Project } from "./portfolio";
import { buildTechIndex } from "./stack";
import { LOCATION_LABEL, SITE } from "./seo";

const { about, contact } = getPortfolio("es");

const TEXT = {
	es: {
		developer: `desarrollador fullstack en ${LOCATION_LABEL}`,
		location: `${about.headline} en ${LOCATION_LABEL}`,
		currently: "Actualmente",
		mainStack: "Stack principal",
		available: "Disponible para",
		from: "Desde",
		projects: "Proyectos",
		contact: "Contacto",
		channels: "Canales",
		technologies: "Tecnologías",
		technologiesIntro: `Tecnologías que usa ${about.name} y los proyectos donde las aplicó.`,
		site: "Sitio",
		page: "Página",
		type: "Tipo",
		year: "Año",
		role: `Rol de ${about.name}`,
		highlights: "Destacados",
		links: "Enlaces",
		live: "Ver proyecto",
		repo: "Código fuente",
		projectBy: "Proyecto de",
	},
	en: {
		developer: `fullstack developer in ${LOCATION_LABEL}`,
		location: `${about.headline} in ${LOCATION_LABEL}`,
		currently: "Currently",
		mainStack: "Main stack",
		available: "Available for",
		from: "Based in",
		projects: "Projects",
		contact: "Contact",
		channels: "Channels",
		technologies: "Technologies",
		technologiesIntro: `Technologies ${about.name} uses and the projects where they were applied.`,
		site: "Site",
		page: "Page",
		type: "Type",
		year: "Year",
		role: `${about.name}'s role`,
		highlights: "Highlights",
		links: "Links",
		live: "View project",
		repo: "Source code",
		projectBy: "Project by",
	},
} satisfies Record<Lang, Record<string, string>>;

const abs = (path: string) => new URL(path, SITE).href;

/** URL del Markdown de una página (`/contacto/` → `/contacto/index.md`). */
export const markdownPath = (page: string) => `${page}index.md`;

const bullets = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

export const contactList = bullets([
	`[Email](mailto:${contact.email}): ${contact.email}`,
	`[WhatsApp](https://wa.me/${contact.whatsapp.replace(/\D/g, "")}): ${contact.whatsapp}`,
	`[LinkedIn](${contact.linkedin})`,
	`[GitHub](${contact.github})`,
	`[X / Twitter](${contact.twitter})`,
]);

// Enlaza al HTML y no al index.md: es la URL que un agente le va a pasar a una persona.
export const projectList = (lang: Lang) =>
	bullets(
		getPortfolio(lang).projects.map((p) => {
			const live = p.links.live ? ` ${TEXT[lang].site}: ${p.links.live}` : "";
			return `[${p.name}](${abs(projectPaths(p.slug)[lang])}): ${p.tagline}. ${p.type}, ${p.year}. Stack: ${p.stack.join(", ")}.${live}`;
		}),
	);

function home(lang: Lang): string {
	const t = TEXT[lang];
	const { about, contact, summary } = getPortfolio(lang);
	return `# ${about.name}

${t.location}. ${t.currently}: ${about.currently}.

${summary.intro}

- ${t.mainStack}: ${summary.stack}
- ${t.available}: ${contact.available_for}

## ${t.projects}

${projectList(lang)}

## ${t.contact}

${contactList}
`;
}

function contactPage(lang: Lang): string {
	const t = TEXT[lang];
	const { about, contact } = getPortfolio(lang);
	return `# ${t.contact} · ${about.name}

${about.bio}

${t.from} ${LOCATION_LABEL}. ${t.available} ${contact.available_for}.

## ${t.channels}

${contactList}
`;
}

function technologies(lang: Lang): string {
	const t = TEXT[lang];
	const { projects } = getPortfolio(lang);
	const { groups, techsByProject } = buildTechIndex(projects, lang);
	const sections = groups.map((group) => {
		const techs = group.techs.map((tech) => {
			const used = projects.filter((p) => techsByProject[p.id].includes(tech.id));
			return used.length ? `${tech.label}: ${used.map((p) => p.name).join(", ")}` : tech.label;
		});
		return `## ${group.label}\n\n${bullets(techs)}`;
	});
	return `# ${t.technologies} · ${about.name}

${t.technologiesIntro}

${sections.join("\n\n")}
`;
}

function project(p: Project, lang: Lang): string {
	const t = TEXT[lang];
	const links = [
		p.links.live && `[${t.live}](${p.links.live})`,
		p.links.repo && `[${t.repo}](${p.links.repo})`,
	].filter((link): link is string => Boolean(link));

	return [
		`# ${p.name}`,
		`> ${p.tagline}`,
		bullets([
			`${t.page}: ${abs(projectPaths(p.slug)[lang])}`,
			`${t.type}: ${p.type}`,
			`${t.year}: ${p.year}`,
			`${t.role}: ${p.role}`,
			`Stack: ${p.stack.join(", ")}`,
		]),
		p.description,
		p.highlights.length && `## ${t.highlights}\n\n${bullets(p.highlights)}`,
		links.length && `## ${t.links}\n\n${bullets(links)}`,
		`${t.projectBy} [${about.name}](${abs(ROUTES.home[lang])}), ${t.developer}. ${t.contact}: ${contact.email}`,
	]
		.filter(Boolean)
		.join("\n\n")
		.concat("\n");
}

/** Página (ruta con barra final) → su Markdown. */
export const MARKDOWN_PAGES: Record<string, string> = Object.fromEntries(
	LANGS.flatMap((lang) => [
		[ROUTES.home[lang], home(lang)],
		[ROUTES.technologies[lang], technologies(lang)],
		[ROUTES.contact[lang], contactPage(lang)],
		...getPortfolio(lang).projects.map((p) => [projectPaths(p.slug)[lang], project(p, lang)]),
	]),
);
