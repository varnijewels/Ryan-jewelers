import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte'
import { tick } from 'svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CarouselAPI } from '../src/lib/components/ui/carousel/context.js'
import RjHero from '../src/lib/theme/ryans-jewels/RjHero.svelte'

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

describe('Ryan three-banner hero', () => {
	it('starts with the existing Christmas banner and working shopping links', async () => {
		const { region } = await mountHero()
		expect(region).toHaveAttribute('data-testid', 'hero-section')
		expect(region).toHaveAttribute('aria-roledescription', 'carousel')
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Make their Christmas.Make it personal.')
		expect(screen.getByRole('link', { name: 'Shop Christmas gifts' })).toHaveAttribute('href', '/products')
		expect(screen.getByRole('link', { name: 'Explore engagement rings' })).toHaveAttribute('href', '/products?categories=engagement')
	})
	it('has three real desktop and mobile photographs and only prioritizes the first', async () => {
		const { container } = await mountHero()
		const photos = Array.from(container.querySelectorAll('picture img'))
		expect(photos).toHaveLength(3)
		for (const photo of photos) expect(existsSync(new URL('../static' + photo.getAttribute('src'), import.meta.url))).toBe(true)
		for (const source of container.querySelectorAll('picture source')) expect(existsSync(new URL('../static' + source.getAttribute('srcset'), import.meta.url))).toBe(true)
		expect(photos[0]).toHaveAttribute('fetchpriority', 'high')
		expect(photos[0]).not.toHaveAttribute('loading', 'lazy')
		for (const photo of photos.slice(1)) { expect(photo).toHaveAttribute('loading', 'lazy'); expect(photo).toHaveAttribute('fetchpriority', 'low') }
		expect(screen.getAllByRole('img')).toHaveLength(1)
	})
	it('moves forward and backward through all banners, including the loop boundary', async () => {
		const { api, container } = await mountHero()
		await fireEvent.click(screen.getByRole('button', { name: 'Previous hero banner' })); await tick()
		expect(api.selectedScrollSnap()).toBe(2)
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('A little gold.A lot of meaning.')
		expect(screen.getByRole('link', { name: 'Shop pendants' })).toHaveAttribute('href', '/products?categories=pendants')
		expect(container.querySelectorAll('[aria-roledescription="slide"][inert]')).toHaveLength(2)
		await fireEvent.click(screen.getByRole('button', { name: 'Next hero banner' })); await tick()
		expect(api.selectedScrollSnap()).toBe(0)
		expect(screen.getByRole('button', { name: 'Show Christmas gifts banner' })).toHaveAttribute('aria-current', 'true')
	})
	it('selects the ring banner directly and keeps the chosen banner until playback resumes', async () => {
		const { api } = await mountHero()
		await fireEvent.click(screen.getByRole('button', { name: 'Show Rings banner' })); await tick()
		expect(api.selectedScrollSnap()).toBe(1)
		expect(screen.getByRole('button', { name: 'Show Rings banner' })).toHaveAttribute('aria-current', 'true')
		expect(screen.getByRole('link', { name: 'Shop engagement rings' })).toHaveAttribute('href', '/products?categories=engagement')
		expect(screen.getByRole('link', { name: 'Create your ring' })).toHaveAttribute('href', '/ring-builder')
		await elapse(20000); expect(api.selectedScrollSnap()).toBe(1)
	})
	it('rotates every 6.5 seconds and supports pause and resume', async () => {
		const { api } = await mountHero()
		await elapse(6499); expect(api.selectedScrollSnap()).toBe(0)
		await elapse(1); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.click(screen.getByRole('button', { name: 'Pause hero banners' }))
		await elapse(20000); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.click(screen.getByRole('button', { name: 'Play hero banners' }))
		await elapse(6500); expect(api.selectedScrollSnap()).toBe(2)
	})
	it('pauses for hover, keyboard focus and a hidden tab', async () => {
		const { api, region } = await mountHero()
		await fireEvent.mouseEnter(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(0)
		await fireEvent.mouseLeave(region); await elapse(6500); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.focusIn(region); await elapse(7000); expect(api.selectedScrollSnap()).toBe(1)
		await fireEvent.focusOut(region, { relatedTarget: null }); await elapse(6500); expect(api.selectedScrollSnap()).toBe(2)
		documentHidden = true; document.dispatchEvent(new Event('visibilitychange')); await tick(); await elapse(7000); expect(api.selectedScrollSnap()).toBe(2)
		documentHidden = false; document.dispatchEvent(new Event('visibilitychange')); await tick(); await elapse(6500); expect(api.selectedScrollSnap()).toBe(0)
	})
	it('starts paused for reduced motion and keeps manual navigation available', async () => {
		preference.matches = true
		const { api } = await mountHero()
		await elapse(30000); expect(api.selectedScrollSnap()).toBe(0)
		expect(screen.getByRole('button', { name: 'Play hero banners' })).toBeInTheDocument()
		await fireEvent.click(screen.getByRole('button', { name: 'Next hero banner' })); await tick(); expect(api.selectedScrollSnap()).toBe(1)
	})
	it('stops automatic changes when a touch interaction begins', async () => {
		const { api, region } = await mountHero()
		await fireEvent.touchStart(region); await elapse(7000)
		expect(api.selectedScrollSnap()).toBe(0)
		expect(screen.getByRole('button', { name: 'Play hero banners' })).toBeInTheDocument()
	})
})
