<script>
	import Turntable from '$lib/components/Turntable.svelte';
	import Shelf from '$lib/components/vitrina/Shelf.svelte';
	import Tile from '$lib/components/vitrina/Tile.svelte';
	import { products, runningOrder, PINNED } from '$lib/products.js';
	import { knob, track } from '$lib/ab/client.js';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';

	// Technique filter. /#estampado and /#bordado (footer links, /tienda
	// redirects) land here; /#playeras and /#sudaderas are the shelves' own ids,
	// so the browser scrolls to them by itself.
	const techniques = [
		{ id: 'todo', label: 'Todo' },
		{ id: 'estampado', label: 'Estampado' },
		{ id: 'bordado', label: 'Bordado' }
	];
	let technique = $state('todo');

	function applyHash() {
		const fromHash = window.location.hash.replace('#', '');
		if (techniques.some((t) => t.id === fromHash)) technique = fromHash;
	}
	$effect(() => applyHash());

	function setTechnique(id) {
		technique = id;
		track('filtro', { meta: id });
		replaceState(id === 'todo' ? '/' : `/#${id}`, {});
	}

	// Serio → nerd within each shelf, the pinned piece first; its shelf opens
	// the catalog.
	const ordered = runningOrder(products, PINNED);
	const pinnedType = products.find((p) => p.slug === PINNED)?.type;
	const shelves = [
		{
			id: 'playeras',
			type: 'Playera',
			title: 'Playeras.',
			blurb: 'Algodón suave y una sola frase, estampada o bordada.'
		},
		{
			id: 'sudaderas',
			type: 'Sudadera',
			title: 'Sudaderas.',
			blurb: 'Más gruesas, para las noches largas frente a la terminal.'
		}
	].sort((a, b) => (b.type === pinnedType) - (a.type === pinnedType));

	const piecesFor = (type) =>
		ordered.filter((p) => p.type === type && (technique === 'todo' || p.technique === technique));

	const order = (p) => track('whatsapp', { meta: p.slug });

	// The masthead's render: the flagship tee.
	const flagship = products.find((p) => p.slug === 'estampado-gpi-a-un-gpu');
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

<!-- ───────────── MASTHEAD: one sentence in ink, one in grey; the flagship turning beside it ───────────── -->
<header
	class="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-end gap-6 px-5 pt-12 md:grid-cols-12 md:gap-10 md:px-10 md:pt-20"
>
	<h1 class="headline max-w-[18ch] text-[clamp(2.5rem,5.4vw,4.75rem)] md:col-span-8">
		<span class="text-ink-950"
			>Todo empieza con una <span class="text-icarus-500">línea</span>.</span
		>
		<span class="text-grey-500">Playeras y sudaderas para quienes viven en la terminal.</span>
	</h1>
	<!-- Pre-rendered spin (Blender), not WebGL; the video carries the page color. -->
	<div class="relative ml-auto aspect-square w-[58vw] max-w-[320px] md:col-span-4 md:w-full">
		<Turntable slug={flagship.slug} label="Playera negra “{flagship.phrase}” girando" />
	</div>
</header>

<!-- ───────────── TECHNIQUE: one segmented control ───────────── -->
<div
	id="catalogo"
	class="mx-auto w-full max-w-[1400px] scroll-mt-[var(--nav-h)] px-5 pt-8 md:px-10 md:pt-12"
>
	<div role="group" aria-label="Técnica" class="bg-bone-200 inline-flex rounded-full p-1">
		{#each techniques as t (t.id)}
			<button
				type="button"
				onclick={() => setTechnique(t.id)}
				aria-pressed={technique === t.id}
				class="cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors {technique ===
				t.id
					? 'bg-tile text-ink-950 shadow-[0_1px_4px_rgb(0_0_0/0.08)]'
					: 'text-grey-600 hover:text-ink-950'}"
			>
				{t.label}
			</button>
		{/each}
	</div>
</div>

<!-- ───────────── SHELVES ───────────── -->
<div class="mt-10 grid gap-8 md:mt-14 md:gap-12">
	{#each shelves as shelf (shelf.id)}
		{@const pieces = piecesFor(shelf.type)}
		{#if pieces.length}
			<Shelf id={shelf.id} title={shelf.title} blurb={shelf.blurb}>
				{#each pieces as product (product.slug)}
					<Tile {product} onorder={order} />
				{/each}
			</Shelf>
		{/if}
	{/each}

	<Shelf title="Cómo se hace." blurb="Y cómo pedir la tuya.">
		{#snippet note(head, text)}
			<li class="w-[72vw] max-w-[340px] shrink-0 snap-start md:w-[340px]">
				<div class="bg-tile h-full rounded-3xl p-7 shadow-[0_2px_14px_rgb(0_0_0/0.06)] md:p-8">
					<p class="text-grey-600 text-[1.0625rem] leading-relaxed">
						<strong class="text-ink-950 font-semibold">{head}</strong>
						{text}
					</p>
				</div>
			</li>
		{/snippet}
		{@render note(
			'Estampado.',
			'La frase se imprime a mano, capa por capa, en un taller de la Ciudad de México, y la tinta se queda en la tela lavada tras lavada.'
		)}
		{@render note(
			'Bordado.',
			'Cada letra se cose con hilo de algodón, puntada por puntada, y queda en relieve, como un comentario que nadie se atreve a borrar.'
		)}
		<!-- Punto de ajuste 'drop02-texto': editable en vivo desde /admin/experimentos -->
		{@render note(
			'Drop 02.',
			knob(
				page.data.ab,
				'drop02-texto',
				'Las siguientes frases ya están en el horno, esperando su turno.'
			)
		)}
		<li class="w-[72vw] max-w-[340px] shrink-0 snap-start md:w-[340px]">
			<div class="bg-tile h-full rounded-3xl p-7 shadow-[0_2px_14px_rgb(0_0_0/0.06)] md:p-8">
				<p class="text-grey-600 text-[1.0625rem] leading-relaxed">
					<strong class="text-ink-950 font-semibold">Para pedir.</strong> Escríbenos por
					<a
						href="https://wa.me/525548017016"
						target="_blank"
						rel="noopener"
						onclick={() => track('whatsapp', { meta: 'para-pedir' })}
						class="text-icarus-500 hover:underline">WhatsApp</a
					> con la frase que te gustó y tu talla; lo demás lo vemos en la plática.
				</p>
			</div>
		</li>
	</Shelf>
</div>

<div class="h-16 md:h-24"></div>
