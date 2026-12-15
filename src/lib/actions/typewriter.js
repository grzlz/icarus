/**
 * Svelte action that types the node's text out when it scrolls into view, like
 * a command entered at a prompt. The caret blinks a few times and goes away.
 * The whole text stays laid out while it types (the part still to come is only
 * hidden), so nothing reflows. Skipped under prefers-reduced-motion.
 *
 * Usage: <span use:typewriter>{text}</span> or use:typewriter={{ speed: 60 }}
 */
export function typewriter(node, options = {}) {
	const { speed = 45, threshold = 0.6, delay = 350 } = options;

	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return {};

	const original = [...node.childNodes];
	const text = node.textContent;

	// `.caret` (app.css) draws the bar at the end of the typed part.
	const typed = document.createElement('span');
	const rest = document.createElement('span');
	typed.className = 'caret';
	rest.style.visibility = 'hidden';
	rest.textContent = text;
	node.replaceChildren(typed, rest);

	let timer;
	let i = 0;

	function restore() {
		node.replaceChildren(...original);
	}

	function type() {
		i += 1;
		typed.textContent = text.slice(0, i);
		rest.textContent = text.slice(i);
		if (i < text.length) {
			// Uneven keystrokes read as a hand, not a ticker.
			timer = setTimeout(type, speed * (0.6 + Math.random() * 0.8));
		} else {
			typed.addEventListener('animationend', restore, { once: true });
			typed.classList.add('caret-blink');
		}
	}

	const observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				observer.disconnect();
				timer = setTimeout(type, delay);
			}
		},
		{ threshold }
	);
	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
			clearTimeout(timer);
		}
	};
}
