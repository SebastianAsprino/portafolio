import type { APIRoute } from "astro";
import { API_CATALOG, json } from "../../lib/discovery";

export const GET: APIRoute = () => json(API_CATALOG, "application/linkset+json");
