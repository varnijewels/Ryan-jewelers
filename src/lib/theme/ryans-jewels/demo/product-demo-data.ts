const media = 'https://media.jewelwesell.com/ryan/v1/rings/RJ-R-3450/RJ-R-3450-'
export const demoDiamondShapes = ['Round', 'Oval', 'Emerald', 'Pear', 'Princess', 'Cushion', 'Radiant', 'Asscher', 'Marquise', 'Heart', 'Baguette', 'Trillion']
export const demoRingStyles = ['Solitaire', 'Halo', 'Hidden Halo', 'Three Stone', 'Pavé', 'Cathedral', 'Split Shank', 'Vintage', 'Bezel', 'Tension']
export const demoOptions = [
	{ id: 'metal', title: 'Metal Color', values: ['Yellow Gold', 'White Gold', 'Rose Gold', 'Platinum', 'Sterling Silver'] },
	{ id: 'purity', title: 'Metal Stamp', values: ['14K', '18K', '22K'] },
	{ id: 'style', title: 'Ring Style', values: demoRingStyles },
	{ id: 'carat', title: 'Carat Weight', values: Array.from({ length: 10 }, (_, index) => `${((index + 1) / 2).toFixed(2)} ct`) },
	{ id: 'size', title: 'Ring Size', values: Array.from({ length: 21 }, (_, index) => String(3 + index / 2)) },
	{ id: 'shape', title: 'Diamond Shape', values: demoDiamondShapes },
	{ id: 'stone', title: 'Stone Type', values: ['Lab-grown Diamond', 'Natural Diamond', 'Moissanite'] }
]
export const demoDefaults: Record<string, string> = { metal: 'Yellow Gold', purity: '14K', style: 'Three Stone', carat: '3.00 ct', size: '7', shape: 'Emerald', stone: 'Lab-grown Diamond' }
export const demoPhoto = (metal: string) => metal === 'Yellow Gold' ? '/ryans-jewels/home/campaign/rj-r-3450-yg-catalog-v1.webp' : `${media}${metal === 'Rose Gold' ? 'RG' : 'WG'}-main.webp`
export const demoShapeImage = (shape: string) => ['Asscher', 'Baguette', 'Trillion'].includes(shape) ? `/ryans-jewels/demo/${shape.toLowerCase()}.svg` : shape === 'Heart' ? '/ryans-jewels/product/customizer/heart.svg' : `/ryans-jewels/diamonds/${shape.toLowerCase()}.jpg`

export function createDemoVariant(values: Record<string, string>) {
	const price = Math.round(1280 + (Number.parseFloat(values.carat) - 1) * 850 + (values.purity === '18K' ? 210 : values.purity === '22K' ? 440 : 0) + (values.stone === 'Natural Diamond' ? 2100 : 0) + (values.metal === 'Platinum' ? 400 : values.metal === 'Sterling Silver' ? -400 : 0))
	return {
		id: 'demo-' + demoOptions.map(option => option.values.indexOf(values[option.id])).join('-'), title: demoOptions.map(option => values[option.id]).join(' · '), price, mrp: price + 300, stock: 9, manageInventory: true,
		thumbnail: demoPhoto(values.metal), images: [demoPhoto(values.metal), ...['Yellow Gold', 'White Gold', 'Rose Gold'].filter(metal => demoPhoto(metal) !== demoPhoto(values.metal)).map(demoPhoto)].join(','),
		options: demoOptions.map(option => ({ optionId: option.id, value: values[option.id] })),
		attributes: [...demoOptions.map(option => ({ name: option.title, value: values[option.id] })), { name: 'Metal Type', value: `${values.purity} ${values.metal.endsWith('Gold') ? 'Gold' : values.metal}` }, { name: 'Diamond Quality', value: 'F–G colour · VS clarity (sample)' }, { name: 'Diamond Setting', value: values.style }, { name: 'Certification', value: 'Sample grading report · DEMO-CERTIFICATE' }, { name: 'SKU', value: 'RYAN-DEMO-3450' }, { name: 'Finish', value: 'High polish' }, { name: 'Approx. Metal Weight', value: '3.8 g (sample)' }]
	}
}
export function demoProductOptions(values: Record<string, string>) {
	return demoOptions.map(option => ({ ...option, values: (option.id === 'purity' && !values.metal.endsWith('Gold') ? [values.metal === 'Platinum' ? '950' : '925'] : option.values).map(value => ({ value })) }))
}
export function createDemoProduct() {
	const variant = createDemoVariant(demoDefaults)
	return {
		id: 'ryan-product-demo', slug: 'demo', title: 'The Ryan Three-Stone Diamond Ring', subtitle: 'A personal classic, made yours.', price: variant.price, mrp: variant.mrp, thumbnail: variant.thumbnail, images: variant.images,
		manageInventory: true, stock: 9, weight: 3.8, weightUnit: 'g', width: 2.2, height: 6.5, len: 8, dimensionUnit: 'mm', category: { name: 'Engagement Rings' }, categoryHierarchy: [{ name: 'Rings', slug: 'categories/rings' }],
		description: '<p>Explore a complete sample ring with metals, purity, ring styles, diamond shapes, stone types and carat sizes together on one page.</p><p>Photography shows an illustrative three-stone setting. All prices, stock, grading details and reviews are sample data. This page is separate from the live catalogue.</p>',
		options: demoProductOptions(demoDefaults), variants: [variant], attributes: variant.attributes,
		ratings: [{ id: 'sample-1', name: 'Sample reviewer A', rating: 5, review: 'Sample review: the detail and finish are beautifully presented.', createdAt: '2026-12-01T10:00:00Z' }, { id: 'sample-2', name: 'Sample reviewer B', rating: 4, review: 'Sample review: comparing the gold colours made the choice easier.', createdAt: '2026-12-02T10:00:00Z' }, { id: 'sample-3', name: 'Sample reviewer C', rating: 5, review: 'Sample review: a lovely setting for a personal design.', createdAt: '2026-12-03T10:00:00Z' }], reviewCount: 3
	}
}

const styleImages: Record<string, string> = {
	'Solitaire': '/ryans-jewels/ring-builder/options/realistic/classic.webp',
	'Halo': '/ryans-jewels/ring-builder/halo.webp',
	'Hidden Halo': '/ryans-jewels/ring-builder/options/crown-hidden-halo.webp',
	'Three Stone': '/ryans-jewels/home/campaign/rj-r-3450-yg-catalog-v1.webp',
	'Cathedral': '/ryans-jewels/ring-builder/options/realistic/cathedral.webp',
	'Split Shank': '/ryans-jewels/ring-builder/options/realistic/split-shank.webp',
	'Pavé': '/ryans-jewels/demo/pave-style.svg',
	'Vintage': '/ryans-jewels/demo/vintage-style.svg',
	'Bezel': '/ryans-jewels/demo/bezel-style.svg',
	'Tension': '/ryans-jewels/demo/tension-style.svg',
}
export const demoStyleImage = (style: string) => styleImages[style]
