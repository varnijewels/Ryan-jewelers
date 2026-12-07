import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ goto: vi.fn(), autocomplete: vi.fn(), afterNavigate: vi.fn() }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto, afterNavigate: mocks.afterNavigate }))
vi.mock('$app/state', () => ({ page: { data: { store: { id: 'store-1', currency: { code: 'USD' } } } } }))
import RjSearch from '../src/lib/theme/ryans-jewels/RjSearch.svelte'

beforeEach(() => {
	vi.clearAllMocks()
	mocks.autocomplete.mockImplementation(async ({ query }) => ({ data: query === 'diamond' ? [{ title: 'Diamond pendant', slug: 'diamond-pendant', thumbnail: '/pendant.webp', price: 125 }] : [] }))
	mocks.goto.mockResolvedValue(undefined)
	vi.stubGlobal('fetch', vi.fn(async (input) => {
		const data = await mocks.autocomplete({ query: new URL(String(input), 'http://localhost').searchParams.get('search') })
		return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } })
	}))
})
afterEach(() => { vi.unstubAllGlobals() })
async function openSearch() {
	const trigger = screen.getByRole('button', { name: 'Search products' })
	trigger.focus(); await fireEvent.click(trigger)
	return screen.findByRole('dialog', { name: 'Search jewelry' })
}

describe('Ryan full-width slide-down search', () => {
	it('opens a focused search bar and restores focus when closed', async () => {
		const onOpen = vi.fn()
		render(RjSearch, { onOpen })
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		await openSearch()
		expect(onOpen).toHaveBeenCalledOnce()
		expect(screen.queryByRole('heading', { name: 'Search results' })).not.toBeInTheDocument()
		await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus())
		await fireEvent.click(screen.getByRole('button', { name: 'Close search' }))
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		await waitFor(() => expect(screen.getByRole('button', { name: 'Search products' })).toHaveFocus())
		expect(mocks.autocomplete).not.toHaveBeenCalled()
	})
	it('loads real autocomplete results, closes on selection and resets on reopening', async () => {
		render(RjSearch); await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'diamond' } })
		expect(screen.getByRole('status')).toHaveTextContent('Searching…')
		const result = await screen.findByRole('link', { name: /Diamond pendant/ })
		expect(mocks.autocomplete).toHaveBeenCalledWith({ query: 'diamond' })
		expect(fetch).toHaveBeenCalledWith('/api/ms-autocomplete/products?search=diamond', { headers: { 'x-litekart-store': 'store-1' } })
		expect(result).toHaveAttribute('href', '/products/diamond-pendant')
		result.addEventListener('click', event => event.preventDefault(), { once: true })
		await fireEvent.click(result)
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		await openSearch(); expect(screen.getByRole('searchbox')).toHaveValue('')
	})
	it('submits an encoded query and closes the panel', async () => {
		render(RjSearch); await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: ' rings & diamonds ' } })
		await fireEvent.submit(screen.getByRole('search'))
		expect(mocks.goto).toHaveBeenCalledWith('/products?search=rings%20%26%20diamonds')
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
	})
	it('does not navigate or call the API for a blank query', async () => {
		render(RjSearch); await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: '   ' } })
		await fireEvent.submit(screen.getByRole('search'))
		expect(mocks.goto).not.toHaveBeenCalled(); expect(mocks.autocomplete).not.toHaveBeenCalled()
		expect(screen.getByRole('searchbox')).toHaveFocus()
	})
	it('closes with Escape without adding page history', async () => {
		const pushState = vi.spyOn(history, 'pushState')
		render(RjSearch); await openSearch()
		await fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' })
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
		expect(pushState).not.toHaveBeenCalled(); pushState.mockRestore()
	})
	it('keeps the latest results when an older request completes last', async () => {
		let finishFirst!: (value: any) => void
		mocks.autocomplete.mockImplementation(({ query }) => query === 'diamond' ? new Promise(resolve => { finishFirst = resolve }) : Promise.resolve({ data: [{ title: 'Gold ring', slug: 'gold-ring' }] }))
		render(RjSearch); await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'diamond' } })
		await waitFor(() => expect(mocks.autocomplete).toHaveBeenCalledWith({ query: 'diamond' }))
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'gold' } })
		expect(await screen.findByRole('link', { name: 'Gold ring' })).toBeInTheDocument()
		finishFirst({ data: [{ title: 'Old result', slug: 'old-result' }] })
		await new Promise(resolve => setTimeout(resolve, 0))
		await waitFor(() => expect(screen.queryByRole('link', { name: 'Old result' })).not.toBeInTheDocument())
		expect(screen.getByRole('link', { name: 'Gold ring' })).toBeInTheDocument()
	})
	it('shows a usable fallback on API failure and a clear empty state', async () => {
		mocks.autocomplete.mockRejectedValueOnce(new Error('Network down'))
		render(RjSearch); await openSearch()
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'diamond' } })
		expect(await screen.findByRole('alert')).toHaveTextContent('Search is unavailable')
		expect(screen.getByRole('link', { name: 'Explore all jewelry' })).toHaveAttribute('href', '/products')
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'no match' } })
		expect(await screen.findByText(/No products found/)).toBeInTheDocument()
	})
})
