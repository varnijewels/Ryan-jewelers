import { z } from 'zod'

export const styles = [
	{ name: 'Classic', detail: 'A clean, softly rounded band', group: 'simple' },
	{ name: 'Cathedral', detail: 'Raised shoulders frame the centre', group: 'simple' },
	{ name: 'Twist', detail: 'Two interwoven lines', group: 'statement' },
	{ name: 'Split shank', detail: 'An open, sculptural silhouette', group: 'statement' },
	{ name: 'Double band', detail: 'Two bands, a little more presence', group: 'statement' },
	{ name: 'Pinched', detail: 'A fine taper towards the diamond', group: 'simple' },
]
export const sides = [{ name: 'Plain' }, { name: 'Pavé' }, { name: 'Prong' }, { name: 'Channel' }]
export const crowns = [{ name: 'Solitaire' }, { name: 'Hidden halo' }, { name: 'Halo' }]
export const shapes = ['Round', 'Oval', 'Emerald', 'Radiant', 'Pear', 'Princess', 'Cushion', 'Marquise', 'Heart'] as const
export const carats = ['0.50', '0.75', '1.00', '1.50', '2.00', '3.00'].map(size => ({ size }))
export const metals = ['White gold', 'Yellow gold', 'Rose gold'] as const
export const sizes = Array.from({ length: 21 }, (_, index) => String(3 + index * .5))
export const colours = ['D', 'E', 'F', 'G', 'H', 'I', 'J'] as const
export const clarities = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'I1'] as const
export const cuts = ['Excellent', 'Very good', 'Good'] as const
const optionalNumber = (max: number) => z.number().finite().min(0).max(max).nullable().default(null)
const catalogueRingSchema = z.object({
	id: z.string().min(1).max(120), slug: z.string().regex(/^[a-zA-Z0-9][\w-]{0,220}$/), title: z.string().min(1).max(500),
	sku: z.string().max(160), variantId: z.string().max(120), image: z.string().max(1500).refine(value => !value || value.startsWith('/ryans-jewels/') || /^https:\/\//.test(value)),
	metal: z.string().max(80), purity: z.string().max(40), size: z.string().max(30), shape: z.string().max(60), originalDiamond: z.string().max(250),
})
const designSchema = z.object({
	style: z.number().int().min(0).max(styles.length - 1), side: z.number().int().min(0).max(sides.length - 1), crown: z.number().int().min(0).max(crowns.length - 1),
	shape: z.enum(shapes), carat: z.number().int().min(0).max(carats.length - 1), requestedCarat: z.number().finite().min(.1).max(20).optional(),
	metal: z.enum(metals), purity: z.enum(['14K', '18K']), size: z.string().refine(value => sizes.includes(value)), engraving: z.string().max(18),
	origin: z.enum(['Lab grown', 'Natural']), colour: z.enum([...colours, 'D–F', 'G–H', 'I–J']), clarity: z.enum([...clarities, 'VVS1–VVS2', 'VS1–VS2', 'SI1–SI2']), cut: z.enum(cuts),
	fluorescence: z.enum(['None', 'Faint', 'Medium', 'Strong']).default('None'), certification: z.enum(['Any', 'IGI', 'GIA']).default('Any'),
	polish: z.enum(['Any', ...cuts]).default('Any'), symmetry: z.enum(['Any', ...cuts]).default('Any'),
	budgetMin: optionalNumber(1000000), budgetMax: optionalNumber(1000000),
	tableMin: optionalNumber(100), tableMax: optionalNumber(100), depthMin: optionalNumber(100), depthMax: optionalNumber(100), ratioMin: optionalNumber(5), ratioMax: optionalNumber(5),
	catalogueRing: catalogueRingSchema.optional(),
}).refine(value => (['budget', 'table', 'depth', 'ratio'] as const).every(key => {
	const min = value[`${key}Min`], max = value[`${key}Max`]
	return min === null || max === null || min <= max
}), 'Minimum must not exceed maximum')
export type RingDesign = z.infer<typeof designSchema>
export const defaults = designSchema.parse({ style: 0, side: 0, crown: 0, shape: 'Round', carat: 2, metal: 'White gold', purity: '14K', size: '6', engraving: '', origin: 'Lab grown', colour: 'G', clarity: 'VS1', cut: 'Excellent' })
export const draftKey = 'ryan-ring-studio-v2'
export const draftSchema = z.object({ design: designSchema, stage: z.number().int().min(0).max(2), settingChosen: z.boolean(), diamondChosen: z.boolean() }).refine(value => value.stage !== 2 || value.settingChosen && value.diamondChosen)
export function readDesign(value: unknown): RingDesign | null { const parsed = designSchema.safeParse(value); return parsed.success ? parsed.data : null }
export function designFromUrl(params: URLSearchParams): RingDesign {
	const encoded = params.get('design')
	if (encoded && encoded.length <= 6000) {
		try { const design = readDesign(JSON.parse(encoded)); if (design) return design } catch { /* Invalid links use the normal entry point. */ }
	}
	return { ...defaults, shape: shapes.find(value => value === params.get('shape')) ?? defaults.shape, origin: params.get('origin') === 'natural' ? 'Natural' : defaults.origin }
}
export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
export const diamondCarat = (design: RingDesign) => design.requestedCarat?.toFixed(2) ?? carats[design.carat].size
export const styleImage = (index: number) => `/ryans-jewels/ring-builder/options/realistic/${styles[index].name.toLowerCase().replaceAll(' ', '-')}.webp`
export const shapeImage = (shape: string) => `/ryans-jewels/shapes/real/${shape.toLowerCase()}.jpg`
const range = (min: number | null, max: number | null, suffix = '') => min === null && max === null ? 'Any' : `${min ?? 'Any'} – ${max ?? 'Any'}${suffix}`
export function designSummary(design: RingDesign) {
	return [
		design.catalogueRing ? { label: 'Catalogue ring', value: `${design.catalogueRing.title}${design.catalogueRing.sku ? ` · ${design.catalogueRing.sku}` : ''}`, stage: 0 } : { label: 'Setting', value: `${styles[design.style].name} · ${sides[design.side].name} · ${crowns[design.crown].name}`, stage: 0 },
		{ label: 'Metal', value: design.catalogueRing ? [design.catalogueRing.purity, design.catalogueRing.metal].filter(Boolean).join(' ') || 'As selected in the catalogue' : `${design.purity} ${design.metal.toLowerCase()}`, stage: 0 },
		{ label: 'Diamond', value: `${design.shape} · ${diamondCarat(design)} ct · ${design.origin}`, stage: 1 },
		{ label: 'Diamond preferences', value: `${design.colour} colour · ${design.clarity} clarity${design.shape === 'Round' ? ` · ${design.cut} cut` : ''}`, stage: 1 },
		{ label: 'Grading preferences', value: `${design.fluorescence} fluorescence · ${design.certification === 'Any' ? 'Any lab' : `${design.certification} preferred`} · ${design.polish} polish · ${design.symmetry} symmetry`, stage: 1 },
		...(design.tableMin !== null || design.tableMax !== null || design.depthMin !== null || design.depthMax !== null || design.ratioMin !== null || design.ratioMax !== null ? [{ label: 'Diamond proportions', value: `Table ${range(design.tableMin, design.tableMax, '%')} · Depth ${range(design.depthMin, design.depthMax, '%')} · L/W ${range(design.ratioMin, design.ratioMax)}`, stage: 1 }] : []),
		...(design.budgetMin !== null || design.budgetMax !== null ? [{ label: 'Diamond budget', value: `${design.budgetMin === null ? 'Any' : money(design.budgetMin)} – ${design.budgetMax === null ? 'Any' : money(design.budgetMax)}`, stage: 1 }] : []),
		{ label: 'Ring size', value: `US ${design.size}`, stage: 2 }, { label: 'Engraving', value: design.engraving || 'No engraving', stage: 2 },
	]
}
export const designText = (design: RingDesign) => ['RYAN JEWELERS — YOUR RING DESIGN', '', ...designSummary(design).map(item => `${item.label}: ${item.value}`), '', 'Customisation quote: Quote required', ...(design.catalogueRing ? [`Original ring: /products/${design.catalogueRing.slug}`] : []), 'Diamond grades are preferences, not a reserved or certified stone. Final design, availability and price are confirmed by Ryan Jewelers.'].join('\n')
