import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/svelte'
import { existsSync } from 'node:fs'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import CustomPage from '../src/lib/theme/ryans-jewels/RyansJewelsCustomPage.svelte'
import { ryansJewelsNavContent } from '../src/lib/theme/ryans-jewels/nav-content.js'
import { ryansJewelsFooter } from '../src/lib/theme/ryans-jewels/footer-content.js'

const mocks = vi.hoisted(() => ({ create: vi.fn(), goto: vi.fn(), success: vi.fn(), error: vi.fn() }))
vi.mock('$lib/core/services/index.js', () => ({ enquiryService: { create: mocks.create } }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('svelte-sonner', () => ({ toast: { success: mocks.success, error: mocks.error } }))

beforeEach(() => { vi.clearAllMocks(); mocks.create.mockResolvedValue({}); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('connects the Custom menu, footer, all jewelry categories, builder and in-page design enquiry', () => {
	const { container } = render(CustomPage)
	expect(screen.getByRole('heading', { level: 1, name: 'Create with Ryan.' })).toBeInTheDocument()
	expect(ryansJewelsNavContent.information.find((link) => link.label === 'Custom')?.href).toBe('/custom')
	expect(ryansJewelsFooter.columns.flatMap((column) => column.links).find((link) => link.label === 'Customise Design')?.href).toBe('/custom')
	expect(screen.getByRole('link', { name: 'Design your ring' })).toHaveAttribute('href', '/ring-builder')
	const styles = screen.getByRole('region', { name: 'Start with a piece you love.' })
	for (const name of ['Rings', 'Earrings', 'Pendants', 'Bracelets', 'Necklaces']) {
		expect(within(styles).getByRole('link', { name: `Explore ${name.toLowerCase()}` }).getAttribute('href')).toMatch(/^\/products\?/)
	}
	expect(screen.getByRole('link', { name: 'Explore all jewelry' })).toHaveAttribute('href', '/products')
	const video = screen.getByLabelText('Custom jewelry workshop video')
	expect(video).toHaveAttribute('poster', '/ryans-jewels/custom/design-workshop-poster-v1.webp')
	expect(existsSync('static/ryans-jewels/custom/design-workshop-banner-v1.mp4')).toBe(true)
	for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) expect(container.querySelector(link.getAttribute('href')!)).not.toBeNull()
	for (const image of container.querySelectorAll<HTMLImageElement>('img[src^="/"]')) expect(existsSync(`static${image.getAttribute('src')}`)).toBe(true)
})

async function fillEnquiry() {
	await fireEvent.input(screen.getByRole('textbox', { name: 'Your name' }), { target: { value: 'Test Customer' } })
	await fireEvent.input(screen.getByRole('textbox', { name: 'Email or phone number' }), { target: { value: 'customer@example.com' } })
	await fireEvent.input(screen.getByRole('textbox', { name: 'What would you like to create?' }), { target: { value: 'An oval diamond pendant in yellow gold.' } })
	await fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
}

it('submits a custom design through the existing enquiry service', async () => {
	render(CustomPage)
	await fillEnquiry()
	await waitFor(() => expect(mocks.goto).toHaveBeenCalledWith('/enquiry/success'))
	expect(mocks.create).toHaveBeenCalledWith({ name: 'Test Customer', email: 'customer@example.com', phone: '', message: 'An oval diamond pendant in yellow gold.', productId: '' })
})

it('keeps the customer idea and allows retry when an enquiry fails', async () => {
	mocks.create.mockRejectedValueOnce(new Error('Please try again.'))
	render(CustomPage)
	await fillEnquiry()
	await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('Please try again.'))
	expect(screen.getByRole('textbox', { name: 'What would you like to create?' })).toHaveValue('An oval diamond pendant in yellow gold.')
	expect(screen.getByRole('button', { name: 'Send enquiry' })).toBeEnabled()
	expect(mocks.goto).not.toHaveBeenCalled()
})

it('connects the entire personal banner and both diamond-origin options to Ring Studio', () => {
	render(CustomPage)
	expect(screen.getByRole('link', { name: 'Create from scratch' })).toHaveAttribute('href', '/ring-builder')
	expect(screen.getByRole('link', { name: 'Create your own ring in the Ring Studio' })).toHaveAttribute('href', '/ring-builder')
	for (const [name, origin] of [['Lab-grown diamond', 'lab-grown'], ['Natural diamond', 'natural']]) {
		const href = screen.getByRole('link', { name }).getAttribute('href')!
		expect(new URL(href, 'http://shop.test').searchParams.get('origin')).toBe(origin)
	}
})
