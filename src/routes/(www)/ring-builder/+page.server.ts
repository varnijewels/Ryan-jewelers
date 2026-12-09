import type { PageServerLoad } from './$types.js'
import { ProductService, SearchService } from '$lib/core/services/index.js'
import { catalogueRingFromProduct, isCatalogueRing } from '$lib/theme/ryans-jewels/ring-builder-catalog.js'
import { designFromUrl } from '$lib/theme/ryans-jewels/ring-builder-model.js'

export const load: PageServerLoad = async ({ fetch, url }) => {
	const sharedRing = designFromUrl(url.searchParams).catalogueRing
	const requested = url.searchParams.get('product') || sharedRing?.slug || ''
	const slug = /^[a-zA-Z0-9][\w-]{0,220}$/.test(requested) ? requested : ''
	const page = Math.max(1, Math.min(9999, Math.floor(Number(url.searchParams.get('ringPage')) || 1)))
	const query = new URL('/products', url)
	query.search = new URLSearchParams({ categories: 'rings', page: String(page), search: (url.searchParams.get('ringSearch') || '').slice(0, 120) }).toString()
	const [catalogue, selected] = await Promise.allSettled([
		new SearchService(fetch).searchWithUrl(query),
		slug ? new ProductService(fetch).getOne(slug) : Promise.resolve(null),
	])
	const result = catalogue.status === 'fulfilled' ? catalogue.value : null
	const product = selected.status === 'fulfilled' && isCatalogueRing(selected.value) ? selected.value : null
	const variant = product?.variants?.find((item: any) => item.id === (url.searchParams.get('variant') || sharedRing?.variantId))
	return { catalogue: {
		rings: Array.isArray(result?.data) ? result.data.filter(isCatalogueRing) : [],
		count: result?.count || 0, totalPages: result?.totalPages || 0, page,
		error: !result ? 'We could not load the ring catalogue. Please try again.' : '',
		selectedRing: product ? catalogueRingFromProduct(product, variant) : null,
		selectionError: requested && !product ? 'This ring could not be loaded. Please select it again from the catalogue.' : '',
	} }
}
