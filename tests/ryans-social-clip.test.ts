import { cleanup, fireEvent, render, screen } from '@testing-library/svelte'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Clip from '../src/lib/theme/ryans-jewels/RjSocialClip.svelte'

let notify: (entries: { isIntersecting: boolean }[]) => void
const preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }
beforeEach(() => {
	preference.matches = false
	vi.stubGlobal('matchMedia', () => preference)
	vi.stubGlobal('IntersectionObserver', class {
		constructor(callback: typeof notify) { notify = callback }
		observe() {}
		disconnect() {}
	})
	vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
	vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
	vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
	vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

it('loads the same poster lazily without an eager video poster or source', () => {
	const { container } = render(Clip, { src: '/reel.mp4', poster: '/reel.jpg', label: 'Jewelry reel' })
	const video = screen.getByLabelText('Jewelry reel')
	expect(video).not.toHaveAttribute('poster')
	expect(video).not.toHaveAttribute('src')
	expect(container.querySelector('.clip-poster')).toHaveAttribute('src', '/reel.jpg')
	expect(container.querySelector('.clip-poster')).toHaveAttribute('loading', 'lazy')
	expect(video).not.toHaveClass('ready')
})

it('plays when visible, reveals the loaded frame and pauses offscreen', async () => {
	render(Clip, { src: '/reel.mp4', poster: '/reel.jpg', label: 'Jewelry reel' })
	const video = screen.getByLabelText('Jewelry reel')
	notify([{ isIntersecting: true }])
	expect(video).toHaveAttribute('src', '/reel.mp4')
	expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce()
	await fireEvent.loadedData(video)
	expect(video).toHaveClass('ready')
	notify([{ isIntersecting: false }])
	expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
})

it('respects reduced motion while retaining manual play and pause', async () => {
	preference.matches = true
	render(Clip, { src: '/reel.mp4', poster: '/reel.jpg', label: 'Jewelry reel' })
	const video = screen.getByLabelText('Jewelry reel')
	notify([{ isIntersecting: true }])
	expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
	await fireEvent.click(screen.getByRole('button', { name: 'Play Jewelry reel' }))
	expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce()
	await fireEvent.play(video)
	await fireEvent.click(screen.getByRole('button', { name: 'Pause Jewelry reel' }))
	expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
})
