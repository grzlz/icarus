// Link-preview card (og:image) for WhatsApp/Slack/X/etc: 1200×630, the
// masthead headline beside the flagship tee, on the bone page background.
// Rendered from inline HTML with Playwright so it stays in brand type.
// Usage: node scripts/og-image.mjs   → static/og.jpg
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const dataUri = (path, mime) =>
	`data:${mime};base64,${readFileSync(new URL(`../static/${path}`, import.meta.url)).toString('base64')}`;

const tee = dataUri('turntables/estampado-gpi-a-un-gpu.webp', 'image/webp');
const logo = dataUri('logo.png', 'image/png');

const html = `<!doctype html>
<html><head>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@300;400&display=swap" rel="stylesheet">
<style>
	* { margin: 0; box-sizing: border-box; }
	body { width: 1200px; height: 630px; background: oklch(0.985 0.006 85); color: oklch(0.15 0.01 250);
		font-family: 'Red Hat Display', sans-serif; display: flex; align-items: center; overflow: hidden; }
	.copy { flex: 1; padding: 0 0 0 72px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding-top: 88px; padding-bottom: 64px; }
	h1 { font-weight: 300; font-size: 76px; line-height: 1.02; letter-spacing: -0.025em; max-width: 12ch; }
	em { font-style: normal; color: #007acc; }
	.mark { display: flex; align-items: center; gap: 16px; font-weight: 300; font-size: 26px;
		letter-spacing: 0.32em; text-transform: uppercase; }
	.mark img { height: 40px; }
	.mark span.url { margin-left: auto; letter-spacing: 0.04em; text-transform: none; opacity: .55; padding-right: 8px; }
	.tee { width: 540px; height: 630px; object-fit: cover; flex: none; }
</style></head>
<body>
	<div class="copy">
		<h1>Playeras, hoodies y tote bags para quienes viven en la <em>terminal</em></h1>
		<div class="mark"><img src="${logo}" alt=""><span>Icarus</span><span class="url">icarus.mx</span></div>
	</div>
	<img class="tee" src="${tee}" alt="">
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const out = new URL('../static/og.jpg', import.meta.url).pathname;
await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
await browser.close();
console.log(`saved ${out}`);
