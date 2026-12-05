import { fireEvent, render, screen, within } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { catalogNavigation } from '../src/lib/theme/ryans-jewels/catalog-navigation.js'
import Listing from '../src/lib/theme/ryans-jewels/RyansJewelsListingPage.svelte'

const state = vi.hoisted(() => ({
	page: { url: new URL('https://test/products?categories=engagement&page=3'), params: {}, data: {} as any },
	navigating: { to: null },
	goto: vi.fn().mockResolvedValue(undefined)
}))
vi.mock('$app/state', () => ({ page: state.page, navigating: state.navigating }))
vi.mock('$app/navigation', () => ({ goto: state.goto }))
vi.mock('$lib/components/product-catalogue/listing-grid.svelte', () => import('../src/lib/components/ui/skeleton/skeleton.svelte'))

describe('Ryan listing UI retains existing shopping controls', () => {
	beforeEach(() => {
		state.goto.mockClear()
		state.page.url = new URL('https://test/products?categories=engagement&page=3')
		state.page.data = {
			products: { data: [], count: 24, facets: { priceStat: { min: 690, max: 7290 } } },
			ryanFilterOptions: [{ key: 'uiMaterial', label: 'Metal color', values: ['White Gold', 'Yellow Gold'] }, { key: 'uiShape', label: 'Diamond shape', values: ['Round', 'Baguette'] }, { key: 'uiKarat', label: 'Gold purity', values: ['10K', '14K'] }]
		}
	})

	it('shows the collection header and keeps filter and sort navigation connected', async () => {
		render(Listing)
		expect(screen.getByRole('heading', { name: 'Engagement Rings', level: 1 })).toBeInTheDocument()
		expect(screen.getByText('24 designs')).toBeInTheDocument()
		const collections = screen.getByRole('navigation', { name: 'Browse jewelry collections' })
		expect(within(collections).getByRole('link', { name: 'Rings' })).toHaveAttribute('aria-current', 'page')
		expect(screen.queryByRole('checkbox', { name: 'White Gold' })).not.toBeInTheDocument()
		await fireEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }))
		await fireEvent.click(screen.getByRole('checkbox', { name: 'White Gold' }))
		let target = state.goto.mock.calls.at(-1)![0] as URL
		expect(target.searchParams.get('uiMaterial')).toBe('White Gold')
		expect(target.searchParams.get('categories')).toBe('engagement')
		expect(target.searchParams.has('page')).toBe(false)
		await fireEvent.click(screen.getByRole('button', { name: 'View results' }))
		await fireEvent.change(screen.getByRole('combobox', { name: 'Sort products' }), { target: { value: 'price:asc' } })
		target = state.goto.mock.calls.at(-1)![0] as URL
		expect(target.searchParams.get('sort')).toBe('price:asc')
	})

	it('shows earring imagery and copy on the cluster category rather than a generic ring banner', () => {
		state.page.url = new URL('https://test/products?categories=cluster-circle-earrings,women-cluster-circle-earrings')
		render(Listing)
		expect(screen.getByRole('heading', { name: 'Cluster & Circle Earrings', level: 1 })).toBeInTheDocument()
		expect(screen.getByRole('img', { name: /Diamond earrings worn/ })).toHaveAttribute('src', '/ryans-jewels/home/campaign/solitaire-studs-model-v2.webp')
		expect(screen.getByText(/Discover circle and cluster earrings/)).toBeInTheDocument()
		expect(within(screen.getByRole('navigation', { name: 'Browse jewelry collections' })).getByRole('link', { name: 'Earrings' })).toHaveAttribute('aria-current', 'page')
	})

	it('shows the complete category hierarchy in filters and removes the circular category showcase', async () => {
		state.page.url = new URL('https://test/products?categories=women-halo-earrings,halo-earrings')
		state.page.data.ryanSubcategories = [{ name: 'Fancy Earrings', href: '/products?categories=fancy-earrings', image: '/fancy-earrings.webp' }]
		render(Listing)
		await fireEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }))
		const tree = screen.getByRole('navigation', { name: 'Filter by category' })
		for (const category of catalogNavigation) {
			expect(tree.querySelector(`a[href="${category.href}"]`)).toBeInTheDocument()
			for (const child of category.children) expect(tree.querySelector(`a[href="${child.href}"]`)).toBeInTheDocument()
		}
		const selected = within(tree).getByRole('link', { name: 'Halo Earrings' })
		expect(selected).toHaveAttribute('aria-current', 'page')
		expect(selected.closest('details')).toHaveAttribute('open')
		expect(within(tree).getByRole('link', { name: 'Earrings' })).toHaveAttribute('href', '/products?categories=women')
		expect(screen.queryByRole('navigation', { name: /Shop .* by style/ })).not.toBeInTheDocument()
		for (const category of catalogNavigation) for (const child of category.children) {
			const link = tree.querySelector(`a[href="${child.href}"]`)!
			expect(link.querySelector('img')).toHaveAttribute('src', child.image)
			expect(link.querySelector('img')).toHaveAttribute('alt', '')
		}
	})

	it('offers visual metal and shape choices and closes through the backdrop or results action', async () => {
		const { container } = render(Listing)
		const trigger = screen.getByRole('button', { name: 'Filters', exact: true })
		await fireEvent.click(trigger)
		expect(trigger).toHaveAttribute('aria-expanded', 'true')
		expect(document.body.style.overflow).toBe('hidden')
		const round = screen.getByRole('checkbox', { name: 'Round' })
		expect(round.closest('label')?.querySelector('img')).toHaveAttribute('src', '/ryans-jewels/shapes/real/round.jpg')
		expect(screen.getByRole('checkbox', { name: 'Baguette' }).closest('label')?.querySelector('img')).toBeNull()
		await fireEvent.click(round)
		expect((state.goto.mock.calls.at(-1)![0] as URL).searchParams.get('uiShape')).toBe('Round')
		await fireEvent.click(container.querySelector('.filter-backdrop')!)
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		expect(trigger).toHaveFocus()
		await fireEvent.click(trigger)
		await fireEvent.click(screen.getByRole('button', { name: 'View results' }))
		expect(trigger).toHaveAttribute('aria-expanded', 'false')
		expect(document.body.style.overflow).toBe('')
	})

	it('keeps selected-filter removal and the side drawer accessible at every viewport', async () => {
		state.page.url = new URL('https://test/products?categories=engagement&uiMaterial=White%20Gold')
		render(Listing)
		await fireEvent.click(screen.getByRole('button', { name: 'Remove White Gold filter' }))
		const target = state.goto.mock.calls.at(-1)![0] as URL
		expect(target.searchParams.has('uiMaterial')).toBe(false)
		expect(target.searchParams.get('categories')).toBe('engagement')
		const trigger = screen.getByRole('button', { name: 'Filters (1)' })
		await fireEvent.click(trigger)
		const dialog = screen.getByRole('dialog', { name: 'Product filters' })
		expect(within(dialog).getByRole('button', { name: 'Close filters' })).toHaveFocus()
		await fireEvent.keyDown(window, { key: 'Escape' })
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		expect(trigger).toHaveFocus()
		expect(document.body.style.overflow).toBe('')
	})
 it('keeps slider handles and price fields synchronized and applies only the changed bounds', async () => {
  render(Listing)
  await fireEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }))
  const low = screen.getByRole('slider', { name: 'Minimum price slider' })
  const high = screen.getByRole('slider', { name: 'Maximum price slider' })
  expect(low).toHaveAttribute('aria-valuenow', '690')
  expect(high).toHaveAttribute('aria-valuenow', '7290')
  expect(screen.getByRole('spinbutton', { name: 'Minimum price' })).toHaveValue(690)
  await fireEvent.keyDown(low, { key: 'ArrowRight' })
  expect(screen.getByRole('spinbutton', { name: 'Minimum price' })).toHaveValue(690.01)
  let target = state.goto.mock.calls.at(-1)![0] as URL
  expect(target.searchParams.get('priceFrom')).toBe('690.01')
  expect(target.searchParams.has('priceTo')).toBe(false)
  expect(target.searchParams.get('categories')).toBe('engagement')
  expect(target.searchParams.has('page')).toBe(false)
  await fireEvent.keyDown(high, { key: 'ArrowLeft' })
  expect(screen.getByRole('spinbutton', { name: 'Maximum price' })).toHaveValue(7289.99)
  target = state.goto.mock.calls.at(-1)![0] as URL
  expect(target.searchParams.get('priceTo')).toBe('7289.99')
  await fireEvent.keyDown(low, { key: 'Home' })
  await fireEvent.keyDown(high, { key: 'End' })
  target = state.goto.mock.calls.at(-1)![0] as URL
  expect(target.searchParams.has('priceFrom')).toBe(false)
  expect(target.searchParams.has('priceTo')).toBe(false)
 })

 it('validates typed prices and shows gold purity with the same swatch treatment as metals', async () => {
  render(Listing)
  await fireEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }))
  const low = screen.getByRole('spinbutton', { name: 'Minimum price' })
  const high = screen.getByRole('spinbutton', { name: 'Maximum price' })
  await fireEvent.input(low, { target: { value: '9000' } })
  await fireEvent.input(high, { target: { value: '100' } })
  await fireEvent.submit(low.closest('form')!)
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid minimum price below the maximum.')
  expect(state.goto).not.toHaveBeenCalled()
  await fireEvent.input(low, { target: { value: '1200.50' } })
  await fireEvent.input(high, { target: { value: '2500' } })
  await fireEvent.keyDown(high, { key: 'Enter' })
  const target = state.goto.mock.calls.at(-1)![0] as URL
  expect(Number(target.searchParams.get('priceFrom'))).toBe(1200.5)
  expect(target.searchParams.get('priceTo')).toBe('2500')
  const purity = screen.getByRole('checkbox', { name: '14K Gold' })
  expect(purity.closest('label')?.querySelector('.filter-metal-swatch')).toBeInTheDocument()
  await fireEvent.click(purity)
  expect((state.goto.mock.calls.at(-1)![0] as URL).searchParams.get('uiKarat')).toBe('14K')
 })

 it('disables the price slider when no catalog price bounds are available', async () => {
  delete state.page.data.products.facets
  render(Listing)
  await fireEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }))
  expect(screen.getByRole('slider', { name: 'Minimum price slider' })).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('slider', { name: 'Maximum price slider' })).toHaveAttribute('aria-disabled', 'true')
 })

})
