<script>
	import { reveal } from '$lib/actions/reveal.js';
	import ProductSpread from '$lib/components/ProductSpread.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import Turntable from '$lib/components/Turntable.svelte';
	import { products } from '$lib/products.js';
	import { knob, track } from '$lib/ab/client.js';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';

	const filters = [
		{ id: 'todo', label: 'Todo' },
		{ id: 'playeras', label: 'Playeras' },
		{ id: 'sudaderas', label: 'Sudaderas' },
		{ id: 'estampado', label: 'Estampado' },
		{ id: 'bordado', label: 'Bordado' }
	];

	let active = $state('todo');

	// Sync the active filter with the URL hash so /#bordado works from anywhere —
	// on load (/tienda#bordado redirects here, hash intact) and on same-page
	// hash clicks like the footer's filter links, which only fire hashchange.
	function applyHash() {
		const fromHash = window.location.hash.replace('#', '');
		if (filters.some((f) => f.id === fromHash)) active = fromHash;
	}
	$effect(() => applyHash());

	// On mobile the filter row scrolls sideways; keep the active chip in view
	// (e.g. landing on /#bordado, which sits past the edge).
	let filterNav = $state();
	$effect(() => {
		const btn = filterNav?.querySelector(`[data-filter="${active}"]`);
		if (btn) filterNav.scrollLeft = btn.offsetLeft - filterNav.offsetLeft - 10;
	});

	function setFilter(id) {
		active = id;
		track('filtro', { meta: id });
		replaceState(id === 'todo' ? '/' : `/#${id}`, {});
	}

	function matchesFilter(p, id) {
		if (id === 'todo') return true;
		if (id === 'playeras') return p.type === 'Playera';
		if (id === 'sudaderas') return p.type === 'Sudadera';
		return p.technique === id;
	}

	// The catalog reads top to bottom from the joke anyone gets to the deep
	// terminal cut — the `nerd` score is the running order.
	const ordered = [...products].sort((a, b) => (a.nerd ?? 3) - (b.nerd ?? 3));
	let visible = $derived(ordered.filter((p) => matchesFilter(p, active)));

	// The unfiltered catalog opens with a few big spreads, then turns into a
	// dense grid so the whole drop scans in a couple of screens. A filter means
	// the shopper is hunting, so it goes straight to the grid.
	const FEATURED = 4;
	let featured = $derived(active === 'todo' ? visible.slice(0, FEATURED) : []);
	let rest = $derived(visible.slice(featured.length));

	// The masthead's render: the flagship tee.
	const flagship = products.find((p) => p.slug === 'estampado-gpi-a-un-gpu');

	// At most one live WebGL canvas: the spread whose slug is here shows the render.
	let spinning = $state(null);
	function spin(product) {
		spinning = product?.slug ?? null;
		if (product) track('producto', { meta: product.slug });
	}
</script>

<svelte:window onhashchange={applyHash} />

<svelte:head>
	<title>Icarus · Playeras y sudaderas para quienes viven en la terminal</title>
	<meta
		name="description"
		content="Una sola frase por pieza, impresa o bordada en algodón suave, para quienes viven en la terminal. Hecho en México."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Icarus · Para quienes viven en la terminal" />
	<meta
		property="og:description"
		content="Playeras y sudaderas con frases para quienes viven en la terminal. Estampado o bordado, hecho en México."
	/>
	<meta property="og:url" content="https://icarus.mx" />
	<meta property="og:site_name" content="Icarus" />
	<meta property="og:locale" content="es_MX" />
	<!-- Preview card for shared links; regenerate with scripts/og-image.mjs -->
	<meta property="og:image" content="https://icarus.mx/og.jpg" />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="Playera negra con la frase “gpi a un gpu” junto al texto: Playeras y sudaderas para quienes viven en la terminal"
	/>
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Icarus · Para quienes viven en la terminal" />
	<meta
		name="twitter:description"
		content="Playeras y sudaderas con frases para quienes viven en la terminal. Estampado o bordado, hecho en México."
	/>
	<meta name="twitter:image" content="https://icarus.mx/og.jpg" />
</svelte:head>

<!-- ───────────── MASTHEAD: the statement, set big; the flagship tee spins in the lower-right quarter ───────────── -->
<header
	class="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-5 pt-14 pb-10 md:grid-cols-12 md:px-10 md:pt-24 md:pb-16"
>
	<div class="md:col-span-9">
		<h1 class="display text-ink-950 max-w-[15ch] text-[clamp(2.75rem,7.5vw,7.5rem)]">
			Todo empieza con una <em class="text-icarus-500 not-italic">línea</em>.
		</h1>
		<p class="text-grey-600 mt-8 max-w-md text-base leading-relaxed md:text-lg">
			Una sola frase por pieza, impresa o bordada en algodón suave, para quienes pasan sus días en
			la terminal.
		</p>
	</div>

	<!-- Pre-rendered spin (Blender), not WebGL. No plate: the video carries the page
	     background, so the tee floats beside the headline. -->
	<div class="relative ml-auto aspect-square w-1/2 self-end md:col-span-3 md:w-full">
		<Turntable slug={flagship.slug} label="Playera negra “{flagship.phrase}” girando" />
	</div>
</header>

