import { describe, it, expect } from 'vitest';
import { products, runningOrder, PINNED, oneLine, orderUrl } from './products.js';

const slugs = (list) => list.map((p) => p.slug);

describe('runningOrder', () => {
	const list = [
		{ slug: 'deep', nerd: 5 },
		{ slug: 'mid', nerd: 3 },
		{ slug: 'unscored' },
		{ slug: 'easy', nerd: 1 }
	];

	it('sorts by nerd score, unscored pieces in the middle', () => {
		expect(slugs(runningOrder(list))).toEqual(['easy', 'mid', 'unscored', 'deep']);
	});

	it('moves the pinned piece to the front and leaves the rest in order', () => {
		expect(slugs(runningOrder(list, 'deep'))).toEqual(['deep', 'easy', 'mid', 'unscored']);
	});

	it('ignores a pin that is not in the list', () => {
		expect(slugs(runningOrder(list, 'nope'))).toEqual(slugs(runningOrder(list)));
	});

	it('does not mutate its input', () => {
		const before = slugs(list);
		runningOrder(list, 'deep');
		expect(slugs(list)).toEqual(before);
	});
});

describe('PINNED', () => {
	it('names a piece in the catalog, which opens the run', () => {
		expect(slugs(products)).toContain(PINNED);
		expect(runningOrder(products, PINNED)[0].slug).toBe(PINNED);
	});
});

describe('oneLine', () => {
	it('joins the printed lines with spaces', () => {
		expect(oneLine({ phrase: 'git pull\n--rebase' })).toBe('git pull --rebase');
	});

	it('prefers `line` when the print breaks mid-token', () => {
		expect(oneLine({ phrase: '--a\n-b', line: '--a-b' })).toBe('--a-b');
	});

	it('reads the pinned flag as typed, in captions and in the order message', () => {
		const flag = products.find((p) => p.slug === PINNED);
		expect(flag.phrase).toBe('--dangerously\n-skip\n-permissions');
		expect(oneLine(flag)).toBe('--dangerously-skip-permissions');
		expect(decodeURIComponent(orderUrl(flag))).toContain('“--dangerously-skip-permissions”');
	});
});
