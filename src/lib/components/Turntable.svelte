<script>
	/*
	 * Pre-rendered Blender spin of one catalog piece (scripts/render-turntable.mjs →
	 * static/turntables/<slug>[-dark].mp4 + .webp poster). A muted looping video,
	 * no WebGL. The page background is baked in, one encode per theme, so the
	 * garment floats on the page; this follows the html.dark class that
	 * ThemeToggle flips. Fills its parent — give the parent a defined size and
	 * `position: relative` (the pause button anchors to it).
	 *
	 * The video stays invisible until it actually plays. When iOS refuses
	 * autoplay (Low Power Mode, some in-app browsers) it draws its native player
	 * chrome (play button, scrubber, ±10 s) even without `controls`; the still
	 * poster underneath covers that, and our own button can start it.
	 *
	 * Reduced motion: the poster frame stays still until the visitor hits play.
	 */
	import { tick } from 'svelte';

	let { slug, label } = $props();

	// null until mounted: the server can't know the theme, so there's no src at
	// all until then. Otherwise dark-mode visitors download the light encode too.
	let dark = $state(null);
	const file = $derived(dark === null ? null : dark ? `${slug}-dark` : slug);

	let video = $state();
	let paused = $state(true);
	let started = $state(false);

	function followTheme() {
		const html = document.documentElement;
		const sync = () => (dark = html.classList.contains('dark'));
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(html, { attributes: true, attributeFilter: ['class'] });
		return () => observer.disconnect();
	}

	// Reads `file` so it re-runs on a theme swap: a new src pauses the video, so
	// play once the DOM has it — unless the visitor paused it.
	let stoppedByVisitor = false;
	function autoplay(el) {
		if (!file || stoppedByVisitor) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		tick().then(() => el.play().catch(() => {}));
	}

	function toggle() {
		if (video.paused) {
			stoppedByVisitor = false;
			video.play().catch(() => {});
		} else {
			stoppedByVisitor = true;
			video.pause();
		}
	}
</script>

{#if file}
	<img
		src="/turntables/{file}.webp"
		alt=""
		aria-hidden="true"
		class="feather absolute inset-0 h-full w-full object-cover"
	/>
{/if}

<video
	bind:this={video}
	{@attach followTheme}
	{@attach autoplay}
	src={file && `/turntables/${file}.mp4`}
	muted
	loop
	playsinline
	disablepictureinpicture
	disableremoteplayback
	preload="auto"
	aria-label={label}
	onplay={() => (paused = false)}
	onplaying={() => (started = true)}
	onpause={() => (paused = true)}
	class="feather pointer-events-none relative h-full w-full object-cover {started
		? ''
		: 'opacity-0'}"
></video>

<!-- Anything that moves on its own needs a way to stop it (WCAG 2.2.2). -->
<button
	type="button"
	onclick={toggle}
	aria-label={paused ? 'Girar la playera' : 'Detener el giro'}
	class="text-grey-500 hover:text-ink-950 absolute right-0 bottom-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors {dark ===
	null
		? 'invisible'
		: ''}"
>
	{#if paused}
		<svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
			<path d="M4 2.5v11l9-5.5z" />
		</svg>
	{:else}
		<svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
			<path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
		</svg>
	{/if}
</button>

<style>
	/* H.264 can land a level off the page color (near-black especially, and
	   per browser), which reads as a faint square. Feathering the frame edge
	   removes the edge; 2.5% stays inside the ~3% empty margin turntable.py
	   frames around the garment, so the hem and sleeve tips are untouched. */
	.feather {
		mask-image:
			linear-gradient(to right, transparent, #000 2.5%, #000 97.5%, transparent),
			linear-gradient(to bottom, transparent, #000 2.5%, #000 97.5%, transparent);
		mask-composite: intersect;
	}
</style>
