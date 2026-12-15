<script>
	import { track } from '$lib/ab/client.js';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';

	let scrolled = $state(false);
</script>

<svelte:window onscroll={() => (scrolled = window.scrollY > 24)} />

<!-- One thin masthead bar. Logo and name left; on the right, the theme switch
     and how to order. Its height is --nav-h, which the filter line sticks under. -->
<nav
	class="bg-bone-50/80 sticky top-0 z-50 h-[var(--nav-h)] border-b backdrop-blur-xl backdrop-saturate-150 transition-colors {scrolled
		? 'rule'
		: 'border-transparent'}"
>
	<div class="mx-auto flex h-full max-w-[1400px] items-center justify-between px-5 md:px-10">
		<a
			href="/"
			class="text-ink-950 -my-2 flex items-center gap-2.5 py-2 transition-opacity hover:opacity-70"
			aria-label="Icarus, inicio"
		>
			<img src="/logo.png" alt="" width="24" height="24" class="h-6 w-auto" />
			<span class="wordmark text-xl">Icarus</span>
		</a>

		<div class="flex items-center gap-2 md:gap-4">
			<ThemeToggle />
			<a
				href="https://wa.me/525548017016"
				target="_blank"
				rel="noopener"
				onclick={() => track('whatsapp', { meta: 'navbar' })}
				class="text-ink-950 -mx-2 -my-3 px-2 py-3 text-sm font-semibold transition-opacity hover:opacity-60"
			>
				Pedidos <span aria-hidden="true">↗</span>
			</a>
		</div>
	</div>
</nav>
