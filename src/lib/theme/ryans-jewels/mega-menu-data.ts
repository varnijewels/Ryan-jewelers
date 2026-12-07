import { menuChildren, menuHref, menuLabel, type AdminMenuItem } from './admin-menu.js'

export const centerShapes = ['Round', 'Pear', 'Oval', 'Emerald', 'Princess', 'Cushion', 'Marquise', 'Radiant', 'Heart']
export const diamondBuilderHref = (origin: 'lab-grown' | 'natural', shape?: string) => '/ring-builder?' + new URLSearchParams({ origin, step: 'diamond', ...(shape && centerShapes.includes(shape) ? { shape } : {}) })
export function categoryFilterHref(category: AdminMenuItem, key: string, value: string) {
	const url = new URL(menuHref(category), 'https://store.local')
	url.searchParams.set(key, value)
	url.searchParams.delete('page')
	return url.pathname + url.search
}
export function megaMenuColumns(category: AdminMenuItem) {
	const styles = menuChildren(category).flatMap(group => menuChildren(group).length ? menuChildren(group) : [group])
	const links = styles.map(item => ({ name: menuLabel(item) || '', href: menuHref(item) }))
	return [
		{ title: `Shop ${menuLabel(category)}`, links: links.slice(0, 6) },
		links.length > 6 ? { title: 'More styles', links: links.slice(6) } : { title: 'Shop by Metal', links: ['White Gold', 'Yellow Gold', 'Rose Gold', 'Platinum', 'Sterling Silver'].map(name => ({ name, href: categoryFilterHref(category, 'uiMaterial', name) })) },
		{ title: 'Custom', links: [{ name: 'Design your ring', href: '/ring-builder' }, { name: 'Lab-grown diamonds', href: diamondBuilderHref('lab-grown') }, { name: 'Natural diamonds', href: diamondBuilderHref('natural') }, { name: 'Create a custom piece', href: '/custom' }, { name: 'Book a consultation', href: '/contact-us' }] },
		{ title: 'Featured', links: [{ name: 'New arrivals', href: categoryFilterHref(category, 'sort', '-createdAt') }, { name: 'Explore the collection', href: menuHref(category) }, { name: 'All fine jewelry', href: '/products' }, { name: 'Gifts made personal', href: '/custom#beyond-rings' }] },
		{ title: 'Guides & Care', links: [{ name: 'Explore the Ring Studio', href: '/ring-builder' }, { name: 'Jewelry services', href: '/services' }, { name: 'Shipping & returns', href: '/shipping-policy' }, { name: 'Frequently asked questions', href: '/faqs' }, { name: 'Talk to your jeweler', href: '/contact-us' }] }
	]
}
