// Versión Markdown de las páginas de contenido, para LLMs y agentes. Sale de los
// mismos datos que el HTML. La publica src/pages/[...page].md.ts como
// `<página>/index.md` y functions/_middleware.ts la sirve por `Accept`.
import portfolio from "../data/portfolio.json";
import cv from "../data/cv.json";
import { buildTechIndex } from "./stack";
import { LOCATION_LABEL, SITE } from "./seo";

const { about, contact, projects } = portfolio;
type Project = (typeof projects)[number];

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
export const projectList = bullets(
	projects.map((p) => {
		const live = p.links.live ? ` Sitio: ${p.links.live}` : "";
		return `[${p.name}](${abs(`/proyectos/${p.slug}/`)}): ${p.tagline}. ${p.type}, ${p.year}. Stack: ${p.stack.join(", ")}.${live}`;
	}),
);

function home(): string {
	return `# ${about.name}

${about.headline} en ${LOCATION_LABEL}. Actualmente: ${about.currently}.

${cv.summary.intro}

- Stack principal: ${cv.summary.stack}
- Disponible para: ${contact.available_for}

## Proyectos

${projectList}

## Contacto

${contactList}
`;
}

function contactPage(): string {
	return `# Contacto · ${about.name}

${about.bio}

Desde ${LOCATION_LABEL}. Disponible para ${contact.available_for}.

## Canales

${contactList}
`;
}

function technologies(): string {
	const { groups, techsByProject } = buildTechIndex(projects);
	const sections = groups.map((group) => {
		const techs = group.techs.map((tech) => {
			const used = projects.filter((p) => techsByProject[p.id].includes(tech.id));
			return used.length ? `${tech.label}: ${used.map((p) => p.name).join(", ")}` : tech.label;
		});
		return `## ${group.label}\n\n${bullets(techs)}`;
	});
	return `# Tecnologías · ${about.name}

Tecnologías que usa ${about.name} y los proyectos donde las aplicó.

${sections.join("\n\n")}
`;
}

function project(p: Project): string {
	const links = [
		p.links.live && `[Ver proyecto](${p.links.live})`,
		p.links.repo && `[Código fuente](${p.links.repo})`,
	].filter((link): link is string => Boolean(link));

	return [
		`# ${p.name}`,
		`> ${p.tagline}`,
		bullets([
			`Página: ${abs(`/proyectos/${p.slug}/`)}`,
			`Tipo: ${p.type}`,
			`Año: ${p.year}`,
			`Rol de ${about.name}: ${p.role}`,
			`Stack: ${p.stack.join(", ")}`,
		]),
		p.description,
		p.highlights.length && `## Destacados\n\n${bullets(p.highlights)}`,
		links.length && `## Enlaces\n\n${bullets(links)}`,
		`Proyecto de [${about.name}](${abs("/")}), desarrollador fullstack en ${LOCATION_LABEL}. Contacto: ${contact.email}`,
	]
		.filter(Boolean)
		.join("\n\n")
		.concat("\n");
}

/** Página (ruta con barra final) → su Markdown. */
export const MARKDOWN_PAGES: Record<string, string> = {
	"/": home(),
	"/tecnologias/": technologies(),
	"/contacto/": contactPage(),
	...Object.fromEntries(projects.map((p) => [`/proyectos/${p.slug}/`, project(p)])),
};
