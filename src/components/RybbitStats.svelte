<script lang="ts">
	import { onMount } from "svelte";
	import { fetchRybbitCount, RYBBIT_WINDOW_LABEL } from "../lib/rybbit";

	export let siteId: string;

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
	<span class="stats" title="Visitas en los últimos {RYBBIT_WINDOW_LABEL}, medidas con Rybbit">
		<span class="dot" aria-hidden="true"></span>
		<strong>{count === null ? "—" : count.toLocaleString("es")}</strong>
		visitas · {RYBBIT_WINDOW_LABEL}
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
