import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ post: vi.fn() }))
vi.mock('@misiki/kitcommerce-core/stores', () => ({ getUserState: () => ({ hasLoaded: Promise.resolve(), user: null }) }))
vi.mock('../node_modules/@misiki/kitcommerce-core/dist/services/index.js', () => ({ storeService: { post: mocks.post } }))
vi.mock('$lib/core/composables/index.js', async () => ({
	NewsletterRenderer: (await import('../node_modules/@misiki/kitcommerce-core/dist/composables/newsletter-renderer.svelte')).default
}))

import RyansJewelsFooter from '../src/lib/theme/ryans-jewels/RyansJewelsFooter.svelte'
import { ryanContact } from '../src/lib/theme/ryans-jewels/contact-content.js'

beforeEach(() => {
	vi.clearAllMocks()
	mocks.post.mockResolvedValue({})
})
afterEach(() => vi.restoreAllMocks())

describe('Ryan reference-inspired footer', () => {
	it('keeps Ryan branding, contact details, collection and policy navigation', () => {
		render(RyansJewelsFooter)
		expect(screen.getByRole('contentinfo', { name: 'Ryan Jewelers footer' })).toBeVisible()
		expect(screen.getByRole('link', { name: 'Ryan Jewelers home' })).toHaveAttribute('href', '/')
		expect(screen.getByRole('link', { name: ryanContact.phone })).toHaveAttribute('href', ryanContact.phoneHref)
		expect(screen.getByRole('link', { name: /2300 North Salisbury/ })).toHaveAttribute('href', ryanContact.directionsHref)
		expect(screen.getByRole('link', { name: /Visit our showroom/ })).toHaveAttribute('href', '/contact-us')
		expect(screen.getAllByRole('navigation').map((nav) => nav.getAttribute('aria-label'))).toEqual(['Categories', 'POLICIES', 'Support', 'Legal'])
		expect(screen.queryByText(/Exotic/)).not.toBeInTheDocument()
	})

	it('requires consent and prevents duplicate subscriptions while submitting', async () => {
		let complete!: () => void
		mocks.post.mockImplementation(() => new Promise<void>((resolve) => { complete = resolve }))
		render(RyansJewelsFooter)
		const form = screen.getByRole('form', { name: 'Newsletter' })
		const subscribe = screen.getByRole('button', { name: 'Subscribe' })
		await fireEvent.input(screen.getByRole('textbox', { name: 'Join Our Newsletter' }), { target: { value: 'customer@example.com' } })
		expect(subscribe).toBeDisabled()
		await fireEvent.submit(form)
		expect(mocks.post).not.toHaveBeenCalled()
		await fireEvent.click(screen.getByRole('checkbox'))
		await fireEvent.submit(form)
		expect(mocks.post).toHaveBeenCalledWith('/api/newsletter/subscribe', { email: 'customer@example.com', customerId: null })
		expect(subscribe).toBeDisabled()
		expect(subscribe).toHaveAttribute('aria-busy', 'true')
		await fireEvent.submit(form)
		expect(mocks.post).toHaveBeenCalledTimes(1)
		complete()
		await waitFor(() => expect(subscribe).toBeEnabled())
	})

	it('keeps email validation and recovers from a subscription error', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {})
		render(RyansJewelsFooter)
		const email = screen.getByRole('textbox', { name: 'Join Our Newsletter' })
		const form = screen.getByRole('form', { name: 'Newsletter' })
		await fireEvent.click(screen.getByRole('checkbox'))
		await fireEvent.input(email, { target: { value: 'invalid' } })
		await fireEvent.submit(form)
		expect(mocks.post).not.toHaveBeenCalled()
		const error = new Error('Please try again.')
		mocks.post.mockRejectedValueOnce(error)
		await fireEvent.input(email, { target: { value: 'customer@example.com' } })
		await fireEvent.submit(form)
		await waitFor(() => expect(log).toHaveBeenCalledWith('newsletter', error))
		expect(screen.getByRole('button', { name: 'Subscribe' })).toBeEnabled()
		expect(email).toHaveValue('customer@example.com')
	})

	it('positions the decorative wordmark light relative to the pointer', async () => {
		const { container } = render(RyansJewelsFooter)
		const wordmark = container.querySelector<HTMLElement>('.rj-foot-wordmark')!
		vi.spyOn(wordmark, 'getBoundingClientRect').mockReturnValue({ left: 20, top: 30 } as DOMRect)
		await fireEvent(wordmark, new MouseEvent('pointermove', { clientX: 150, clientY: 80, bubbles: true }))
		expect(wordmark.style.getPropertyValue('--light-x')).toBe('130px')
		expect(wordmark.style.getPropertyValue('--light-y')).toBe('50px')
		expect(wordmark.closest('[aria-hidden]')).toHaveAttribute('aria-hidden', 'true')
	})
})
