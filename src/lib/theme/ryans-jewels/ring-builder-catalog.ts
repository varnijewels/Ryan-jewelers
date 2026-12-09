import { listingImage, productAttributeValue, productImages } from './product-details.logic.js'

export function isCatalogueRing(product: any) {
	const categories = [product?.category, ...(product?.categories || []).map((item: any) => item.category || item), ...(product?.categoryHierarchy || [])]
	return !!product?.slug && (/^RJ-R-/i.test(product.sku || '') || /\brings?\b/i.test(product.title || product.name || '') || categories.some((item: any) => /\brings?\b/i.test(item?.name || '')))
}

export function catalogueRingFromProduct(product: any, variant?: any) {
	if (!product?.id || !isCatalogueRing(product)) return null
	variant ||= product.variants?.[0]
	const flatAttributes = Object.entries(product).filter(([key]) => key.startsWith('attributes.')).map(([name, value]) => ({ name: name.slice(11).replaceAll('_', ' '), value: Array.isArray(value) ? value[0] : value }))
	const attributes = [...(Array.isArray(variant?.attributes) ? variant.attributes : []), ...(Array.isArray(product.attributes) ? product.attributes : []), ...flatAttributes]
	const attribute = (pattern: RegExp) => productAttributeValue(attributes, pattern)
	const option = (pattern: RegExp) => String((variant?.options || []).find((value: any) => pattern.test((product.options || []).find((item: any) => item.id === value.optionId)?.title || value.title || ''))?.value || '')
	const images = productImages(product, variant)
	return {
		id: String(product.id), slug: String(product.slug), title: String(product.title || product.name || 'Ring'),
		sku: String(variant?.sku || product.sku || ''), variantId: String(variant?.id || ''),
		image: listingImage(String(images[0] || product.thumbnail || '')),
		metal: option(/metal.*(type|colou?r)/i) || attribute(/metal.*(type|colou?r)/i),
		purity: option(/stamp|purity|karat/i) || attribute(/metal.*stamp|purity|karat/i),
		size: option(/ring.*size|^size$/i) || attribute(/ring.*size|^size$/i),
		shape: attribute(/center.*shape/i) || attribute(/(?:diamond|stone).*shape/i),
		originalDiamond: [attribute(/center.*(?:ctw|weight)/i), attribute(/diamond.*colou?r/i), attribute(/diamond.*clarity/i)].filter(Boolean).join(' · '),
	}
}
