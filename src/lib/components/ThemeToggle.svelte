<script>
	/*
	 * Light/dark switch. The icon follows the html.dark class through `dark:`
	 * variants, so it renders correctly on the server and needs no mount guard
	 * (which made the navbar shift when it popped in).
	 */
	let { floating = false } = $props();

	let dark = $state(false);

	$effect(() => {
		dark = document.documentElement.classList.contains('dark');

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onSystemChange = (e) => {
			if (localStorage.getItem('theme')) return;
			dark = e.matches;
			document.documentElement.classList.toggle('dark', e.matches);
		};
		media.addEventListener('change', onSystemChange);
		return () => media.removeEventListener('change', onSystemChange);
	});

	function toggle() {
		dark = !dark;
		document.documentElement.classList.toggle('dark', dark);
		localStorage.setItem('theme', dark ? 'dark' : 'light');
	}
</script>

<button
	type="button"
	onclick={toggle}
	aria-label="Modo oscuro"
	aria-pressed={dark}
	title="Modo oscuro"
	class="text-ink-950 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-60 {floating
		? 'bg-bone-100 rule fixed right-5 bottom-5 z-50 border md:right-8 md:bottom-8'
		: '-my-2'}"
>
	<!-- sun, shown in dark mode -->
	<svg
		xmlns="http://www.w3.org/2000/svg"
		class="hidden h-[18px] w-[18px] dark:block"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="4" />
		<path
			d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
		/>
	</svg>
	<!-- moon, shown in light mode -->
	<svg
		xmlns="http://www.w3.org/2000/svg"
		class="h-[18px] w-[18px] dark:hidden"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
	</svg>
</button>