<!-- Wrapper bounds the sticky filter line to the catalog. -->
<div>
	<!-- ───────────── INDEX LINE: filters + count. Sticks under the navbar, 1px
     up so its top rule merges with the navbar's bottom rule; on mobile the filters scroll sideways instead of wrapping. ───────────── -->
	<div
		id="catalogo"
		class="bg-bone-50 sticky top-[calc(var(--nav-h)-1px)] z-40 scroll-mt-[var(--nav-h)]"
	>
		<div class="mx-auto w-full max-w-[1400px] px-5 md:px-10">
			<div class="rule flex items-baseline justify-between gap-6 border-y py-4">
				<nav
					bind:this={filterNav}
					class="-mx-2.5 -my-3.5 flex min-w-0 items-baseline overflow-x-auto [mask-image:linear-gradient(to_right,black_85%,transparent)] pr-6 [scrollbar-width:none] sm:[mask-image:none] sm:pr-0"
					aria-label="Filtros"
				>
					{#each filters as filter (filter.id)}
						<button
							data-filter={filter.id}
							onclick={() => setFilter(filter.id)}
							aria-pressed={active === filter.id}
							class="label shrink-0 cursor-pointer px-2.5 py-3.5 transition-colors focus-visible:-outline-offset-2 {active ===
							filter.id
								? 'text-ink-950 decoration-icarus-500 underline decoration-2 underline-offset-[6px]'
								: 'text-grey-500 hover:text-ink-950'}"
						>
							{filter.label}
						</button>
					{/each}
				</nav>
				<!-- Punto de ajuste 'titulo-drop': editable en vivo desde /admin/experimentos -->
				<p class="label text-grey-500 shrink-0">
					<span class="hidden sm:inline">{knob(page.data.ab, 'titulo-drop', 'Drop 01')} ·</span>
					{visible.length}
					{visible.length === 1 ? 'pieza' : 'piezas'}
				</p>
			</div>
		</div>
	</div>

	<!-- ───────────── CATALOG: a few spreads, then the grid ─────────────
     Spreads (desktop): a 7/5 then 5/7 split, the narrow plate dropped so the eye
     zigzags. Grid: 2 columns on mobile, 3 then 4 on desktop. Folios keep counting
     across both, so the serio → nerd order reads as one run. -->
	<section class="mx-auto w-full max-w-[1400px] px-5 pt-10 pb-24 md:px-10 md:pt-16 md:pb-32">
		<!-- Every piece is an h3 under this, spread or card, filtered or not. -->
		<h2 class="sr-only">Catálogo</h2>
		{#if visible.length === 0}
			<p class="text-grey-600 py-24 font-mono text-sm">grep: 0 resultados. Prueba otro filtro.</p>
		{:else}
			{#if featured.length}
				<div class="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-12 md:gap-y-24">
					{#each featured as product, i (product.slug)}
						{@const wide = i % 4 === 0 || i % 4 === 3}
						<div
							use:reveal={{ delay: (i % 2) * 90 }}
							class="{wide ? 'md:col-span-7' : 'md:col-span-5 md:pt-24'} {i % 4 === 2
								? 'md:col-start-1'
								: ''}"
						>
							<ProductSpread
								{product}
								index={i}
								total={visible.length}
								spinning={spinning === product.slug}
								onspin={spin}
								onorder={(p) => track('whatsapp', { meta: p.slug })}
							/>
						</div>
					{/each}
				</div>
			{/if}

			{#if rest.length}
				<div
					class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14 lg:grid-cols-4 {featured.length
						? 'rule mt-20 border-t pt-12 md:mt-28 md:pt-16'
						: ''}"
				>
					{#each rest as product, i (product.slug)}
						<div use:reveal={{ delay: (i % 4) * 60 }}>
							<ProductCard
								{product}
								index={featured.length + i}
								total={visible.length}
								onorder={(p) => track('whatsapp', { meta: p.slug })}
							/>
						</div>
					{/each}
				</div>
			{/if}
		{/if}
	</section>
</div>

<!-- ───────────── TÉCNICAS + DROP 02: three columns of type, run-in heads (no eyebrows) ───────────── -->
<section class="mx-auto w-full max-w-[1400px] px-5 pb-8 md:px-10">
	<div
		class="rule grid grid-cols-1 gap-10 border-t pt-10 md:grid-cols-2 md:gap-12 md:pt-14 lg:grid-cols-4"
	>
		<div use:reveal>
			<p class="display text-ink-950 text-xl leading-snug! md:text-2xl">
				<strong class="font-medium">Estampado.</strong> La frase se imprime a mano, capa por capa, en
				un taller de la Ciudad de México, y la tinta se queda en la tela lavada tras lavada.
			</p>
		</div>
		<div use:reveal={{ delay: 80 }}>
			<p class="display text-ink-950 text-xl leading-snug! md:text-2xl">
				<strong class="font-medium">Bordado.</strong> Cada letra se cose con hilo de algodón, puntada
				por puntada, y queda en relieve, como un comentario que nadie se atreve a borrar.
			</p>
		</div>
		<div use:reveal={{ delay: 160 }}>
			<!-- Punto de ajuste 'drop02-texto': editable en vivo desde /admin/experimentos -->
			<p class="display text-ink-950 text-xl leading-snug! md:text-2xl">
				<strong class="font-medium">Drop 02.</strong>
				{knob(
					page.data.ab,
					'drop02-texto',
					'Las siguientes frases ya están en el horno, esperando su turno.'
				)}
			</p>
		</div>
		<div use:reveal={{ delay: 240 }}>
			<p class="display text-ink-950 text-xl leading-snug! md:text-2xl">
				<strong class="font-medium">Para pedir.</strong> Escríbenos por
				<a
					href="https://wa.me/525548017016"
					target="_blank"
					rel="noopener"
					onclick={() => track('whatsapp', { meta: 'para-pedir' })}
					class="decoration-icarus-500 underline decoration-1 underline-offset-4">WhatsApp</a
				> con la frase que te gustó y tu talla; lo demás lo vemos en la plática.
			</p>
		</div>
	</div>
</section>
