import type { APIRoute, GetStaticPaths } from "astro";
import { SKILLS } from "../../../../lib/agent-skills";

export const getStaticPaths: GetStaticPaths = () =>
	SKILLS.map(({ name, content }) => ({ params: { name }, props: { content } }));

export const GET: APIRoute = ({ props }) =>
	new Response(props.content, {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
