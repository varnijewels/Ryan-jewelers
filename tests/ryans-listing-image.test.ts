import { describe, expect, it } from 'vitest'
import { listingImage } from '../src/lib/theme/ryans-jewels/product-details.logic.js'

describe('responsive catalog images', () => {
	it('requests the selected width from the existing image provider', () => {
		const source = 'https://media.jewelwesell.com/ryan/ring.webp'
		expect(listingImage(source)).toBe('https://media.jewelwesell.com/cdn-cgi/image/width=800,format=auto/ryan/ring.webp')
		for (const width of [320, 480, 800]) expect(listingImage(source, width)).toContain(`/width=${width},format=auto/`)
	})
	it('keeps explicit provider transformations intact', () => {
		const source = 'https://media.jewelwesell.com/cdn-cgi/image/width=400,height=400,fit=cover/items/ring.webp'
		expect(listingImage(source)).toBe(source)
		expect(listingImage(source, 320)).toBe(source)
	})
	it('preserves local images and other providers', () => {
		for (const source of ['', '/ring.webp', 'https://example.com/ring.webp']) expect(listingImage(source, 320)).toBe(source)
	})
})
