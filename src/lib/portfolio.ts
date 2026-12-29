// Datos del portafolio por idioma. portfolio.json (español) es la fuente; el
// inglés solo pisa los textos con portfolio.en.json. Si a un proyecto le falta la
// traducción, el build falla para no publicar una página a medio traducir.
import portfolio from "../data/portfolio.json";
import english from "../data/portfolio.en.json";
import cv from "../data/cv.json";
import type { Lang } from "./i18n";

export type Project = (typeof portfolio.projects)[number];

interface Translation {
	name?: string;
	tagline: string;
	description: string;
	/** Solo si dice algo más que números ("2024–present"). */
	year?: string;
	role: string;
	type: string;
	highlights: string[];
}

const translations: Record<string, Translation> = english.projects;

function translate(project: Project): Project {
	const text = translations[project.slug];
	if (!text) {
		throw new Error(`"${project.slug}" no está traducido en src/data/portfolio.en.json`);
	}
	if (text.highlights.length !== project.highlights.length) {
		throw new Error(`"${project.slug}": highlights no coincide entre portfolio.json y portfolio.en.json`);
	}
	if (!text.year && /[a-z]/i.test(project.year)) {
		throw new Error(`"${project.slug}": falta traducir year en src/data/portfolio.en.json`);
	}
	return { ...project, ...text } as Project;
}

const spanishData = {
	about: portfolio.about,
	contact: portfolio.contact,
	projects: portfolio.projects,
	summary: cv.summary,
};

const DATA: Record<Lang, typeof spanishData> = {
	es: spanishData,
	en: {
		about: { ...portfolio.about, ...english.about },
		contact: { ...portfolio.contact, ...english.contact },
		projects: portfolio.projects.map(translate),
		summary: { ...cv.summary, ...english.summary },
	},
};

export const getPortfolio = (lang: Lang) => DATA[lang];
