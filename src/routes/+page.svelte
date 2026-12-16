<script>
	/*
	 * The store as a menu: one narrow column on navy, each piece drawn in line
	 * art with its phrase, then a menu line — phrase · · · price. Thin
	 * lighter-blue rules frame the column like an editorial page.
	 */
	import GarmentSketch from '$lib/components/GarmentSketch.svelte';
	import { products, orderUrl, oneLine, runningOrder } from '$lib/products.js';
	import { garmentLabel } from '$lib/shirt.js';
	import { knob, track } from '$lib/ab/client.js';
	import { page } from '$app/state';

	// The front of the menu: three pieces per section, in this order. Everything
	// else in the catalog folds into the "ver más" stack at the bottom.
	const FRONT = {
		Playera: [
			'estampado-gpi-a-un-gpu',
			'estampado-no-es-bug-es-feature',
			'estampado-deploy-en-viernes'
		],
		Hoodie: [
			'estampado-dangerously-skip-permissions',
			'estampado-funciona-en-mi-local',
			'estampado-la-vida-es-un-riesgo-kernel'
		],
		'Tote bag': ['tote-npm-install-despensa', 'tote-mv-super-casa', 'tote-tar-czf-mandado']
	};

	const front = (type) =>
		FRONT[type].map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);
	const rest = (type) =>
		runningOrder(products.filter((p) => p.type === type && !FRONT[type].includes(p.slug)));

	const sections = [
		{ id: 'playeras', title: 'Playeras', items: front('Playera') },
		{ id: 'hoodies', title: 'Hoodies', items: front('Hoodie') },
		{ id: 'tote-bags', title: 'Tote bags', items: front('Tote bag'), right: true }
	];

	const more = [
		{ title: 'Más playeras', items: rest('Playera') },
		{ title: 'Más hoodies', items: rest('Hoodie') },
		{ title: 'Más accesorios', items: rest('Tote bag') }
	];

	const whatsapp = 'https://wa.me/525548017016';

	let email = $state('');
	let status = $state('idle');
	let message = $state('');

	async function subscribe(e) {
		e.preventDefault();
		if (!email) return;
		status = 'loading';
		try {
			const res = await fetch('/api/subscribe', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email })
			});
			const data = await res.json();
			if (res.ok) {
				status = 'success';
				message = 'Listo. Te avisamos.';
				email = '';
			} else {
				status = 'error';
				message = data.error || 'Error en el envío.';
			}
		} catch {
			status = 'error';
			message = 'Error de conexión.';
		}
	}
</script>

<svelte:head>
	<title>Icarus · Playeras, hoodies y tote bags para quienes viven en la terminal</title>
	<meta
		name="description"
		content="Una sola frase por pieza, impresa o bordada en algodón suave, para quienes viven en la terminal. Hecho en México."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Icarus · Para quienes viven en la terminal" />
	<meta
		property="og:description"
		content="Playeras, hoodies y tote bags con frases para quienes viven en la terminal. Estampado o bordado, hecho en México."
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
		content="Playera negra con la frase “gpi a un gpu” junto al texto: Playeras, hoodies y tote bags para quienes viven en la terminal"
	/>
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Icarus · Para quienes viven en la terminal" />
	<meta
		name="twitter:description"
		content="Playeras, hoodies y tote bags con frases para quienes viven en la terminal. Estampado o bordado, hecho en México."
	/>
	<meta name="twitter:image" content="https://icarus.mx/og.jpg" />
</svelte:head>

