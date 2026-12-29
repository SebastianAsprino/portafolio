// Índice de skills (Agent Skills Discovery RFC v0.2.0).
import { createHash } from "node:crypto";
import type { APIRoute } from "astro";
import { SKILLS } from "../../../lib/agent-skills";

export const GET: APIRoute = ({ site }) => {
	const index = {
		$schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
		skills: SKILLS.map(({ name, description, content }) => ({
			name,
			type: "skill-md",
			description,
			url: new URL(`/.well-known/agent-skills/${name}/SKILL.md`, site).href,
			digest: `sha256:${createHash("sha256").update(content).digest("hex")}`,
		})),
	};
	return new Response(JSON.stringify(index, null, "\t"), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
