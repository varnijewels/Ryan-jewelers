import { describe, expect, it } from 'vitest'
import { homeCollections } from '../src/lib/theme/ryans-jewels/home-collections.js'

const products = ['Ring', 'Earrings', 'Pendant', 'Watch'].flatMap((type, category) => Array.from({length: 12}, (_, index) => ({ id: `${category}-${index}`, slug: `${type}-${index}`, title: `Diamond ${type} ${index}`, sku: `RJ-${['R','E','P','W'][category]}-${index}-WG-14K`, popularity: 12-index, createdAt: `2026-11-${String(index+1).padStart(2,'0')}` })))

describe('Homepage collection merchandising', () => {
	it('fills every requested collection from real category products', () => {
		const rows=homeCollections(products)
		for(const key of ['rings','earrings','pendants','watches','bestSellers','topSelling','trending'] as const) {
			expect(rows[key]).toHaveLength(12)
			expect(rows[key].every(product => products.includes(product))).toBe(true)
		}
		expect(rows.rings.every(product => product.title.includes('Ring'))).toBe(true)
		expect(rows.earrings.every(product => product.title.includes('Earrings'))).toBe(true)
		expect(rows.pendants.every(product => product.title.includes('Pendant'))).toBe(true)
		expect(rows.watches.every(product => product.title.includes('Watch'))).toBe(true)
	})
	it('shows one card per design while its card retains all metal choices', () => {
		const variant={...products[0],id:'yellow',slug:'yellow-ring',sku:'RJ-R-0-YG-10K'}
		expect(homeCollections([products[0],variant]).rings).toEqual([products[0]])
	})
	it('keeps the best seller and top selling edits distinct and the newest designs first', () => {
		const before=[...products]; const rows=homeCollections(products)
		expect(rows.topSelling.some(product=>rows.bestSellers.includes(product))).toBe(false)
		expect(rows.bestSellers[0].popularity).toBe(12)
		expect(rows.trending[0].createdAt).toBe('2026-11-12')
		expect(products).toEqual(before)
	})
	it('renders empty collections honestly and excludes verified demo entries', () => {
		const rows=homeCollections([{id:'demo',title:'Ring',sku:'DMY-RING-1'}])
		expect(Object.values(rows).every(products=>products.length===0)).toBe(true)
	})
})
