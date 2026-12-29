// Cloudflare Pages Function: con `Accept: text/markdown` una página responde su
// versión Markdown (el index.md que genera src/pages/[...page].md.ts); para el
// resto sigue siendo HTML. public/_routes.json limita en qué rutas corre, para
// no gastar invocaciones en estáticos: si se suma una página, va también ahí.

interface Context {
	request: Request;
	next: () => Promise<Response>;
	env: { ASSETS: { fetch: (input: Request) => Promise<Response> } };
}

/** Peso `q` de un tipo exacto en Accept; 0 si no se menciona. */
function quality(accept: string, type: string): number {
	for (const entry of accept.toLowerCase().split(",")) {
		const [name, ...params] = entry.split(";").map((s) => s.trim());
		if (name !== type) continue;
		const q = params.find((p) => p.startsWith("q="));
		return q ? Number(q.slice(2)) || 0 : 1;
	}
	return 0;
}

function prefersMarkdown(accept: string): boolean {
	const markdown = quality(accept, "text/markdown");
	return markdown > 0 && markdown >= quality(accept, "text/html");
}

/** Copia la respuesta con Vary: Accept, para que las cachés separen versiones. */
function varyByAccept(response: Response): Response {
	const copy = new Response(response.body, response);
	copy.headers.append("Vary", "Accept");
	return copy;
}

export async function onRequest({ request, next, env }: Context): Promise<Response> {
	const url = new URL(request.url);
	const isPage = url.pathname.endsWith("/");
	const isRead = request.method === "GET" || request.method === "HEAD";
	if (!isPage || !isRead) return next();

	if (prefersMarkdown(request.headers.get("Accept") ?? "")) {
		url.pathname += "index.md";
		const markdown = await env.ASSETS.fetch(new Request(url, request));
		// 304 incluido: es la revalidación por ETag del propio index.md.
		if (markdown.ok || markdown.status === 304) return varyByAccept(markdown);
	}
	return varyByAccept(await next());
}
