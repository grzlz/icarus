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
	let {
		phrase,
		type = 'Playera',
		garment = 'black',
		technique = 'estampado',
		logo = false
	} = $props();

	const tints = {
		black: 'rgba(0, 0, 0, 0.28)',
		white: 'rgba(255, 255, 255, 0.10)',
		grey: 'rgba(255, 255, 255, 0.05)',
		olive: 'rgba(130, 140, 70, 0.20)',
		blue: 'rgba(40, 100, 230, 0.28)'
	};

	const lines = $derived(phrase.split('\n'));

	// Fit the longest line into the chest: JetBrains Mono is ~0.6em per char.
	const chestWidth = 70;
	const fontSize = $derived(
		Math.min(15, chestWidth / (Math.max(...lines.map((l) => l.length)) * 0.6))
	);
	const lineHeight = $derived(fontSize * 1.2);
	const chestY = $derived({ Hoodie: 101, 'Tote bag': 130 }[type] ?? 92);
	const firstY = $derived(chestY - ((lines.length - 1) * lineHeight) / 2);

	// Stitched frame around an embroidered phrase.
	const longest = $derived(Math.max(...lines.map((l) => l.length)));
	const frameW = $derived(longest * fontSize * 0.6 + 12);
	const frameH = $derived(lines.length * lineHeight + 9);
</script>

<svg
	viewBox="0 0 200 200"
	role="img"
	aria-label={logo ? `${type} con el logo de Icarus` : `${type} con la frase «${lines.join(' ')}»`}
>
	<g
		fill={tints[garment] ?? tints.black}
		stroke="var(--sketch-line)"
		stroke-width="1"
		stroke-linejoin="round"
		stroke-linecap="round"
	>
		{#if type === 'Tote bag'}
			<!-- far strap, then near strap, then the bag -->
			<path d="M76 72 C76 4 124 4 124 72" fill="none" opacity="0.5" />
			<path
				d="M70 88 L70 72 C70 -8 130 -8 130 72 L130 88 L123 88 L123 72 C123 2 77 2 77 72 L77 88 Z"
			/>
			<path d="M48 72 L152 72 L157 186 Q100 190 43 186 Z" />
			<!-- top hem, strap stitching, side folds -->
			<path
				d="M47.6 80 L152.4 80 M71 73 L76 87 M76 73 L71 87 M124 73 L129 87 M129 73 L124 87 M50 186 L56 174 M150 186 L144 174"
				fill="none"
				opacity="0.6"
			/>
		{:else if type !== 'Hoodie'}
			<path
				d="M80 28 Q100 46 120 28 L150 38 L186 68 L166 92 L148 80 L148 182 L52 182 L52 80 L34 92 L14 68 L50 38 Z"
			/>
			<path d="M85 31 Q100 50 115 31" fill="none" />
			<path d="M170 88 L182 73 M30 88 L18 73" fill="none" opacity="0.6" />
		{:else}
			<!-- body + sleeves, with the hood rising behind the neck -->
			<path
				d="M70 42 C66 18 84 8 100 8 C116 8 134 18 130 42 L156 48 Q174 58 180 94 L190 170 L172 174 L160 104 L156 100 L156 180 L44 180 L44 100 L40 104 L28 174 L10 170 L20 94 Q26 58 44 48 Z"
			/>
			<!-- hood opening, crossing at the neck -->
			<path
				d="M77 42 C79 22 121 22 123 42 C115 50 107 56 100 62 C93 56 85 50 77 42 Z"
				fill="rgba(0, 0, 0, 0.3)"
			/>
			<!-- drawstrings -->
			<path d="M94 57 L92 76 M106 57 L108 76" fill="none" />
			<circle cx="92" cy="77.5" r="1.2" />
			<circle cx="108" cy="77.5" r="1.2" />
			<!-- kangaroo pocket, waistband, cuffs -->
			<path
				d="M68 168 L74 134 L126 134 L132 168 M44 170 L156 170 M11.5 160 L29.5 164 M188.5 160 L170.5 164"
				fill="none"
				opacity="0.6"
			/>
		{/if}
	</g>

	{#if logo}
		<!-- logo.png is square with the wing centered and ~20% padding -->
		<image href="/logo.png" x="55" y={chestY - 42} width="90" height="90" />
	{:else}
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
	{/if}
</svg>
