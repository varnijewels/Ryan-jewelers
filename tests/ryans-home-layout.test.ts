import { cleanup, render, screen, within, waitFor } from '@testing-library/svelte'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ryanContact } from '../src/lib/theme/ryans-jewels/contact-content.js'
import { ryansBlogPosts } from '../src/lib/theme/ryans-jewels/blog-content.js'
import Homepage from '../src/lib/theme/ryans-jewels/RyansJewelsHomepage.svelte'
import CustomerReviews from '../src/lib/theme/ryans-jewels/RjCustomerReviews.svelte'

vi.mock('$lib/core/services/index.js', () => ({ enquiryService: { create: vi.fn() } }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...values: any[]) => values.filter(Boolean).join(' '), formatPrice: (value: number) => `$${value}` }))
vi.mock('$app/state', () => ({ page: { data: { store: { id: 'store', currency: {code: 'USD'} } } } }))

beforeEach(() => { vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('shows all seven product sections with working catalog links and category-specific products', () => {
	const products=['Ring','Earrings','Pendant','Watch'].flatMap((type,category)=>Array.from({length:12},(_,index)=>({id:`${category}-${index}`,slug:`${type}-${index}`,title:`Diamond ${type} ${index}`,sku:`RJ-${['R','E','P','W'][category]}-${index}-14K`,price:150,thumbnail:'/product.webp'})))
	render(Homepage,{storefrontProducts:products})
	for(const name of ['Best sellers. First on your wish list.','Rings, for every chapter.','Earrings that light up the everyday.','Pendants with a story to tell.','Watches, for every moment.','Top sellers. Loved for a reason.','Trending now. Yours to make personal.']) expect(screen.getByRole('heading',{name,exact:true,level:2})).toBeInTheDocument()
	for(const [title,type] of [['Rings, for every chapter.','Ring'],['Earrings that light up the everyday.','Earrings'],['Pendants with a story to tell.','Pendant'],['Watches, for every moment.','Watch']]) {
		const section=screen.getByRole('heading',{name:title,exact:true,level:2}).closest('section')!
		const productLinks=within(section).getAllByRole('link').filter(link=>link.getAttribute('href')?.startsWith('/products/'))
		expect(productLinks.length).toBeGreaterThanOrEqual(12)
		expect(productLinks.every(link=>link.getAttribute('href')?.includes(type))).toBe(true)
	}
	const watchSection = screen.getByRole('region', { name: 'Watches, for every moment.' })
	expect(document.getElementById('rh-watches')!.nextElementSibling).toBe(watchSection.parentElement)
	const watchEdit = watchSection.parentElement!.parentElement!
	expect(watchEdit).toHaveClass('rh-watch-section')
	expect(watchEdit).toContainElement(document.getElementById('rh-watches'))
	expect(watchEdit.nextElementSibling).toHaveClass('rh-gift-banner')
	expect(within(watchSection.parentElement!).getByRole('link', { name: 'Shop all watches' })).toHaveAttribute('href', '/products?search=watch')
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
	expect(bridal.querySelector('canvas')).toBeNull()
	expect(within(bridal).queryByRole('button')).not.toBeInTheDocument()
	expect(within(bridal).getByRole('link', { name: 'Create your ring' })).toHaveAttribute('href', '/ring-builder')
	expect(within(bridal).getByRole('link', { name: 'Shop engagement rings' })).toHaveAttribute('href', '/products?categories=engagement')
	const guidance = within(bridal).getByRole('link', { name: 'Let’s talk about your ring.' })
	expect(guidance).toHaveAttribute('href', '#rj-enq')
	expect(document.querySelector(guidance.getAttribute('href')!)).toBeInTheDocument()
	const faq = screen.getByRole('region', { name: /Good questions/ })
	expect(within(faq).getByRole('img', { name: 'Ryan Jewelers' })).toHaveAttribute('src', '/ryans-jewels/navigation/tablet-menu-logo.png')
})

it('connects the Christmas gift guide to real collections and the watch edit to personal enquiries', () => {
	render(Homepage, { loading: true })
	const gifts = screen.getByRole('region', { name: /For every name.*on your list/ })
	for (const [category, href] of [['earrings', '/products?categories=women'], ['pendants', '/products?categories=pendants'], ['rings', '/products?categories=engagement']]) {
		expect(within(gifts).getByRole('link', { name: `Shop ${category} for Christmas` })).toHaveAttribute('href', href)
	}
	const watches = screen.getByRole('region', { name: /A gift for.*every second/ })
	const watchShortcut = within(gifts).getByRole('link', { name: /Explore watches/ })
	expect(document.querySelector(watchShortcut.getAttribute('href')!)).toBe(watches)
	expect(within(watches).getByRole('link', { name: 'Enquire about watches' })).toHaveAttribute('href', '/contact-us')
	expect(document.querySelector(within(watches).getByRole('link', { name: /Visit our showroom/ }).getAttribute('href')!)).toHaveAttribute('id', 'rh-store')
})


it('shows six enquiry-only sample watches below the watch banner while the live catalog has no watches', () => {
	render(Homepage, { storefrontProducts: [{ id: 'ring', slug: 'ring', title: 'Diamond Ring', price: 150 }], loading: true })
	const watches = screen.getByRole('region', { name: 'Watches, for every moment.' })
	const cards = within(watches).getAllByRole('article')
	expect(document.getElementById('rh-watches')!.nextElementSibling).toBe(watches.parentElement)
	expect(cards).toHaveLength(6)
	for (const card of cards) {
		expect(within(card).getByText('Style preview')).toBeInTheDocument()
		expect(within(card).getByRole('img').getAttribute('src')).toMatch(/^\/ryans-jewels\/home\/watches\/.*-cutout-v2\.webp$/)
		expect(within(card).getAllByRole('link').every(link => link.getAttribute('href') === '/contact-us')).toBe(true)
		expect(within(card).queryByRole('button')).not.toBeInTheDocument()
		expect(card.textContent).not.toMatch(/\$|Add to cart|Buy Now/)
	}
	expect(within(watches).queryByText('Diamond Ring')).not.toBeInTheDocument()
	expect(within(watches.parentElement!).getByRole('link', { name: 'Enquire about watches' })).toHaveAttribute('href', '/contact-us')
})

it('shows sourced customer review cards between the store and custom enquiry sections', () => {
	render(Homepage, { loading: true })
	const reviews = screen.getByRole('region', { name: 'A word from our customers' })
	const cards = within(reviews).getAllByRole('figure')
	expect(cards).toHaveLength(4)
	expect(within(cards[1]).getByText('“Very professional and friendly.”')).toBeInTheDocument()
	for (const card of [cards[1], cards[3]]) expect(within(card).getByText('March 2025')).toHaveAttribute('datetime', '2025-03')
	expect(within(cards[3]).getByText('“The experience we had is now a fun memory for my son and I!”')).toBeInTheDocument()
	expect(within(cards[2]).getByText('June 2025')).toHaveAttribute('datetime', '2025-06')
	for (const link of within(reviews).getAllByRole('link')) {
		expect(link.getAttribute('href')).toMatch(/^https:\/\/www\.loc8nearme\.com\/maryland\/salisbury\//)
		expect(link).toHaveAttribute('rel', 'noopener noreferrer')
	}
	expect(reviews.previousElementSibling).toBe(screen.getByRole('region', { name: 'A little closer. A lot more personal.' }))
	expect(reviews.nextElementSibling).toContainElement(screen.getByRole('heading', { name: 'Have something in mind?' }))
})

it('shows a supplied reviewer name and initials when a profile photo is unavailable', async () => {
	render(CustomerReviews, { reviews: [{ name: 'Test Reviewer', text: 'Review fixture', date: '2025-06', month: 'June 2025', href: 'https://www.loc8nearme.com/maryland/salisbury/ryan-jewelers/8214642/' }] })
	expect(screen.getByText('Test Reviewer')).toBeInTheDocument()
	await waitFor(() => expect(screen.getByText('TR')).toBeInTheDocument())
	expect(screen.getByText('“Review fixture”')).toBeInTheDocument()
})
