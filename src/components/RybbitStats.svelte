<script lang="ts">
	import { onMount } from "svelte";
	import type { Lang } from "../lib/i18n";
	import { fetchRybbitCount } from "../lib/rybbit";

	export let siteId: string;
	export let lang: Lang = "es";

	// Los 7 días son la ventana de lib/rybbit.ts.
	const TEXT = {
		es: { title: "Visitas en los últimos 7 días, medidas con Rybbit", label: "visitas · 7 días" },
		en: { title: "Visits in the last 7 days, measured with Rybbit", label: "visits · 7 days" },
	};
	$: t = TEXT[lang];

	// null mientras carga; si falla la píldora desaparece en vez de mostrar un 0 falso.
	let count: number | null = null;
	let failed = false;

	onMount(() => {
		const ctrl = new AbortController();
		fetchRybbitCount(siteId, ctrl.signal)
			.then((n) => (count = n))
			.catch(() => {
				if (!ctrl.signal.aborted) failed = true;
			});
		return () => ctrl.abort();
	});
</script>

{#if !failed}
	<span class="stats" title={t.title}>
		<span class="dot" aria-hidden="true"></span>
		<strong>{count === null ? "—" : count.toLocaleString(lang)}</strong>
		{t.label}
	</span>
{/if}

<style>
	.stats {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		font-family: var(--font-text);
		font-size: 0.9rem;
		color: rgba(200, 232, 248, 0.55);
		border: 1px solid rgba(130, 200, 255, 0.18);
		background: rgba(0, 10, 30, 0.5);
		padding: 2px 8px;
		white-space: nowrap;
	}

	.dot {
		width: 6px;
		height: 6px;
		background: rgb(130, 200, 255);
	}

	strong {
		color: #c8e8f8;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
</style>
