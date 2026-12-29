// Idiomas del sitio y la URL de cada página en cada uno. El español va en la
// raíz y el inglés bajo /en/. Los textos de cada vista o componente viven en su
// propio archivo; los de los proyectos, en src/data/portfolio.en.json.
export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Ruta de una misma página en cada idioma, siempre con barra final. */
export type Paths = Record<Lang, string>;

export const ROUTES = {
	home: { es: "/", en: "/en/" },
	technologies: { es: "/tecnologias/", en: "/en/technologies/" },
	contact: { es: "/contacto/", en: "/en/contact/" },
	fish: { es: "/peces/", en: "/en/fish/" },
	createFish: { es: "/crear-pez/", en: "/en/create-fish/" },
} satisfies Record<string, Paths>;

export type PageId = keyof typeof ROUTES;

export const projectPaths = (slug: string): Paths => ({
	es: `/proyectos/${slug}/`,
	en: `/en/projects/${slug}/`,
});