{#snippet item(product)}
	<li class="item">
		<a
			href={orderUrl(product)}
			target="_blank"
			rel="noopener"
			onclick={() => track('whatsapp', { meta: product.slug })}
		>
			<div class="sketch">
				<GarmentSketch
					phrase={product.phrase}
					type={product.type}
					garment={product.garment}
					technique={product.technique}
				/>
			</div>
			<div class="line">
				<span class="name">{oneLine(product)}</span>
				<span class="leader" aria-hidden="true"></span>
				<span class="price">{product.price}</span>
			</div>
			<p class="detail">
				{product.type.toLowerCase()}
				{garmentLabel(product.garment, product.type)} · {product.technique}
			</p>
		</a>
	</li>
{/snippet}

<div class="menu-page">
	<div class="menu-col">
		<header class="menu-head">
			<a href="/" class="brand" aria-label="Icarus, inicio">
				<img src="/logo.png" alt="" width="22" height="22" />
				<span>Icarus</span>
			</a>
			<!-- Punto de ajuste 'titulo-drop': editable en vivo desde /admin/experimentos -->
			<p class="meta">{knob(page.data.ab, 'titulo-drop', 'Drop 01')}</p>
		</header>

		<div id="carta">
			<h1 class="sr-only">Icarus · Playeras, hoodies y tote bags</h1>
			{#each sections as section (section.id)}
				<section id={section.id} class:right={section.right}>
					<h2 class="section-title">{section.title}</h2>
					<ol>
						{#each section.items as product (product.slug)}
							{@render item(product)}
						{/each}
					</ol>
				</section>
			{/each}

			<div class="more">
				{#each more as group (group.title)}
					<details>
						<summary>Ver {group.title.toLowerCase()}</summary>
						{#if group.items.length}
							<ol>
								{#each group.items as product (product.slug)}
									{@render item(product)}
								{/each}
							</ol>
						{:else}
							<p class="empty">Por ahora, solo las tote bags de arriba.</p>
						{/if}
					</details>
				{/each}
			</div>
		</div>

		<footer class="menu-foot">
			<p>
				Para pedir, escríbenos por
				<a
					href={whatsapp}
					target="_blank"
					rel="noopener"
					onclick={() => track('whatsapp', { meta: 'footer' })}>WhatsApp</a
				> con la frase y, si es prenda, tu talla.
			</p>

			<form onsubmit={subscribe} class="subscribe">
				<label for="menu-email">
					<!-- Punto de ajuste 'drop02-texto': editable en vivo desde /admin/experimentos -->
					{knob(page.data.ab, 'drop02-texto', 'Avísame del Drop 02')}
				</label>
				<div class="field">
					<input
						id="menu-email"
						type="email"
						autocomplete="email"
						required
						bind:value={email}
						placeholder="tu@correo.mx"
						disabled={status === 'loading'}
					/>
					<button type="submit" disabled={status === 'loading'}>
						{status === 'loading' ? '…' : '→'}
						<span class="sr-only">Suscribirme</span>
					</button>
				</div>
				<p role="status" class="status">{message}</p>
			</form>

			<p class="fine">
				<a href="https://www.instagram.com/_icarus_mx_/" target="_blank" rel="noopener"
					>Instagram @_icarus_mx_</a
				>
				· Hecho en México
			</p>
		</footer>
	</div>
</div>

<style>
	.menu-page {
		--navy: #0a1a35;
		--rule: #24467a;
		--sketch-line: #7ea6e0;
		--sketch-ink: #e3ecfa;
		--text: #d9e6f8;
		--muted: #86a2cb;

		min-height: 100vh;
		background: var(--navy);
		color: var(--text);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 13px;
		line-height: 1.5;
	}

	/* The editorial frame: two full-height rules either side of the column. */
	.menu-col {
		max-width: 30rem;
		min-height: 100vh;
		margin: 0 auto;
		border-inline: 1px solid var(--rule);
	}

	.menu-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.25rem 1.5rem;
		border-bottom: 1px solid var(--rule);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--text);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		font-size: 12px;
	}
	.brand img {
		height: 18px;
		width: auto;
	}
	.meta {
		color: var(--muted);
		font-size: 11px;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.section-title {
		padding: 2.5rem 1.5rem 0.75rem;
		font-family: 'Instrument Serif', Georgia, serif;
		font-style: italic;
		font-weight: 400;
		font-size: 1.75rem;
		line-height: 1;
		color: var(--text);
		border-bottom: 1px solid var(--rule);
	}

	.item {
		border-bottom: 1px solid var(--rule);
	}
	.item a {
		display: block;
		padding: 1.25rem 1.5rem 1.125rem;
		color: inherit;
		transition: background-color 160ms ease;
	}
	.item a:hover {
		background: rgba(126, 166, 224, 0.05);
	}
	.sketch {
		width: 52%;
		max-width: 13rem;
		margin: 0 auto 0.75rem;
	}

	/* Restaurant menu line: name, dotted leader, price. */
	.line {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}
	.name {
		color: var(--text);
	}
	.leader {
		flex: 1;
		border-bottom: 1px dotted var(--muted);
		transform: translateY(-0.25em);
		min-width: 1.5rem;
	}
	.price {
		color: var(--text);
		font-variant-numeric: tabular-nums;
	}
	.detail {
		margin-top: 0.125rem;
		color: var(--muted);
		font-size: 11px;
	}

	/* Tote bags hang from the right margin: the menu line, mirrored. */
	.right .section-title,
	.right .detail {
		text-align: right;
	}
	.right .sketch {
		margin-right: 0;
	}
	.right .line {
		flex-direction: row-reverse;
	}

	/* The rest of the catalog, folded. */
	.more details {
		border-bottom: 1px solid var(--rule);
	}
	.more summary {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 1rem 1.5rem;
		cursor: pointer;
		list-style: none;
		font-family: 'Instrument Serif', Georgia, serif;
		font-style: italic;
		font-size: 1.375rem;
		line-height: 1.2;
	}
	.more summary::-webkit-details-marker {
		display: none;
	}
	.more summary::after {
		content: '+';
		color: var(--muted);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-style: normal;
		font-size: 1rem;
	}
	.more details[open] > summary {
		border-bottom: 1px solid var(--rule);
	}
	.more details[open] > summary::after {
		content: '−';
	}
	.more summary:hover {
		background: rgba(126, 166, 224, 0.05);
	}
	.more li:last-child {
		border-bottom: 0;
	}
	.more .empty {
		padding: 1.25rem 1.5rem;
		color: var(--muted);
	}

	.menu-foot {
		padding: 2.5rem 1.5rem 3rem;
		color: var(--muted);
		font-size: 12px;
	}
	.menu-foot a {
		color: var(--text);
		text-decoration: underline;
		text-decoration-color: var(--rule);
		text-underline-offset: 3px;
	}
	.subscribe {
		margin-top: 2rem;
	}
	.subscribe label {
		display: block;
		margin-bottom: 0.5rem;
	}
	.field {
		display: flex;
		border-bottom: 1px solid var(--rule);
	}
	.field input {
		flex: 1;
		min-width: 0;
		background: transparent;
		border: 0;
		padding: 0.5rem 0;
		color: var(--text);
		font: inherit;
	}
	.field input::placeholder {
		color: var(--muted);
		opacity: 0.7;
	}
	.field input:focus {
		outline: none;
		box-shadow: none;
	}
	.field:focus-within {
		border-color: var(--sketch-line);
	}
	.field button {
		padding: 0.5rem 0 0.5rem 1rem;
		color: var(--text);
		cursor: pointer;
	}
	.status:empty {
		display: none;
	}
	.status {
		margin-top: 0.5rem;
		color: var(--text);
	}
	.fine {
		margin-top: 2.5rem;
		font-size: 11px;
	}
</style>
