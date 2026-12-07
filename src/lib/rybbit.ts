// Estadísticas de Rybbit para los proyectos con `rybbitWidget` en portfolio.json.
//
// - Card grande (detalle, pantallas anchas): el widget oficial
//   (https://rybbit.com/docs/embeds/widget). Es un iframe autocontenido: no se le
//   puede meter CSS, solo se personaliza por parámetros de URL. Requiere
//   `frame-src` en la CSP de public/_headers.
// - Píldora (cards del index y detalle en pantallas chicas): componente propio
//   (RybbitStats.svelte) que lee el mismo endpoint público que usa el widget. La
//   píldora oficial dice "online" fijo aunque se le cambie la ventana, y estos
//   proyectos son herramientas que usan pocas personas en distintos momentos
//   del día: "online" casi siempre da 0 o 1. Requiere `connect-src`.
//
// La API de embed solo acepta 30, 1440 o 10080 minutos: 7 días es lo máximo.

const RYBBIT_ORIGIN = "https://rybbit.asprino.dev";

// Mismo celeste que los bordes y labels del sitio: rgba(130, 200, 255).
const ACCENT = "82c8ff";

const WINDOW_MINUTES = 10080;
export const RYBBIT_WINDOW_LABEL = "7 días";

// Medido con el widget renderizado. Si Rybbit cambia su CSS, revisar.
export const RYBBIT_CARD_SIZE = { width: 260, height: 230 };

export function rybbitWidgetUrl(siteId: string): string {
	const params = new URLSearchParams({
		variant: "card",
		theme: "dark",
		accent: ACCENT,
		minutes: String(WINDOW_MINUTES),
		chart: "true",
		// Países fuera: el tráfico es local y la lista solo ocupa alto.
		countries: "false",
	});
	return `${RYBBIT_ORIGIN}/widget/${encodeURIComponent(siteId)}?${params}`;
}

export async function fetchRybbitCount(siteId: string, signal?: AbortSignal): Promise<number> {
	const params = new URLSearchParams({
		minutes: String(WINDOW_MINUTES),
		chart: "false",
		countries: "false",
	});
	const res = await fetch(
		`${RYBBIT_ORIGIN}/api/sites/${encodeURIComponent(siteId)}/embed-stats?${params}`,
		{ signal },
	);
	if (!res.ok) throw new Error(`rybbit ${res.status}`);
	const data: { count?: number } = await res.json();
	return data.count ?? 0;
}
