// llms.txt (https://llmstxt.org): resumen en Markdown para LLMs y agentes.
// Se genera desde portfolio.json para que no quede desactualizado.
import type { APIRoute } from "astro";
import portfolio from "../data/portfolio.json";
import cv from "../data/cv.json";
import { contactList, projectList } from "../lib/markdown";

const { about, contact } = portfolio;
const { city, region, country } = about.location;

export const GET: APIRoute = ({ site }) => {
	const abs = (path: string) => new URL(path, site).href;

	const body = `# ${about.name}

> ${about.name} es desarrollador fullstack (${about.headline}) en ${city}, ${country}. Construye software de principio a fin: APIs, bases de datos, interfaces y despliegue. Disponible para ${contact.available_for}.

${about.name} is a fullstack software engineer based in ${city}, ${country}, available for freelance, contract and remote work.

- Ubicación: ${city}, ${region}, ${country}.
- Actualmente: ${about.currently}.
- Stack principal: ${cv.summary.stack}.
- Experiencia: ${cv.summary.intro}

## Contacto

${contactList}

## Proyectos

${projectList("es")}

## Páginas

Estas páginas y las de proyectos tienen versión Markdown: con \`Accept: text/markdown\` o agregando \`index.md\` a la URL.

- [Inicio](${abs("/")}): resumen profesional y proyectos destacados.
- [Tecnologías](${abs("/tecnologias/")}): tecnologías usadas y en qué proyectos.
- [Contacto](${abs("/contacto/")}): canales de contacto y disponibilidad.

## English version

The whole site is also available in English, with the same Markdown support:

- [Home](${abs("/en/")}): professional summary and all projects, each linking to its English page.
- [Technologies](${abs("/en/technologies/")}): technologies and the projects that use them.
- [Contact](${abs("/en/contact/")}): contact channels and availability.

## Optional

- [Peces](${abs("/peces/")}): galería de peces pixel-art creados por visitantes del portafolio.
`;

	return new Response(body, {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
};
