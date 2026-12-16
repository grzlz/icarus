<script>
	/*
	 * Line drawing of a garment with its phrase on the chest, for the menu.
	 * Strokes and text take currentColor-style CSS variables from the page:
	 *   --sketch-line  garment outline
	 *   --sketch-ink   the phrase
	 * Estampado = the letters alone. Bordado = the letters inside a dashed
	 * stitched frame, like an embroidered patch.
	 * The garment color is a faint fill, so the drawing stays monochrome.
	 */
	let { phrase, type = 'Playera', garment = 'black', technique = 'estampado' } = $props();

	const tints = {
		black: 'rgba(0, 0, 0, 0.28)',
		white: 'rgba(255, 255, 255, 0.10)',
		grey: 'rgba(255, 255, 255, 0.05)',
		olive: 'rgba(130, 140, 70, 0.20)',
		blue: 'rgba(40, 100, 230, 0.28)'
	};

	const isTee = $derived(type !== 'Sudadera');
	const lines = $derived(phrase.split('\n'));

	// Fit the longest line into the chest: JetBrains Mono is ~0.6em per char.
	const chestWidth = 70;
	const fontSize = $derived(
		Math.min(15, chestWidth / (Math.max(...lines.map((l) => l.length)) * 0.6))
	);
	const lineHeight = $derived(fontSize * 1.2);
	const chestY = $derived(isTee ? 92 : 88);
	const firstY = $derived(chestY - ((lines.length - 1) * lineHeight) / 2);

	// Stitched frame around an embroidered phrase.
	const longest = $derived(Math.max(...lines.map((l) => l.length)));
	const frameW = $derived(longest * fontSize * 0.6 + 12);
	const frameH = $derived(lines.length * lineHeight + 9);
</script>

<svg viewBox="0 0 200 200" role="img" aria-label="{type} con la frase «{lines.join(' ')}»">
	<g
		fill={tints[garment] ?? tints.black}
		stroke="var(--sketch-line)"
		stroke-width="1"
		stroke-linejoin="round"
		stroke-linecap="round"
	>
		{#if isTee}
			<path
				d="M80 28 Q100 46 120 28 L150 38 L186 68 L166 92 L148 80 L148 182 L52 182 L52 80 L34 92 L14 68 L50 38 Z"
			/>
			<path d="M85 31 Q100 50 115 31" fill="none" />
			<path d="M170 88 L182 73 M30 88 L18 73" fill="none" opacity="0.6" />
		{:else}
			<path
				d="M80 28 Q100 44 120 28 L152 38 Q172 50 180 90 L190 170 L172 174 L160 100 L154 96 L154 178 L46 178 L46 96 L40 100 L28 174 L10 170 L20 90 Q28 50 48 38 Z"
			/>
			<path d="M85 30 Q100 49 115 30" fill="none" />
			<path
				d="M46 168 L154 168 M11.5 160 L29.5 164 M188.5 160 L170.5 164"
				fill="none"
				opacity="0.6"
			/>
		{/if}
	</g>

	{#if technique === 'bordado'}
		<rect
			x={100 - frameW / 2}
			y={chestY - frameH / 2}
			width={frameW}
			height={frameH}
			rx="3"
			fill="none"
			stroke="var(--sketch-ink)"
			stroke-width="0.6"
			stroke-dasharray="1.6 1.2"
			opacity="0.75"
		/>
	{/if}

	<text
		x="100"
		y={firstY}
		text-anchor="middle"
		dominant-baseline="middle"
		font-family="'JetBrains Mono', ui-monospace, monospace"
		font-weight="700"
		font-size={fontSize}
		letter-spacing="-0.02em"
		fill="var(--sketch-ink)"
	>
		{#each lines as line, i (i)}
			<tspan x="100" dy={i === 0 ? 0 : lineHeight}>{line.toLowerCase()}</tspan>
		{/each}
	</text>
</svg>
