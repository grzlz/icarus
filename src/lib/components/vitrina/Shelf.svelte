<script>
	/*
	 * One shelf: a heading set as a run-in (bold name, the rest in grey, same
	 * size) and a row that scrolls sideways with snap. The row starts flush with
	 * the page column and bleeds off the right edge, so the next tile peeks in.
	 * Desktop gets two round arrows; touch just swipes.
	 */
	let { id = undefined, title, blurb, children } = $props();

	let row = $state();
	let atStart = $state(true);
	let atEnd = $state(false);

	function measure() {
		if (!row) return;
		atStart = row.scrollLeft < 8;
		atEnd = row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
	}

	function page(dir) {
		row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: 'smooth' });
	}
</script>

<svelte:window onresize={measure} />

<section {id} class="shelf min-w-0 scroll-mt-[calc(var(--nav-h)+1rem)]">
	<div class="flex items-end justify-between gap-6 px-[var(--gutter)]">
		<h2 class="headline text-ink-950 max-w-[40ch] text-2xl md:text-[2rem]">
			{title}&nbsp;<span class="text-grey-500">{blurb}</span>
		</h2>
		<div class="hidden shrink-0 gap-2 md:flex">
			{#each [-1, 1] as dir (dir)}
				<button
					type="button"
					onclick={() => page(dir)}
					disabled={dir < 0 ? atStart : atEnd}
					aria-label={dir < 0 ? 'Anteriores' : 'Siguientes'}
					class="bg-bone-200 text-ink-950 hover:bg-bone-200/70 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-opacity disabled:cursor-default disabled:opacity-35"
				>
					<svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" aria-hidden="true">
						<path
							d={dir < 0 ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</button>
			{/each}
		</div>
	</div>

	<!-- Vertical padding keeps the tile shadows from being clipped by the scroller. -->
	<ul
		bind:this={row}
		{@attach measure}
		onscroll={measure}
		class="mt-4 flex snap-x snap-mandatory [scroll-padding-inline:var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pt-3 pb-10 [scrollbar-width:none] md:mt-6 md:gap-5"
	>
		{@render children()}
	</ul>
</section>
