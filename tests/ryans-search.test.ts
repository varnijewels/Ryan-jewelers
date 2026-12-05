import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
	goto: vi.fn(),
	autocomplete: vi.fn(),
	afterNavigate: vi.fn(),
	page: { data: { store: { currency: { code: 'USD' } }, navigation: { collectionProducts: [{ name: 'Oval diamond ring', href: '/products/oval-ring', thumbnail: '/ring.webp' }] } } }
}))

vi.mock('$app/navigation', () => ({ goto: mocks.goto, afterNavigate: mocks.afterNavigate }))
vi.mock('$app/state', () => ({ page: mocks.page }))
vi.mock('../node_modules/@misiki/kitcommerce-core/dist/services/index.js', () => ({
	meilisearchService: { searchAutoComplete: mocks.autocomplete }
}))
vi.mock('$lib/core/composables/index.js', async () => ({
	MsSearchRenderer: (await import('../node_modules/@misiki/kitcommerce-core/dist/composables/ms-search-renderer.svelte')).default
}))

import RjSearch from '../src/lib/theme/ryans-jewels/RjSearch.svelte'

beforeEach(() => {
	vi.clearAllMocks()
	mocks.autocomplete.mockImplementation(async ({ query }) => ({ data: query === 'diamond' ? [{ title: 'Diamond pendant', slug: 'diamond-pendant', thumbnail: '/pendant.webp', price: 125 }] : [] }))
	mocks.goto.mockResolvedValue(undefined)
})

async function openSearch() {
	const trigger = screen.getByRole('button', { name: 'Search products' })
	trigger.focus()
	await fireEvent.click(trigger)
	return screen.findByRole('dialog', { name: 'Search jewelry' })
}

describe('Ryan slide-down search', () => {
	it('opens with real recommendations, focuses the input, and restores focus on close', async () => {
		const onOpen = vi.fn()
		render(RjSearch, { onOpen })
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		await openSearch()
		expect(onOpen).toHaveBeenCalledOnce()
		expect(screen.getByRole('link', { name: 'Oval diamond ring' })).toHaveAttribute('href', '/products/oval-ring')
		await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus())
		await fireEvent.click(screen.getByRole('button', { name: 'Close search' }))
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		await waitFor(() => expect(screen.getByRole('button', { name: 'Search products' })).toHaveFocus())
	})

	it('uses the existing autocomplete and closes when a product is chosen', async () => {
		render(RjSearch)
		await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'diamond' } })
		const result = await screen.findByRole('link', { name: /Diamond pendant/ })
		expect(mocks.autocomplete).toHaveBeenCalledWith({ query: 'diamond' })
		expect(result).toHaveAttribute('href', '/products/diamond-pendant')
		result.addEventListener('click', (event) => event.preventDefault(), { once: true })
		await fireEvent.click(result)
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		await openSearch()
		expect(screen.getByRole('searchbox')).toHaveValue('')
	})

	it('submits an encoded query and closes the panel', async () => {
		render(RjSearch)
		await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: ' rings & diamonds ' } })
		await fireEvent.submit(screen.getByRole('searchbox').closest('form')!)
		expect(mocks.goto).toHaveBeenCalledWith('/products?search=rings%20%26%20diamonds')
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
	})

	it('closes with Escape and leaves the page history unchanged', async () => {
		const pushState = vi.spyOn(history, 'pushState')
		render(RjSearch)
		await openSearch()
		await fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' })
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		expect(pushState).not.toHaveBeenCalled()
		pushState.mockRestore()
	})
})
