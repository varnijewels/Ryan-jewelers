import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { catalogNavigation } from '../src/lib/theme/ryans-jewels/catalog-navigation.js'
import { categoryBanners, listingBannerForUrl } from '../src/lib/theme/ryans-jewels/listing-content.js'

describe('Category-specific listing banners', () => {
	it('covers all main categories and all 33 subcategories with relevant copy and lifestyle images', () => {
		let childCount = 0
		for (const category of catalogNavigation) {
			const main = listingBannerForUrl(new URL(category.href, 'https://test'))
			expect(main.title).toBe(category.name)
			expect(main.family).toBe(category.name)
			expect(existsSync('static' + main.image)).toBe(true)
			for (const child of category.children) {
				const banner = listingBannerForUrl(new URL(child.href, 'https://test'))
				expect(banner.family, child.name).toBe(category.name)
				expect(banner.copy, child.name).not.toBe(main.copy)
				expect(banner.copy.length).toBeGreaterThan(50)
				expect(banner.color).toBe(main.color)
				expect(banner.image).not.toContain('classic-round-solitaire')
				expect(existsSync('static' + banner.image)).toBe(true)
				childCount++
			}
		}
		expect(childCount).toBe(33)
		expect(new Set(Object.values(categoryBanners).map(banner => banner.image)).size).toBe(5)
	})

	it('resolves the cluster-and-circle category regardless of filter and category ordering', () => {
		const banner = listingBannerForUrl(new URL('https://test/products?categories=women-cluster-circle-earrings,cluster-circle-earrings&uiMaterial=Rose%20Gold&sort=price:asc'))
		expect(banner.title).toBe('Cluster & Circle Earrings')
		expect(banner.family).toBe('Earrings')
		expect(banner.image).toBe(categoryBanners.Earrings.image)
		expect(banner.copy).toContain('circle and cluster earrings')
	})

	it('uses the same treatment for category routes and preserves specialized search-based styles', () => {
		const canonical = listingBannerForUrl(new URL('https://test/products?categories=engagement&search=Wedding+Bands'))
		const alias = listingBannerForUrl(new URL('https://test/categories/engagement?type=wedding-bands&uiKarat=14K'))
		expect(alias).toEqual(canonical)
		expect(alias.title).toBe('Wedding Bands')
		expect(alias.image).toContain('split-shank-eternity')
		expect(listingBannerForUrl(new URL('https://test/categories/earrings')).family).toBe('Earrings')
	})

	it('keeps the generic jewelry view distinct and uses category metadata for unlisted styles', () => {
		const generic = listingBannerForUrl(new URL('https://test/products'))
		expect(generic.title).toBe('All jewelry')
		expect(generic.eyebrow).toBe('The Ryan jewelry edit')
		const fallback = listingBannerForUrl(new URL('https://test/products?categories=new-earrings'), 'New Earrings')
		expect(fallback.title).toBe('New Earrings')
		expect(fallback.image).toBe(categoryBanners.Earrings.image)
	})
})
