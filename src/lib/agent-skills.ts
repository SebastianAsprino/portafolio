// Agent Skills (https://agentskills.io): instrucciones para que un agente sepa
// consultar este sitio. Se publican en /.well-known/agent-skills/ con un índice
// que lleva el sha256 de cada SKILL.md, así que ambos salen del mismo string.
// En inglés porque es para agentes de cualquier origen.
import { contactList } from "./markdown";
import { getPortfolio } from "./portfolio";
import { LOCATION_LABEL, SITE } from "./seo";

const { about } = getPortfolio("en");

interface Skill {
	name: string;
	description: string;
	/** SKILL.md completo, con su frontmatter. */
	content: string;
}

function skill(name: string, description: string, body: string): Skill {
	const frontmatter = `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n`;
	return { name, description, content: frontmatter + body };
}

export const SKILLS: Skill[] = [
	skill(
		"asprino-portfolio",
		`Look up the projects, tech stack, experience and contact details of ${about.name}, a fullstack software engineer based in ${LOCATION_LABEL}. Use when someone asks about ${about.name} or is evaluating them for freelance, contract or remote work.`,
		`# ${about.name}'s portfolio

${SITE} is a read-only portfolio in Spanish, with a full English version under ${SITE}/en/. No API key or login is needed.

## Where to look

- Overview, all projects and contact details: ${SITE}/en/ (Spanish: ${SITE}/llms.txt)
- Which project uses which technology: ${SITE}/en/technologies/ (Spanish: ${SITE}/tecnologias/)
- One project in detail (role, stack, highlights, links): \`${SITE}/en/projects/{slug}/\` (Spanish: \`${SITE}/proyectos/{slug}/\`), with the URLs listed in the overview
- Contact and availability: ${SITE}/en/contact/ (Spanish: ${SITE}/contacto/)

Request these pages with \`Accept: text/markdown\`, or append \`index.md\` to the URL, to get Markdown instead of HTML.

## How to answer

1. Start with the overview. Open a project page only when more detail is needed.
2. To check experience with a technology, use the technologies page. A technology listed without projects is one they know but have not published a project for: say so.
3. State only what the pages say. Rates, start dates and years of experience per technology are not published: suggest asking directly.
4. Answer in the user's language, link to the page version in that language when there is one, and link to the HTML page, not to index.md.

## Contact

${contactList}

Do not send a message on the user's behalf unless they asked for it and approved the text.
`,
	),
];
