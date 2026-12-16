<script>
	import '../app.css';
	import { page } from '$app/state';
	import Navbar from '$lib/components/Navbar.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { track } from '$lib/ab/client.js';
	let { children } = $props();

	let canonicalUrl = $derived(`https://icarus.mx${page.url.pathname}`);
	// /admin brings its own chrome — no store navbar/footer there.
	let isAdmin = $derived(page.url.pathname.startsWith('/admin'));
	// The homepage (the menu) brings its own header and footer.
	let ownChrome = $derived(isAdmin || page.url.pathname === '/');

	// Seconds on page per route, for the experiment dashboards. Flushes once
	// per path view — on navigation, tab-hide, or close (sendBeacon survives).
	// Keyed on this derived, not page.url directly: the url object is
	// reassigned wholesale on hash-only clicks (the homepage filters), and
	// deriveds only propagate when the computed value actually changes.
	let currentPath = $derived(page.url.pathname);
	$effect(() => {
		const path = currentPath;
		if (path.startsWith('/admin')) return;
		const start = Date.now();
		let sent = false;
		const flush = () => {
			if (sent) return;
			sent = true;
			const seconds = Math.round((Date.now() - start) / 1000);
			if (seconds >= 2 && seconds < 3600) track('tiempo', { value: seconds, path });
		};
		const onVisibility = () => document.visibilityState === 'hidden' && flush();
		document.addEventListener('visibilitychange', onVisibility);
		window.addEventListener('pagehide', flush);
		return () => {
			flush();
			document.removeEventListener('visibilitychange', onVisibility);
			window.removeEventListener('pagehide', flush);
		};
	});
</script>

<svelte:head>
	<link rel="canonical" href={canonicalUrl} />
</svelte:head>

<div class="bg-bone-50 text-ink-950 font-primary flex min-h-screen flex-col">
	<a
		href="#contenido"
		class="bg-ink-950 text-bone-50 sr-only z-[60] rounded-full px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
	>
		Saltar al contenido
	</a>

	{#if !ownChrome}
		<Navbar />
	{/if}

	<main id="contenido" class="flex flex-1 flex-col">
		{@render children()}
	</main>

	{#if !ownChrome}
		<Footer />
	{/if}
</div>

<!-- The storefront's toggle lives in the navbar; /admin has its own chrome. -->
{#if isAdmin}
	<ThemeToggle floating />
{/if}
