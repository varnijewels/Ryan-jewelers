import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte'
import { tick } from 'svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CarouselAPI } from '../src/lib/components/ui/carousel/context.js'
import RjHero from '../src/lib/theme/ryans-jewels/RjHero.svelte'
import RjSnowGlobe from '../src/lib/theme/ryans-jewels/RjSnowGlobe.svelte'
import { snowfallEnabled } from '../src/lib/theme/ryans-jewels/snowfall.js'

const preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }
let documentHidden = false
const elapse = async (time: number) => { vi.advanceTimersByTime(time); await tick() }
async function mountHero() {
	const result = render(RjHero)
	const viewport = result.container.querySelector('.rh-hero > .overflow-hidden') as HTMLElement
	let api!: CarouselAPI
	viewport.addEventListener('emblaInit', event => api = (event as CustomEvent<CarouselAPI>).detail)
	await tick(); await elapse(0)
	expect(api).toBeDefined()
	return { ...result, api, region: screen.getByRole('region', { name: 'Featured Christmas jewelry' }) }
}

beforeEach(() => {
	snowfallEnabled.set(false)
	vi.useFakeTimers(); vi.clearAllMocks(); preference.matches = false; documentHidden = false
	vi.stubGlobal('matchMedia', vi.fn(() => preference))
	vi.spyOn(document, 'hidden', 'get').mockImplementation(() => documentHidden)
	// jsdom leaves the carousel's zero slide margin unresolved.
	const readStyles = window.getComputedStyle.bind(window)
	vi.spyOn(window, 'getComputedStyle').mockImplementation(element => { const style = readStyles(element); if (element.classList.contains('rh-hero-slide')) style.marginRight = '0px'; return style })
	vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(600)
	vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(480)
	vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('rh-hero-slide') ? Array.from(this.parentElement!.children).indexOf(this) * 600 : 0 })
	vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) { return new DOMRect(this.offsetLeft, 0, this.offsetWidth, this.offsetHeight) })
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('Ryan four-banner hero', () => {
	it('toggles banner snowfall from the branded header globe without blocking shopping links', async () => {
		render(RjSnowGlobe)
		const { container, region } = await mountHero()
		const globe = screen.getByRole('button', { name: 'Snowfall on the banner' })
		expect(globe).toHaveAttribute('aria-controls', region.id)
		expect(globe).toHaveAttribute('aria-pressed', 'false')
		expect(container.querySelector('.rh-snowfall')).toBeNull()
		await fireEvent.click(globe)
		expect(globe).toHaveAttribute('aria-pressed', 'true')
		expect(container.querySelector('.rh-snowfall')).toHaveAttribute('aria-hidden', 'true')
		expect(container.querySelectorAll('.rh-snowfall span')).toHaveLength(40)
		expect(screen.getByRole('link', { name: 'Shop Christmas gifts' })).toHaveAttribute('href', '/products')
		await fireEvent.click(globe)
		expect(globe).toHaveAttribute('aria-pressed', 'false')
		expect(container.querySelector('.rh-snowfall')).toBeNull()
	})

	it('preserves the original first Christmas banner and its shopping links', async () => {
		const { region } = await mountHero()
		expect(region).toHaveAttribute('data-testid', 'hero-section')
		expect(region).toHaveAttribute('aria-roledescription', 'carousel')
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Make their Christmas.Make it personal.')
		expect(screen.getByRole('link', { name: 'Shop Christmas gifts' })).toHaveAttribute('href', '/products')
		expect(screen.getByRole('link', { name: 'Explore engagement rings' })).toHaveAttribute('href', '/products?categories=engagement')
	})
	it('keeps the original three photographs, adds the fourth banner and only prioritizes the first', async () => {
		const { container } = await mountHero()
		const photos = Array.from(container.querySelectorAll('picture img'))
		expect(photos).toHaveLength(4)
		expect(photos.slice(0, 3).map(photo => photo.getAttribute('src')?.split('/').pop())).toEqual(['christmas-gifting-white-gold-v2.webp', 'christmas-ring-white-gold-v3.webp', 'christmas-pendant-white-gold-v1.webp'])
		for (const photo of photos) expect(existsSync(new URL('../static' + photo.getAttribute('src'), import.meta.url))).toBe(true)
		for (const source of container.querySelectorAll('picture source')) {
			for (const candidate of source.getAttribute('srcset')!.split(', ')) expect(existsSync(new URL('../static' + candidate.split(' ')[0], import.meta.url))).toBe(true)
		}
		expect(photos[0]).toHaveAttribute('fetchpriority', 'high')
		expect(photos[0]).not.toHaveAttribute('loading', 'lazy')
		for (const photo of photos.slice(1)) { expect(photo).toHaveAttribute('loading', 'lazy'); expect(photo).toHaveAttribute('fetchpriority', 'low') }
		expect(screen.getAllByRole('img')).toHaveLength(1)
	})
	it('preloads the same responsive first photo that mobile browsers select', async () => {
		const { container } = await mountHero()
		const source = container.querySelector('picture source[type="image/avif"]')!
		const preload = document.head.querySelector('link[rel="preload"][media="(max-width: 639px)"]')!
		expect(preload.getAttribute('imagesrcset')).toBe(source.getAttribute('srcset'))
		expect(preload).toHaveAttribute('imagesizes', '100vw')
		expect(source.getAttribute('srcset')).toMatch(/480w, .*768w, .*960w/)
	})
	it('uses a responsive photographic composition in the fourth banner without inventing a discount', async () => {
		const { container, region, api } = await mountHero()
		api.scrollTo(3, true); await tick()
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Gifts to remember.Moments to treasure.')
		expect(screen.getByRole('link', { name: 'Shop rings' })).toHaveAttribute('href', '/products?categories=engagement')
		expect(screen.getByRole('link', { name: 'Shop earrings' })).toHaveAttribute('href', '/products?categories=women')
		const holiday = container.querySelectorAll('.rh-hero-slide')[3]
		expect(holiday).toHaveClass('is-holiday')
		expect(holiday.querySelector('picture img')).toHaveAttribute('src', '/ryans-jewels/home/christmas/red-velvet-edit-v2/desktop.webp')
		expect(holiday.querySelector('picture img')).toHaveAttribute('loading', 'eager')
		expect(holiday.querySelectorAll('picture source:not([type])')).toHaveLength(5)
		expect(container.querySelector('.rh-holiday-products')).toBeNull()
		expect(region).not.toHaveTextContent(/\d+%\s*off/i)
	})
	it('removes the visible panel and keeps keyboard navigation through the loop boundary', async () => {
		const { api, container, region } = await mountHero()
		expect(container.querySelector('.rh-hero-controls')).toBeNull()
		expect(screen.queryByRole('button', { name: 'Next hero banner' })).not.toBeInTheDocument()
		expect(region).toHaveAttribute('tabindex', '0')
		await fireEvent.keyDown(region, { key: 'Enter' }); expect(api.selectedScrollSnap()).toBe(0)
		await fireEvent.keyDown(region, { key: 'ArrowLeft' }); await tick()
		expect(api.selectedScrollSnap()).toBe(3)
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Gifts to remember.Moments to treasure.')
		expect(container.querySelectorAll('[aria-roledescription="slide"][inert]')).toHaveLength(3)
		await fireEvent.keyDown(region, { key: 'ArrowRight' }); await tick()
		expect(api.selectedScrollSnap()).toBe(0)
	})
	it('preserves the ring banner shopping links', async () => {
		const { api } = await mountHero()
		api.scrollTo(1, true); await tick()
		expect(screen.getByRole('link', { name: 'Shop engagement rings' })).toHaveAttribute('href', '/products?categories=engagement')
		expect(screen.getByRole('link', { name: 'Create your ring' })).toHaveAttribute('href', '/ring-builder')
	})
	it('rotates all four banners every 3.5 seconds and supports accessible pause and resume', async () => {
		const { api } = await mountHero()
		await elapse(3499); expect(api.selectedScrollSnap()).toBe(0)
		await elapse(1); expect(api.selectedScrollSnap()).toBe(1)
		expect(screen.getByRole('button', { name: 'Pause hero banners' })).toHaveClass('rh-hero-motion-toggle')
		await fireEvent.click(screen.getByRole('button', { name: 'Pause hero banners' }))
		await elapse(20000); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.click(screen.getByRole('button', { name: 'Play hero banners' }))
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(2)
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(3)
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(0)
	})
	it('pauses for hover, keyboard focus and a hidden tab, then resumes', async () => {
		const { api, region } = await mountHero()
		await fireEvent.pointerOver(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(0)
		await fireEvent.pointerLeave(region); await elapse(3500); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.focusIn(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.focusOut(region, { relatedTarget: null }); await elapse(3500); expect(api.selectedScrollSnap()).toBe(2)
		documentHidden = true; document.dispatchEvent(new Event('visibilitychange')); await tick(); await elapse(7000); expect(api.selectedScrollSnap()).toBe(2)
		documentHidden = false; document.dispatchEvent(new Event('visibilitychange')); await tick(); await elapse(3500); expect(api.selectedScrollSnap()).toBe(3)
	})
	it('starts mobile banners paused while preserving explicit play and manual navigation', async () => {
		vi.stubGlobal('matchMedia', vi.fn((query: string) => query.includes('pointer: coarse') ? { ...preference, matches: true } : preference))
		const { api, region } = await mountHero()
		await elapse(10000); expect(api.selectedScrollSnap()).toBe(0)
		await fireEvent.pointerOver(region)
		await fireEvent.click(screen.getByRole('button', { name: 'Play hero banners' }))
		await fireEvent.pointerOver(screen.getByRole('button', { name: 'Pause hero banners' }).querySelector('svg')!)
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.click(screen.getByRole('button', { name: 'Pause hero banners' }))
		await fireEvent.keyDown(region, { key: 'ArrowRight' }); await tick()
		expect(api.selectedScrollSnap()).toBe(2)
	})
	it('pauses an offscreen hero and resumes when it returns', async () => {
		let observeHero: (entries: any[]) => void = () => {}
		vi.stubGlobal('IntersectionObserver', class {
			constructor(private callback: (entries: any[]) => void) {}
			observe(target: HTMLElement) { if (target.id === 'ryans-home-hero') observeHero = this.callback }
			disconnect() {}
		})
		const { api } = await mountHero()
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(1)
		observeHero([{ isIntersecting: false }]); await tick()
		await elapse(10000); expect(api.selectedScrollSnap()).toBe(1)
		observeHero([{ isIntersecting: true }]); await tick()
		await elapse(3500); expect(api.selectedScrollSnap()).toBe(2)
	})
	it('starts paused for reduced motion and keeps manual navigation available', async () => {
		preference.matches = true
		const { api, region } = await mountHero()
		await elapse(30000); expect(api.selectedScrollSnap()).toBe(0)
		expect(screen.getByRole('button', { name: 'Play hero banners' })).toBeInTheDocument()
		await fireEvent.keyDown(region, { key: 'ArrowRight' }); await tick(); expect(api.selectedScrollSnap()).toBe(1)
	})
	it('resumes automatic changes after a touch interaction ends or is cancelled', async () => {
		const { api, region } = await mountHero()
		await fireEvent.touchStart(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(0)
		await fireEvent.touchEnd(region); await elapse(3499); expect(api.selectedScrollSnap()).toBe(0)
		await elapse(1); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.touchStart(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.touchCancel(region); await elapse(3500); expect(api.selectedScrollSnap()).toBe(2)
	})
})
