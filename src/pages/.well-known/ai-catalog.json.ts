import type { APIRoute } from "astro";
import { AI_CATALOG, json } from "../../lib/discovery";

export const GET: APIRoute = () => json(AI_CATALOG, "application/ai-catalog+json");
