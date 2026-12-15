<script>
	/*
	 * One piece on a shelf: a white card, the photo on top, then the name and
	 * one line with the technique and price. The whole card is one link to
	 * WhatsApp with the piece prefilled.
	 */
	import { orderUrl, oneLine } from '$lib/products.js';

	let { product, onorder } = $props();

	const line = $derived(oneLine(product));
	const technique = $derived(product.technique === 'bordado' ? 'Bordado' : 'Estampado');
</script>

<li class="w-[72vw] max-w-[300px] shrink-0 snap-start md:w-[300px]">
	<article
		class="group bg-tile relative flex h-full flex-col overflow-hidden rounded-3xl shadow-[0_2px_14px_rgb(0_0_0/0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgb(0_0_0/0.1)]"
	>
		<div class="aspect-square overflow-hidden">
			{#if product.image}
				<img
					src={product.image}
					srcset={product.thumb ? `${product.thumb} 512w, ${product.image} 1024w` : undefined}
					sizes="300px"
					alt="{technique} «{line}»"
					loading="lazy"
					class="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
				/>
			{:else}
				<div class="bg-bone-100 flex h-full items-center justify-center p-6">
					<p class="print text-ink-950 text-2xl">{product.phrase}</p>
				</div>
			{/if}
		</div>

		<div class="flex flex-1 flex-col px-5 pt-4 pb-5">
			<h3 class="text-ink-950 text-[1.0625rem] leading-snug font-semibold">
				<!-- Stretched link: the whole card is the hit area. -->
				<a
					href={orderUrl(product)}
					target="_blank"
					rel="noopener"
					onclick={() => onorder?.(product)}
					aria-label="Pedir “{line}” por WhatsApp"
					class="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--color-icarus-500)]"
					>{line}</a
				>
			</h3>
			<p class="mt-auto flex items-baseline justify-between gap-3 pt-3 text-sm">
				<span class="text-grey-600"
					>{technique} · <span class="tabular-nums">{product.price}</span></span
				>
				<span class="text-icarus-500 font-medium" aria-hidden="true">Pedir ↗</span>
			</p>
		</div>
	</article>
</li>
