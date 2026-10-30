// Writes a 512px copy of every mockup (static/shirts/<slug>.webp →
// static/shirts/sm/<slug>.webp) for grid cards on phones, which are ~170px
// wide and were pulling the full 1024px file. Skips thumbs that already exist;
// pass --force to redo them all. Run after generate-shirt-images.mjs.
//
//   node scripts/shirt-thumbs.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'static/shirts');
const outDir = join(srcDir, 'sm');
const force = process.argv.includes('--force');
mkdirSync(outDir, { recursive: true });

const files = readdirSync(srcDir)
	.filter((f) => f.endsWith('.webp'))
	.filter((f) => force || !existsSync(join(outDir, f)));
if (!files.length) {
	console.log('Thumbs up to date.');
	process.exit(0);
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of files) {
	const src = `data:image/webp;base64,${readFileSync(join(srcDir, f)).toString('base64')}`;
	const out = await page.evaluate(async (src) => {
		const img = new Image();
		img.src = src;
		await img.decode();
		const c = document.createElement('canvas');
		c.width = c.height = 512;
		const ctx = c.getContext('2d');
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(img, 0, 0, 512, 512);
		return c.toDataURL('image/webp', 0.8);
	}, src);
	const buf = Buffer.from(out.replace(/^data:image\/webp;base64,/, ''), 'base64');
	writeFileSync(join(outDir, f), buf);
	console.log(`${f}  ${Math.round(buf.length / 1024)} KB`);
}
await browser.close();
