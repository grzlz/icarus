/*
 * Garment → simulated-fabric values. Single source of truth shared by
 * ShirtMockup.svelte (DOM card), the /taller canvas painter (reference image),
 * and the /taller controls. The colors mirror the `.print` look so what the
 * tool sends to the image model matches what the catalog shows.
 */

export const garments = [
	{ id: 'black', label: 'negra', masc: 'negro' },
	{ id: 'white', label: 'blanca', masc: 'blanco' },
	{ id: 'grey', label: 'gris', masc: 'gris' },
	{ id: 'olive', label: 'olivo', masc: 'olivo' },
	{ id: 'blue', label: 'azul', masc: 'azul' }
];

export const techniques = [
	{ id: 'estampado', label: 'Estampado' },
	{ id: 'bordado', label: 'Bordado' }
];

export function isLight(g) {
	return g === 'white' || g === 'grey';
}

export function fallbackBg(g) {
	if (g === 'white') return 'oklch(0.96 0.008 75)';
	if (g === 'grey') return 'oklch(0.62 0.008 270)';
	if (g === 'olive') return 'oklch(0.4 0.05 115)';
	if (g === 'blue') return 'oklch(0.57 0.155 249)';
	return 'oklch(0.16 0.012 250)';
}

export function printColor(g) {
	return isLight(g) ? 'oklch(0.16 0.012 250)' : 'oklch(0.96 0.008 75)';
}

export function threadColor(g) {
	return g === 'olive' || !isLight(g) ? 'oklch(0.92 0.08 95)' : 'oklch(0.16 0.012 250)';
}

// The brand blue, per Icarus_Manual.pdf (02. Paleta de color).
export const logoBlue = '#007acc';

// Brand wing per garment: blue wherever it reads, bone where it doesn't —
// on the blue tee it vanishes into the fabric, on olive it muddies.
export function logoColor(g) {
	return g === 'blue' || g === 'olive' ? 'oklch(0.96 0.008 75)' : logoBlue;
}

// Color word agreeing with the garment: "playera negra", "hoodie negro".
export function garmentLabel(g, type = 'Playera') {
	const found = garments.find((x) => x.id === g) ?? garments[0];
	return type === 'Hoodie' ? found.masc : found.label;
}
