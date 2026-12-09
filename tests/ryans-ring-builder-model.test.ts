import { describe, expect, it } from 'vitest'
import { defaults, designFromUrl, designText, diamondCarat, draftSchema, readDesign } from '../src/lib/theme/ryans-jewels/ring-builder-model.js'
import { catalogueRingFromProduct } from '../src/lib/theme/ryans-jewels/ring-builder-catalog.js'

describe('Ring design state', () => {
	it('restores a shared design and rejects invalid or oversized data', () => {
		const design = { ...defaults, style: 2, shape: 'Emerald' as const, metal: 'Rose gold' as const, engraving: 'ALWAYS' }
		expect(designFromUrl(new URLSearchParams({ design: JSON.stringify(design) }))).toEqual(design)
		for (const invalid of ['{bad json', JSON.stringify({ ...design, style: 99 }), 'x'.repeat(6001)]) expect(designFromUrl(new URLSearchParams({ design: invalid }))).toEqual(defaults)
		expect(designFromUrl(new URLSearchParams({ shape: 'Oval', origin: 'natural' }))).toMatchObject({ shape: 'Oval', origin: 'Natural' })
		expect(designFromUrl(new URLSearchParams({ shape: '<script>' }))).toEqual(defaults)
	})
	it('validates selections, optional numeric ranges and completed drafts', () => {
		for (const invalid of [{ style: -1 }, { style: 1.5 }, { crown: 3 }, { side: 4 }, { carat: 6 }, { metal: 'Steel' }, { size: '6.1' }, { engraving: 'x'.repeat(19) }, { colour: 'Z' }, { origin: 'synthetic' }, { budgetMin: -1 }, { budgetMin: 2500, budgetMax: 1000 }, { tableMin: 101 }, { depthMin: 60, depthMax: 50 }, { requestedCarat: 0 }, { requestedCarat: Infinity }, { ratioMax: 6 }]) expect(readDesign({ ...defaults, ...invalid })).toBeNull()
		expect(readDesign({ ...defaults, engraving: 'x'.repeat(18) })).not.toBeNull()
		const draft = { design: defaults, stage: 2, settingChosen: true, diamondChosen: false }
		expect(draftSchema.safeParse(draft).success).toBe(false)
		expect(draftSchema.safeParse({ ...draft, diamondChosen: true }).success).toBe(true)
	})
	it('exports every requested grade, exact weight and budget without a fictional selling price', () => {
		const design = { ...defaults, style: 2, side: 1, carat: 4, requestedCarat: 1.76, purity: '18K' as const, metal: 'Rose gold' as const, size: '7.5', engraving: 'FOREVER', budgetMax: 2500, tableMin: 54, tableMax: 60, certification: 'IGI' as const }
		expect(diamondCarat(design)).toBe('1.76')
		const text = designText(design)
		for (const value of ['Twist · Pavé · Solitaire', '18K rose gold', 'US 7.5', 'FOREVER', 'G colour', 'VS1 clarity', 'Excellent cut', 'Quote required', 'Any – $2,500', 'Table 54 – 60%', 'IGI preferred']) expect(text).toContain(value)
		expect(text).toContain('\nDiamond:')
		expect(text).not.toContain('Illustrative estimate')
		expect(designText({ ...design, shape: 'Oval' })).not.toContain('Excellent cut')
	})
	it('keeps catalogue metal, purity and variant identity in array and flat search data', () => {
		const product = { id: 'ring-1', slug: 'yellow-gold-ring', title: 'Diamond Ring', sku: 'RJ-R-1', variants: [{ id: 'variant-1', sku: 'RJ-R-1-10K' }], 'attributes.Metal_Type': ['Yellow Gold'], 'attributes.Metal_Stamp': ['10K'], 'attributes.Center_Stone_Shape': ['Oval'] }
		expect(catalogueRingFromProduct(product)).toMatchObject({ id: 'ring-1', variantId: 'variant-1', sku: 'RJ-R-1-10K', metal: 'Yellow Gold', purity: '10K', shape: 'Oval' })
		expect(catalogueRingFromProduct({ ...product, attributes: [{ name: 'Metal Type', value: 'Rose Gold' }] })?.metal).toBe('Rose Gold')
		expect(catalogueRingFromProduct({ ...product, slug: '', title: 'Pendant', sku: 'RJ-P-1' })).toBeNull()
	})
	it('rejects unsafe catalogue images and accepts earlier saved preference groups', () => {
		const ring = { id: '1', slug: 'ring', title: 'Ring', sku: '', variantId: '', image: 'javascript:alert(1)', metal: '', purity: '', size: '', shape: '', originalDiamond: '' }
		expect(readDesign({ ...defaults, catalogueRing: ring })).toBeNull()
		expect(readDesign({ ...defaults, colour: 'G–H', clarity: 'VS1–VS2' })).not.toBeNull()
	})
})
