<script>
	/*
	 * Compact catalog entry for the grid below the featured spreads: the plate,
	 * the phrase, garment + price on one line, and the order link. No 3D here —
	 * the one live canvas belongs to the spreads.
	 */
	import ShirtMockup from '$lib/components/ShirtMockup.svelte';
	import { garmentLabel } from '$lib/shirt.js';
	import { orderUrl } from '$lib/products.js';

	let { product, index, total, onorder } = $props();

	const folio = $derived(String(index + 1).padStart(2, '0'));
	const oneLine = $derived(product.phrase.replace(/\n/g, ' '));
</script>

<article class="group grid gap-3 md:gap-4">
	<a
		href={orderUrl(product)}
		target="_blank"
		rel="noopener"
		onclick={() => onorder?.(product)}
		tabindex="-1"
		class="bg-bone-100 relative block aspect-square overflow-hidden rounded-2xl"
		aria-label="Pedir “{oneLine}” por WhatsApp"
	>
		<div class="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
			<ShirtMockup
				phrase={product.phrase}
				garment={product.garment}
				technique={product.technique}
				image={product.image ?? null}
				rounded=""
			/>
		</div>

		<span class="label text-grey-500 absolute top-3 left-3 hidden sm:inline">
			{folio}<span class="text-grey-400">/{total}</span>
		</span>

		{#if product.tag}
			<span
				class="label bg-icarus-500 absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-white"
			>
				{product.tag}
			</span>
		{/if}
	</a>

	<div class="grid gap-1.5">
		<h3 class="display text-ink-950 text-lg leading-tight md:text-xl">“{oneLine}”</h3>
		<!-- The photo already shows the color, so mobile drops it to keep this one line. -->
		<p class="label text-grey-600">
			{product.type}<span class="hidden sm:inline">{' ' + garmentLabel(product.garment)}</span> · {product.technique}
		</p>
		<div class="mt-1 flex items-baseline justify-between gap-3">
			<span class="text-ink-950 font-mono text-sm font-bold tabular-nums">{product.price}</span>
			<a
				href={orderUrl(product)}
				target="_blank"
				rel="noopener"
				onclick={() => onorder?.(product)}
				class="text-ink-950 hover:text-icarus-500 text-sm font-semibold transition-colors"
			>
				Pedir <span aria-hidden="true">↗</span>
			</a>
		</div>
	</div>
</article>
