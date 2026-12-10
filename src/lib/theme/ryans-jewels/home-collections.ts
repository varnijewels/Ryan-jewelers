import { filterProductsByCategory, interleaveProductCategories, withoutDemoProducts } from './product-filters.js'

export function productDesignKey(product: any) {
	return String(product.sku || '').match(/^RJ-[A-Z]-[A-Z0-9]+/i)?.[0] || product.groupedSku || product.slug || product.id
}

export function homeCollections(products: any[] = []) {
	const designs = new Map<string, any>()
	for (const product of withoutDemoProducts(products)) {
		const key = productDesignKey(product)
		if (key && !designs.has(key)) designs.set(key, product)
	}
	const catalog = interleaveProductCategories([...designs.values()])
	// shortcut: sales sections use catalog popularity until a dedicated sales ranking feed is available.
	const ranked = interleaveProductCategories([...catalog].sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0)))
	const newest = [...catalog].sort((a, b) => (Date.parse(b.createdAt || b.updatedAt) || 0) - (Date.parse(a.createdAt || a.updatedAt) || 0))
	return {
		rings: filterProductsByCategory(catalog, 'Rings').slice(0, 12),
		earrings: filterProductsByCategory(catalog, 'Earrings').slice(0, 12),
		pendants: filterProductsByCategory(catalog, 'Pendants').slice(0, 12),
		watches: filterProductsByCategory(catalog, 'Watches').slice(0, 12),
		bestSellers: ranked.slice(0, 12),
		topSelling: ranked.slice(12, 24),
		trending: interleaveProductCategories(newest).slice(0, 12)
	}
}
