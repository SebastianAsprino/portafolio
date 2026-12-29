// Genera `<página>/index.md` para cada página de MARKDOWN_PAGES.
import type { APIRoute, GetStaticPaths } from "astro";
import { MARKDOWN_PAGES, markdownPath } from "../lib/markdown";

export const getStaticPaths: GetStaticPaths = () =>
	Object.entries(MARKDOWN_PAGES).map(([page, body]) => ({
		params: { page: markdownPath(page).slice(1, -".md".length) },
		props: { body },
	}));

export const GET: APIRoute = ({ props }) =>
	new Response(props.body, {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
