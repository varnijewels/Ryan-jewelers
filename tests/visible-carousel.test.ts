import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { visibleCarousel } from '../src/lib/core/actions/visible-carousel.js'

const mock = vi.hoisted(() => ({ mount: vi.fn(), update: vi.fn(), destroy: vi.fn(), disconnect: vi.fn() }))
vi.mock('embla-carousel-svelte', () => ({ default: (...args: unknown[]) => {
	mock.mount(...args)
	return { update: mock.update, destroy: mock.destroy }
} }))

let notify: (entries: { isIntersecting: boolean }[]) => void
beforeEach(() => {
	vi.clearAllMocks()
	vi.stubGlobal('IntersectionObserver', class {
		constructor(callback: typeof notify) { notify = callback }
		observe() {}
		disconnect = mock.disconnect
	})
})
afterEach(() => vi.unstubAllGlobals())

describe('visible carousel action', () => {
	it('waits for the viewport and initializes once with the latest options', () => {
		const node = document.createElement('div')
		const action = visibleCarousel(node, { options: { loop: true }, plugins: [] })
		action.update?.({ options: { loop: false }, plugins: [] })
		notify([{ isIntersecting: false }])
		expect(mock.mount).not.toHaveBeenCalled()
		notify([{ isIntersecting: true }])
		notify([{ isIntersecting: true }])
		expect(mock.mount).toHaveBeenCalledExactlyOnceWith(node, { options: { loop: false }, plugins: [] })
		action.update?.({ options: { loop: true }, plugins: [] })
		expect(mock.update).toHaveBeenCalledWith({ options: { loop: true }, plugins: [] })
		action.destroy?.()
		expect(mock.destroy).toHaveBeenCalledOnce()
	})

	it('initializes immediately for keyboard interaction and safely cancels unmounted rows', () => {
		const node = document.createElement('div')
		const action = visibleCarousel(node, { options: {}, plugins: [] })
		node.dispatchEvent(new Event('focusin'))
		expect(mock.mount).toHaveBeenCalledOnce()
		action.destroy?.()
		mock.mount.mockClear()
		const pending = visibleCarousel(document.createElement('div'), { options: {}, plugins: [] })
		pending.destroy?.()
		notify([{ isIntersecting: true }])
		expect(mock.mount).not.toHaveBeenCalled()
	})

	it('keeps native scrolling available without IntersectionObserver and restores styles', () => {
		vi.stubGlobal('IntersectionObserver', undefined)
		const node = document.createElement('div')
		node.style.overflowX = 'clip'
		const track = node.appendChild(document.createElement('div'))
		track.style.touchAction = 'pan-y'
		const action = visibleCarousel(node, { options: {}, plugins: [] })
		expect(node.style.overflowX).toBe('auto')
		expect(track.style.touchAction).toBe('auto')
		node.dispatchEvent(new Event('focusin'))
		expect(mock.mount).not.toHaveBeenCalled()
		action.destroy?.()
		expect(node.style.overflowX).toBe('clip')
		expect(track.style.touchAction).toBe('pan-y')
	})
})
