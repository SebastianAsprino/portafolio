import type { APIRoute } from "astro";
import { OPENAPI, json } from "../lib/discovery";

export const GET: APIRoute = () => json(OPENAPI);
