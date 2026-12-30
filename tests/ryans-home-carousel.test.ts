import { readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte'
import { tick } from 'svelte'
import type { EmblaCarouselType } from 'embla-carousel'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import RjHomeCategories from '../src/lib/theme/ryans-jewels/RjHomeCategories.svelte'
import RjBestSellers from '../src/lib/theme/ryans-jewels/RjBestSellers.svelte'
import CustomerReviews from '../src/lib/theme/ryans-jewels/RjCustomerReviews.svelte'

vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
vi.mock('$lib/core/utils/index.js', () => ({ cn: (...values: any[]) => values.filter(Boolean).join(' '), formatPrice: (value: number) => `$${value}` }))

const products = ['Ring', 'Ring', 'Ring', 'Pendant', 'Pendant', 'Pendant', 'Earrings', 'Earrings'].map((category, index) => ({ id: `${index}`, slug: `product-${index}`, title: `${category} ${index}`, price: 80, thumbnail: `/${index}.jpg` }))
const preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }
const elapse = async (time: number) => { vi.advanceTimersByTime(time); await tick() }
const position = (track: HTMLElement) => Number(track.style.transform.match(/translate3d\(([-.\d]+)px/)?.[1] || 0)

async function mountRow(items = products) {
	const result = render(RjBestSellers, { products: items, title: "Worth a closer look." })
	const viewport = result.container.querySelector('.rj-bestsellers-viewport') as HTMLElement
	let api!: EmblaCarouselType
	viewport.addEventListener('emblaInit', (event) => api = (event as CustomEvent<EmblaCarouselType>).detail)
	await tick()
	await elapse(0)
	expect(api).toBeDefined()
	return { ...result, api, viewport, track: viewport.firstElementChild as HTMLElement, region: screen.getByRole('heading', { name: 'Worth a closer look.' }).closest('section')!, autoScroll: api.plugins().autoScroll }
}

describe('Ryan homepage continuous product scrolling', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		preference.matches = false
		vi.clearAllMocks()
		vi.stubGlobal('matchMedia', vi.fn(() => preference))
		vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
		vi.stubGlobal('IntersectionObserver', class {
			constructor(private callback: (entries: any[]) => void) {}
			observe(target: HTMLElement) {
				if (target.matches('.rj-bestsellers-viewport, .reviews-viewport')) this.callback([{ isIntersecting: true }])
			}
			disconnect() {}
		})
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
		// jsdom does not resolve stylesheet margins used to measure the loop seam.
		const readStyles = window.getComputedStyle.bind(window)
		vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
			const style = readStyles(element)
			if (element.classList.contains('rj-tile') || element.classList.contains('review-slide')) style.marginRight = '20px'
			if (element.classList.contains('rh-category-slide')) style.marginRight = '0px'
			return style
		})
		vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
			return this.classList.contains('rj-tile') || this.classList.contains('rh-category-slide') || this.classList.contains('review-slide') ? 280 : 600
		})
		vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(360)
		vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
			return this.classList.contains('rj-tile') || this.classList.contains('rh-category-slide') || this.classList.contains('review-slide') ? Array.from(this.parentElement!.children).indexOf(this) * 300 : 0
		})
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			return new DOMRect(this.offsetLeft, 0, this.offsetWidth, this.offsetHeight)
		})
	})

	afterEach(() => {
		cleanup()
		vi.useRealTimers()
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('defers fetched cards until the row approaches and keeps them mounted afterward', async () => {
		const callbacks = new Map<Element, (entries: any[]) => void>()
		vi.stubGlobal('IntersectionObserver', class {
			constructor(private callback: (entries: any[]) => void) {}
			observe(target: Element) { callbacks.set(target, this.callback) }
			disconnect() {}
		})
		const { container, rerender } = render(RjBestSellers, { products: [], loading: true })
		await rerender({ products, loading: false })
		const section = container.querySelector('.rj-bestsellers')!
		expect(section).toHaveAttribute('aria-busy', 'false')
		expect(container.querySelectorAll('.rj-tile')).toHaveLength(0)
		expect(container.querySelector('.rj-bestsellers-skeletons')).toHaveClass('deferred')
		callbacks.get(section)!([{ isIntersecting: true }]); await tick()
		expect(container.querySelectorAll('.rj-tile')).toHaveLength(products.length)
		callbacks.get(section)!([{ isIntersecting: false }]); await tick()
		expect(container.querySelectorAll('.rj-tile')).toHaveLength(products.length)
	})
	it('renders fetched cards when IntersectionObserver is unavailable', async () => {
		vi.stubGlobal('IntersectionObserver', undefined)
		const { container, rerender } = render(RjBestSellers, { products: [], loading: true })
		await rerender({ products, loading: false })
		expect(container.querySelectorAll('.rj-tile')).toHaveLength(products.length)
	})

	async function mountReviews() {
		const result = render(CustomerReviews)
		const viewport = result.container.querySelector('.reviews-viewport') as HTMLElement
		let api!: EmblaCarouselType
		viewport.addEventListener('emblaInit', event => api = (event as CustomEvent<EmblaCarouselType>).detail)
		await tick(); await elapse(0)
		expect(api).toBeDefined()
		return { ...result, viewport, api, track: viewport.firstElementChild as HTMLElement, autoScroll: api.plugins().autoScroll }
	}

	it('scrolls the four reviews continuously and pauses for reading, touch and the playback control', async () => {
		const { container, viewport, track, autoScroll } = await mountReviews()
		expect(screen.getAllByRole('figure')).toHaveLength(4)
		expect(container.querySelectorAll('.review-slide[aria-hidden="true"] a')).toHaveLength(4)
		for (const link of container.querySelectorAll('.review-slide[aria-hidden="true"] a')) expect(link).toHaveAttribute('tabindex', '-1')
		await elapse(1700); expect(position(track)).toBeLessThan(0)
		for (const [start, end] of [['mouseEnter', 'mouseLeave'], ['focusIn', 'focusOut'], ['touchStart', 'touchEnd']] as const) {
			await fireEvent[start](viewport)
			expect(autoScroll.isPlaying()).toBe(false)
			const frozen = position(track)
			await elapse(2500); expect(Math.abs(position(track) - frozen)).toBeLessThanOrEqual(1)
			await fireEvent[end](viewport)
			expect(autoScroll.isPlaying()).toBe(true)
			await elapse(1700); expect(position(track)).not.toBe(frozen)
		}
		await fireEvent.click(screen.getByRole('button', { name: 'Pause review scrolling' }))
		expect(autoScroll.isPlaying()).toBe(false)
		await fireEvent.click(screen.getByRole('button', { name: 'Resume review scrolling' }))
		expect(autoScroll.isPlaying()).toBe(true)
	})

	it('keeps reviews still for reduced motion and supports manual arrow-key navigation', async () => {
		preference.matches = true
		const { viewport, track, api } = await mountReviews()
		await elapse(5000); expect(position(track)).toBe(0)
		expect(screen.getByRole('button', { name: 'Resume review scrolling' })).toBeInTheDocument()
		await fireEvent.focusIn(viewport)
		await fireEvent.keyDown(viewport, { key: 'ArrowRight' }); await tick()
		expect(api.selectedScrollSnap()).toBe(1)
	})

	it('starts after 1.5 seconds and moves continuously at the reference speed', async () => {
		const { track } = await mountRow()
		expect(screen.queryByRole('slider')).not.toBeInTheDocument()
		await elapse(1490)
		expect(position(track)).toBe(0)
		await elapse(210)
		const first = position(track)
		expect(first).toBeLessThan(0)
		expect(first).toBeGreaterThan(-30)
		await elapse(200)
		expect(position(track)).toBeLessThan(first)
		expect(first - position(track)).toBeLessThan(20)
	})

	it('loops real slides seamlessly without a native scroll reset or duplicate cards', async () => {
		const { api, track, autoScroll } = await mountRow()
		expect(api.internalEngine().options.loop).toBe(true)
		api.scrollTo(products.length - 1, true)
		await elapse(8000)
		expect(autoScroll.isPlaying()).toBe(true)
		expect(api.canScrollNext()).toBe(true)
		expect(api.canScrollPrev()).toBe(true)
		expect(track.children).toHaveLength(products.length)
		expect(Array.from(track.children).some((slide) => (slide as HTMLElement).style.transform)).toBe(true)
	})

	it('pauses for hover, focus and touch, then resumes through the reference delay', async () => {
		const { region, viewport, track, autoScroll } = await mountRow()
		await elapse(1700)
		for (const [start, end] of [['mouseEnter', 'mouseLeave'], ['focusIn', 'focusOut'], ['touchStart', 'touchEnd']] as const) {
			const target = start === 'focusIn' ? viewport : region
			await fireEvent[start](target)
			expect(autoScroll.isPlaying()).toBe(false)
			const frozen = position(track)
			await elapse(3000)
			expect(Math.abs(position(track) - frozen)).toBeLessThanOrEqual(1)
			await fireEvent[end](target)
			expect(autoScroll.isPlaying()).toBe(true)
			await elapse(1700)
			expect(position(track)).not.toBe(frozen)
		}
	})

	it('keeps the last-to-first gap clear through desktop, tablet and phone resizing', async () => {
		// Reproduce the browser's different offset parents inside the page gutter.
		const styles = document.createElement('style')
		styles.textContent = readFileSync('src/lib/theme/ryans-jewels/RjBestSellers.svelte', 'utf8')
			.match(/<style>([\s\S]*?)<\/style>/)![1].replace(/:global\(([^)]+)\)/g, '$1')
		document.head.append(styles)
		try {
			let viewportWidth = 1758, columns = 5, gap = 24, gutter = 80
			const cardWidth = () => (viewportWidth - (columns - 1) * gap) / columns
			vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
				return Math.round(this.classList.contains('rj-tile') ? cardWidth() : viewportWidth)
			})
			vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
				if (this.classList.contains('rj-tile')) return Math.round(Array.from(this.parentElement!.children).indexOf(this) * (cardWidth() + gap))
				if (this.classList.contains('rj-bestsellers-track')) return window.getComputedStyle(this.parentElement!).position === 'relative' ? 0 : gutter
				return 0
			})
			const readStyles = vi.mocked(window.getComputedStyle).getMockImplementation()!
			vi.mocked(window.getComputedStyle).mockImplementation((element) => {
				const style = readStyles(element)
				if (element.classList.contains('rj-tile')) style.marginRight = gap + 'px'
				return style
			})
			const { api } = await mountRow()
			for (const layout of [[1758, 5, 24, 80], [944, 3, 24, 32], [364, 2, 16, 24]]) {
				;[viewportWidth, columns, gap, gutter] = layout
				api.reInit()
				api.scrollTo(products.length - 1, true)
				const slides = api.slideNodes(), last = slides.at(-1)!
				expect(api.internalEngine().limit.length + slides[0].offsetLeft - last.offsetLeft - last.offsetWidth).toBe(gap)
				for (let frame = 0; frame < 8; frame++) {
					await elapse(700)
					const starts = slides.map((node) => node.offsetLeft + position(node)).sort((a, b) => a - b)
					for (let i = 1; i < starts.length; i++) expect(starts[i] - starts[i - 1] - Math.round(cardWidth())).toBeGreaterThanOrEqual(gap - 1)
				}
			}
		} finally {
			styles.remove()
		}
	})

	it('stops offscreen product rows and resumes when they return into view', async () => {
	 let observeSection: (entries: any[]) => void = () => {}
	 vi.stubGlobal('IntersectionObserver', class {
	  constructor(private callback: (entries: any[]) => void) {}
	  observe(target: HTMLElement) { if(target.classList.contains('rj-bestsellers')) observeSection=this.callback; else if(target.classList.contains('rj-bestsellers-viewport')) this.callback([{isIntersecting:true}]) }
	  disconnect() {}
	 })
	 const { autoScroll }=await mountRow()
	 await elapse(1700)
	 expect(autoScroll.isPlaying()).toBe(true)
	 observeSection([{isIntersecting:false}]); await tick()
	 expect(autoScroll.isPlaying()).toBe(false)
	 observeSection([{isIntersecting:true}]); await tick()
	 expect(autoScroll.isPlaying()).toBe(true)
	})

	it('reveals additional categories through the arrow and disables the first previous action', async () => {
 const { container } = render(RjHomeCategories)
 await tick(); await elapse(0)
 expect(screen.getAllByRole('group', { roledescription: 'slide' })).toHaveLength(8)
 const previous = screen.getByRole('button', { name: 'Previous categories' })
 expect(previous).toBeDisabled()
 await fireEvent.click(screen.getByRole('button', { name: 'Next categories' }))
 await elapse(900)
 expect(previous).toBeEnabled()
 expect(container.querySelector('[data-embla-container]')?.getAttribute('style')).toContain('translate3d')
})

})
