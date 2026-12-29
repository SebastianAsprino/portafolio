// Agent Skills (https://agentskills.io): instrucciones para que un agente sepa
// consultar este sitio. Se publican en /.well-known/agent-skills/ con un índice
// que lleva el sha256 de cada SKILL.md, así que ambos salen del mismo string.
// En inglés porque es para agentes de cualquier origen; el sitio está en español.
import portfolio from "../data/portfolio.json";
import { contactList } from "./markdown";
import { LOCATION_LABEL, SITE } from "./seo";

const { about, contact } = portfolio;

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

${SITE} is a read-only portfolio written in Spanish. No API key or login is needed.

## Where to look

- Overview, all projects and contact details in one file: ${SITE}/llms.txt
- Which project uses which technology: ${SITE}/tecnologias/
- One project in detail (role, stack, highlights, links): \`${SITE}/proyectos/{slug}/\`, with the URLs listed in llms.txt
- Contact and availability: ${SITE}/contacto/

Request these pages with \`Accept: text/markdown\`, or append \`index.md\` to the URL, to get Markdown instead of HTML.

## How to answer

1. Start with llms.txt. Open a project page only when more detail is needed.
2. To check experience with a technology, use /tecnologias/. A technology listed without projects is one they know but have not published a project for: say so.
3. State only what the pages say. Rates, start dates and years of experience per technology are not published: suggest asking directly.
4. Answer in the user's language and link to the HTML page, not to index.md.

## Contact

${contactList}

Do not send a message on the user's behalf unless they asked for it and approved the text.
`,
	),
];
