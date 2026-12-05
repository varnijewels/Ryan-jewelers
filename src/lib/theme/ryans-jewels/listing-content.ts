import { catalogNavigation } from './catalog-navigation.js'
import { realCatalogUrl } from './product-filters.js'

const sortedCategories = (value: string | null) => (value || '').split(',').filter(Boolean).sort().join(',')
export function mainCategoryForUrl(url: URL) {
	const alias = url.pathname.match(/^\/categories\/(rings|earrings|pendants|bracelets|necklaces)\/?$/)?.[1]
	if (alias) return catalogNavigation.find((item) => item.name.toLowerCase() === alias)
	const normalized = realCatalogUrl(url)
	return catalogNavigation.find((item) => {
		const target = new URL(item.href, url.origin)
		const categories = target.searchParams.get('categories')
		if (categories) return sortedCategories(normalized.searchParams.get('categories')) === sortedCategories(categories)
		return !normalized.searchParams.has('categories') && normalized.searchParams.get('search')?.toLowerCase() === target.searchParams.get('search')?.toLowerCase()
	})
}

export type ListingBanner = {
	family: string
	title: string
	eyebrow: string
	copy: string
	signoff: string
	image: string
	alt: string
	position: string
	mobileImage?: string
	mobilePosition?: string
	color: string
}

export const categoryBanners: Record<string, Omit<ListingBanner, 'family' | 'title'>> = {
	Rings: { image: '/ryans-jewels/home/campaign/split-shank-eternity-v2.webp', alt: 'Diamond rings worn together on the hand in soft natural light', position: '70% 49%', mobileImage: '/ryans-jewels/home/campaign/oval-halo-hand-v1.webp', mobilePosition: '50% 40%', color: '#884c3d', eyebrow: 'The ring edit', copy: 'A promise, a milestone, or a little something for yourself. Find a ring that feels like part of your story.', signoff: 'For your forever. And your everyday.' },
	Earrings: { image: '/ryans-jewels/home/campaign/solitaire-studs-model-v2.webp', alt: 'Diamond earrings worn in a natural portrait with an ivory shirt', position: '70% 40%', mobileImage: '/ryans-jewels/home/categories/christmas-v1/studs-model.webp', mobilePosition: '50% 40%', color: '#71384b', eyebrow: 'The earring edit', copy: 'From close-fitting studs to a little more movement, find the pair that finishes your look.', signoff: 'A little light, close to you.' },
	Pendants: { image: '/ryans-jewels/home/categories/christmas-v1/pendant-model.webp', alt: 'A diamond bow pendant worn on a gold chain with an ivory blouse', position: '50% 78%', color: '#355447', eyebrow: 'The pendant edit', copy: 'A favorite shape, a personal symbol, a small reminder. Choose a pendant with a meaning all its own.', signoff: 'Keep your story close.' },
	Bracelets: { image: '/ryans-jewels/home/categories/christmas-v1/bracelet-model.webp', alt: 'A diamond bracelet worn on the wrist beside textured ivory knitwear', position: '50% 40%', mobilePosition: '50% 40%', color: '#7b6039', eyebrow: 'The bracelet edit', copy: 'A quiet accent or the start of a stack. Find bracelets that move with you from one moment to the next.', signoff: 'Beautiful with every gesture.' },
	Necklaces: { image: '/ryans-jewels/home/categories/christmas-v1/necklace-model.webp', alt: 'A rose gold diamond necklace worn at the neckline of an ivory shirt', position: '50% 79%', color: '#65485b', eyebrow: 'The necklace edit', copy: 'Wear one as your signature, or find a new layer to love. Explore necklaces that make a look your own.', signoff: 'Your neckline. Your signature.' }
}

