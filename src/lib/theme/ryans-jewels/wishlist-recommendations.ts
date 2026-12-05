import { meilisearchService, productService } from '$lib/core/services/index.js'
import { catalogNavigation } from './catalog-navigation.js'
import { filterProductsByCategory, withoutDemoProducts } from './product-filters.js'
import { productDesignKey } from './home-collections.js'

export async function wishlistRecommendations(items: any[]) {
    const queries = new Map<string, { categoryId?: string; categories?: string; query?: string }>()
    const excluded = new Set(items.flatMap(item => [item.productId, productDesignKey(item.product || item)]).filter(Boolean))
    for (const item of items) {
        const product = item.product || item
        const family = catalogNavigation.find(category => filterProductsByCategory([product], category.name).length)
        if (family) {
            const url = new URL(family.href, 'https://ryan.local')
            queries.set(family.name, { categories: url.searchParams.get('categories') || undefined, query: url.searchParams.get('search') || undefined })
        } else if (product.categoryId || product.category?.id) {
            const categoryId = product.categoryId || product.category.id
            queries.set(categoryId, { categoryId })
        }
    }
    if (!queries.size) return []
    const buckets = await Promise.all([...queries.values()].map(async query => {
        const designs = new Map<string, any>()
        for (let page = 1; designs.size < 10; page++) {
            const response = query.categoryId
                ? await productService.listRelatedProducts({ page, categoryId: query.categoryId })
                : await meilisearchService.search({ ...query, page, sort: 'createdAt:desc' })
            const data = query.categoryId ? response?.data : response?.hits
            if (!Array.isArray(data)) throw new Error('Unable to load related pieces. Please try again.')
            for (const product of withoutDemoProducts(data)) {
                const key = productDesignKey(product)
                if (product.id && product.slug && !excluded.has(product.id) && !excluded.has(key) && !designs.has(key)) designs.set(key, product)
            }
            if (!data.length || page >= (Number(response.totalPages) || 1)) break
        }
        return [...designs.values()]
    }))
    const products: any[] = [], seen = new Set<string>()
    for (let index = 0; index < Math.max(0, ...buckets.map(bucket => bucket.length)); index++) {
        for (const bucket of buckets) {
            const product = bucket[index]
            if (!product) continue
            const key = productDesignKey(product)
            if (!seen.has(key)) { products.push(product); seen.add(key) }
        }
        if (products.length >= 10) break
    }
    return products.slice(0, 10)
}
