import sharp from 'sharp'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const jobs = []
const hero = 'static/ryans-jewels/home/christmas'
for (const name of [
	'christmas-gifting-white-gold-v2.webp', 'christmas-gifting-white-gold-mobile-v2.webp',
	'christmas-ring-white-gold-v3.webp', 'christmas-ring-white-gold-mobile-v3.webp',
	'christmas-pendant-white-gold-v1.webp', 'christmas-pendant-white-gold-mobile-v1.webp'
]) jobs.push({ source: join(hero, name), widths: [null] })
for (const name of await readdir(join(hero, 'red-velvet-edit-v2'))) {
	if (name.endsWith('.webp')) jobs.push({ source: join(hero, 'red-velvet-edit-v2', name), widths: [null] })
}
const categories = 'static/ryans-jewels/home/categories/christmas-v1'
for (const name of await readdir(categories)) {
	if (/^(halo|studs|pendant|bracelet|necklace|solitaire|cluster)-(cover|model)\.webp$/.test(name)) jobs.push({ source: join(categories, name), widths: [480, 800] })
}
for (const name of ['round', 'oval', 'radiant', 'pear', 'cushion', 'emerald', 'princess', 'asscher', 'marquise', 'heart']) {
	jobs.push({ source: 'static/ryans-jewels/shapes/real/' + name + '.jpg', widths: [160, 320] })
}
const report = []
for (const { source, widths } of jobs) {
	for (const width of widths) {
		const output = source.slice(0, -extname(source).length) + (width ? '-' + width : '') + '.avif'
		let image = sharp(source)
		if (width) image = image.resize({ width, withoutEnlargement: true })
		await image.avif({ quality: source.startsWith(hero + '/') ? 55 : 65, effort: 4 }).toFile(output)
		const metadata = await sharp(output).metadata()
		if (!metadata.width || !metadata.height) throw new Error('Invalid optimized image: ' + output)
		report.push({ source, output, width: metadata.width, height: metadata.height, originalBytes: (await stat(source)).size, bytes: (await stat(output)).size })
	}
}
await mkdir('output/performance-2026-12-30', { recursive: true })
await writeFile('output/performance-2026-12-30/image-optimization.json', JSON.stringify(report, null, 2))
console.log('Generated ' + report.length + ' AVIF variants; originals preserved.')