const categoryCopy: Record<string, string> = {
	'Color Stone Rings': 'A little color changes everything. Explore gemstone rings with shades and settings that speak to your personal style.',
	'Engagement Rings': 'For the question that changes everything. Explore diamond shapes and settings, and find your own way to say forever.',
	'Engagement Sets': 'Two rings, one beautiful beginning. Discover engagement sets designed to sit together and tell the same story.',
	'Eternity Bands': 'A continuous line of sparkle for a love that keeps growing. Wear an eternity band on its own or beside a favorite ring.',
	'Fancy Rings': 'Unexpected details, expressive shapes, and a little extra personality. Find a ring that makes an ordinary day feel special.',
	'Initial Rings': 'A letter can hold a whole story. Choose an initial ring that keeps a name, a memory, or a part of you close.',
	'Mens Rings': 'Considered details and a confident point of view. Explore rings for him, from everyday signatures to meaningful milestones.',
	'Religious Rings': 'Personal symbols with lasting meaning. Discover rings that reflect your faith and the things you carry with you.',
	'Solitaire Rings': 'One diamond, given room to shine. Explore solitaire rings with clean lines and a focus on the stone you love.',
	'Three Stone Rings': 'Three stones, beautifully balanced. Find a three-stone ring that brings shape, sparkle, and personal meaning together.',
	'Wedding Bands': 'For the promises you make and the life you build together. Find a wedding band that feels right, every single day.',
	'Cluster -Circle Earrings': 'Round silhouettes, beautifully gathered sparkle. Discover circle and cluster earrings that bring a little light to your everyday.',
	'Color Stone Earrings': 'A favorite shade, a fresh point of view. Explore gemstone earrings that bring color and character to your look.',
	'Fancy Earrings': 'A change of shape. A touch of movement. Find earrings with the details that make you look twice.',
	'Halo Earrings': 'A center framed in sparkle. Explore halo earrings that bring a little more light to a classic silhouette.',
	'Hoops and Huggies Earrings': 'Close-fitting huggies and easy-to-wear hoops. Find the curves you will reach for, from morning plans to evenings out.',
	'Micropave Earrings': 'Small stones, carefully gathered. Discover micropave earrings with delicate detail and a beautifully luminous finish.',
	'shapes and Symbolic Earrings': 'Shapes you love and symbols that mean something. Find earrings that feel personal, playful, and entirely yours.',
	'Studs': 'Small enough for every day. Special enough to keep. Find diamond studs that become part of your own signature.',
	'Circle Pendants': 'Simple circles, full of meaning. Discover round pendants that bring a soft line of sparkle to your neckline.',
	'Fancy Pendants': 'An unexpected shape or an intricate detail. Explore pendants that give your everyday chain a little more personality.',
	'Journey Pendants': 'A little reminder of how far you have come. Find journey pendants that mark the moments along the way.',
	'Memory Pendants': 'For a person, a place, a moment you want to keep. Discover pendants that make a memory part of every day.',
	'Religious Pendants': 'Wear a symbol of what matters to you. Explore meaningful pendants to keep close or give with love.',
	'Solitaire Pendants': 'One diamond. An effortless point of light. Discover solitaire pendants made to stand beautifully on their own.',
	'Bolo Bracelets': 'An easy fit with a distinctive finish. Explore adjustable bolo styles for a personal touch at the wrist.',
	'Fancy Bracelets': 'Expressive details and unexpected silhouettes. Discover bracelets that bring a little character to your next stack.',
	'Gemstone Bracelets': 'Bring your favorite colors to the wrist. Explore gemstone bracelets to wear alone or mix with pieces you already love.',
	'Tennis Bracelets': 'A graceful line of sparkle, all the way around. Find a tennis bracelet for meaningful occasions and everyday favorites.',
	'Fancy Necklaces': 'From subtle details to a little more presence. Discover necklaces that make the finishing touch feel personal.',
	'Gemstone Necklaces': 'Color, kept close. Explore gemstone necklaces that bring your favorite shades into the pieces you wear most.',
	'Graduate Necklaces': 'A flowing rhythm of graduated stones. Explore necklaces with a balanced silhouette and a beautiful sense of movement.',
	'Tennis Necklaces': 'A continuous line of light at the neckline. Discover tennis necklaces to wear as a statement or make your signature.'
}

const categoryTitles: Record<string, string> = {
	'Cluster -Circle Earrings': 'Cluster & Circle Earrings',
	'Hoops and Huggies Earrings': 'Hoops & Huggies',
	'shapes and Symbolic Earrings': 'Symbolic Earrings',
	'Mens Rings': 'Men’s Rings',
	'Graduate Necklaces': 'Graduated Necklaces'
}

// Presentation only: catalog filtering and subcategory loading keep their existing resolver.
export function listingBannerForUrl(url: URL, fallbackTitle = 'All jewelry'): ListingBanner {
	const normalized = realCatalogUrl(url)
	const matches = (href: string) => {
		const target = new URL(href, url.origin)
		return sortedCategories(normalized.searchParams.get('categories')) === sortedCategories(target.searchParams.get('categories')) &&
			(normalized.searchParams.get('search') || '').trim().toLowerCase() === (target.searchParams.get('search') || '').trim().toLowerCase()
	}
	const parent = catalogNavigation.find(category => category.children.some(child => matches(child.href)))
	const child = parent?.children.find(category => matches(category.href))
	const main = mainCategoryForUrl(url)
	const name = child?.name || main?.name || fallbackTitle
	const family = parent?.name || main?.name || Object.keys(categoryBanners).find(key => new RegExp(`\\b${key}\\b`, 'i').test(name)) || ''
	const treatment = categoryBanners[family] || {
		...categoryBanners.Necklaces, color: '#355447', eyebrow: 'The Ryan jewelry edit',
		copy: 'Rings, earrings, bracelets, and pieces to keep close. Explore fine jewelry for the moments that make up your life.',
		signoff: 'Find a little something that feels like you.'
	}
	return {
		...treatment, family, title: categoryTitles[name] || name,
		copy: categoryCopy[name] || treatment.copy,
		...(['Engagement Sets', 'Eternity Bands', 'Wedding Bands'].includes(name) ? { image: '/ryans-jewels/home/campaign/split-shank-eternity-v2.webp', alt: 'A diamond engagement ring and eternity band worn together', position: '75% 50%' } : {})
	}
}
