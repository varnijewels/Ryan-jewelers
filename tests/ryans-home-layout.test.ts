import { cleanup, render, screen, within } from '@testing-library/svelte'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ryanContact } from '../src/lib/theme/ryans-jewels/contact-content.js'
import { ryansBlogPosts } from '../src/lib/theme/ryans-jewels/blog-content.js'
import Homepage from '../src/lib/theme/ryans-jewels/RyansJewelsHomepage.svelte'

vi.mock('$lib/core/services/index.js', () => ({ enquiryService: { create: vi.fn() } }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...values: any[]) => values.filter(Boolean).join(' '), formatPrice: (value: number) => `$${value}` }))
vi.mock('$app/state', () => ({ page: { data: { store: { id: 'store', currency: {code: 'USD'} } } } }))

beforeEach(() => { vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('shows all six requested product sections with working catalog links and category-specific products', () => {
	const products=['Ring','Earrings','Pendant'].flatMap((type,category)=>Array.from({length:12},(_,index)=>({id:`${category}-${index}`,slug:`${type}-${index}`,title:`Diamond ${type} ${index}`,sku:`RJ-${['R','E','P'][category]}-${index}-14K`,price:150,thumbnail:'/product.webp'})))
	render(Homepage,{storefrontProducts:products})
	for(const name of ['Best sellers. First on your wish list.','Rings, for every chapter.','Earrings that light up the everyday.','Pendants with a story to tell.','Top sellers. Loved for a reason.','Trending now. Yours to make personal.']) expect(screen.getByRole('heading',{name,exact:true,level:2})).toBeInTheDocument()
	for(const [title,type] of [['Rings, for every chapter.','Ring'],['Earrings that light up the everyday.','Earrings'],['Pendants with a story to tell.','Pendant']]) {
		const section=screen.getByRole('heading',{name:title,exact:true,level:2}).closest('section')!
		const productLinks=within(section).getAllByRole('link').filter(link=>link.getAttribute('href')?.startsWith('/products/'))
		expect(productLinks.length).toBeGreaterThanOrEqual(12)
		expect(productLinks.every(link=>link.getAttribute('href')?.includes(type))).toBe(true)
	}
	const store = screen.getByRole('region', { name: 'A little closer. A lot more personal.' })
	expect(within(store).getByText(ryanContact.location)).toBeInTheDocument()
	expect(within(store).getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', ryanContact.directionsHref)
	expect(within(store).getByRole('link', { name: 'Store details & hours' })).toHaveAttribute('href', '/contact-us')
	expect(within(store).getByRole('link', { name: /Call Ryan Jewelers/ })).toHaveAttribute('href', ryanContact.phoneHref)
	expect(within(store).getByRole('img', { name: /Ryan Jewelers storefront/ })).toHaveAttribute('src', '/ryans-jewels/store/salisbury-storefront-wide-v1.webp')
	const custom = screen.getByRole('heading', { name: 'Have something in mind?' }).closest('section')!
	const journal = screen.getByRole('region', { name: 'The Ryan journal.' })
	expect(custom.nextElementSibling).toBe(journal)
	expect(within(journal).getAllByRole('article')).toHaveLength(3)
	for (const post of ryansBlogPosts) {
		expect(within(journal).getByRole('heading', { name: post.title, level: 3 }).closest('a')).toHaveAttribute('href', '/blog/' + post.slug)
	}
	expect(within(journal).getByRole('link', { name: 'Explore all stories' })).toHaveAttribute('href', '/blog')
	expect(screen.getByRole('link',{name:'Find their gift'})).toHaveAttribute('href','/products')
	expect(screen.getByRole('link',{name:'Explore the offer edit'})).toHaveAttribute('href','/best-offers')
})

it('keeps the existing Instagram section last on the homepage, after FAQ, even while products load', () => {
	const { container } = render(Homepage, { loading: true })
	const social = screen.getByRole('region', { name: 'From our Instagram' })
	expect(screen.getAllByRole('region', { name: 'From our Instagram' })).toHaveLength(1)
	expect(container.querySelector('.rh-home')?.lastElementChild).toBe(social)
	expect(social.previousElementSibling).toHaveClass('rj-home-faq')
	expect(within(social).getAllByRole('article')).toHaveLength(10)
	expect(within(social).getByRole('link', { name: /Follow on Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/ryan.jewelers/')
})

it('places diamond shapes between Love Boldly and the custom ring panel and uses the real FAQ logo', () => {
	render(Homepage, { loading: true })
	const love = document.querySelector('.rh-love-banner')!
	const shapes = screen.getByRole('region', { name: /A shape that speaks/ })
	const bridal = document.getElementById('rh-bridal-title')!.closest('section')!
	expect(love.nextElementSibling).toBe(shapes)
	expect(shapes.nextElementSibling).toBe(bridal)
	expect(within(bridal).getByRole('link', { name: 'Create your ring' })).toHaveAttribute('href', '/ring-builder')
	const faq = screen.getByRole('region', { name: /Good questions/ })
	expect(within(faq).getByRole('img', { name: 'Ryan Jewelers' })).toHaveAttribute('src', '/ryans-jewels/navigation/tablet-menu-logo.png')
})
