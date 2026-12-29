// Sitemap con las URLs canónicas (con barra final, igual que los canonical) y,
// en cada una, sus versiones por idioma (hreflang).
// Sin <lastmod>: Google lo ignora si no refleja cambios reales del contenido.
import type { APIRoute } from "astro";
import portfolio from "../data/portfolio.json";
import { LANGS, ROUTES, projectPaths, type Paths } from "../lib/i18n";

const PAGES: Paths[] = [
	ROUTES.home,
	ROUTES.technologies,
	ROUTES.contact,
	...portfolio.projects.map((p) => projectPaths(p.slug)),
	ROUTES.fish,
	ROUTES.createFish,
];

export const GET: APIRoute = ({ site }) => {
	const abs = (path: string) => new URL(path, site).href;
	const alternate = (hreflang: string, path: string) =>
		`<xhtml:link rel="alternate" hreflang="${hreflang}" href="${abs(path)}"/>`;

	const urls = LANGS.flatMap((lang) =>
		PAGES.map((paths) => {
			const alternates = [
				...LANGS.map((l) => alternate(l, paths[l])),
				alternate("x-default", paths.es),
			].join("");
			return `\t<url><loc>${abs(paths[lang])}</loc>${alternates}</url>`;
		}),
	).join("\n");

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

	return new Response(xml, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
