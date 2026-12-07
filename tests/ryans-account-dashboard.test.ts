import { fireEvent, render, screen } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ list: vi.fn() }))
vi.mock('$lib/core/services/index.js', () => ({ orderService: { list: mocks.list } }))
vi.mock('$lib/core/stores/index.js', () => ({ getUserState: () => ({ user: { id: 'user-1', firstName: 'Asha', lastName: 'Patel', email: 'asha@example.test' } }) }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
import Dashboard from '../src/lib/theme/ryans-jewels/RyansJewelsAccountDashboard.svelte'
const orders = { data: [{ id: 'order-1', orderNo: 'RJ-123', status: 'Delivered', lineItems: [{ id: 'item-1', title: 'Emerald ring', price: 250, qty: 1 }] }] }
beforeEach(() => { vi.clearAllMocks(); mocks.list.mockResolvedValue(orders) })
describe('Ryan account overview', () => {
	it('loads customer orders, supports search and status filters, and links to real account pages', async () => {
		render(Dashboard); const order = await screen.findByRole('link', { name: 'Emerald ring' })
		expect(order).toHaveAttribute('href', '/my/orders/RJ-123')
		expect(mocks.list).toHaveBeenCalledWith({ page: 1, q: '', sort: '-createdAt' })
		expect(screen.getByRole('link', { name: 'Track order' })).toHaveAttribute('href', '/order-tracking?order=RJ-123')
		expect(screen.getByRole('link', { name: /Your wishlist/ })).toHaveAttribute('href', '/my/wishlist')
		await fireEvent.change(screen.getByLabelText('Filter orders'), { target: { value: 'processing' } })
		expect(screen.getByText('No matching orders.')).toBeInTheDocument()
		await fireEvent.change(screen.getByLabelText('Filter orders'), { target: { value: 'all' } })
		await fireEvent.input(screen.getByLabelText('Search order history'), { target: { value: 'RJ-123' } })
		expect(screen.getByRole('link', { name: 'Emerald ring' })).toBeInTheDocument()
	})
	it('keeps an empty account free of fabricated test orders', async () => {
		mocks.list.mockResolvedValue({ data: [] }); render(Dashboard)
		expect(await screen.findByText('Your next chapter starts here.')).toBeInTheDocument()
		expect(screen.queryByText('RJ-TEST-0911')).not.toBeInTheDocument()
	})
	it('offers retry after an order loading failure', async () => {
		mocks.list.mockRejectedValueOnce(new Error('Cannot load orders')); render(Dashboard)
		expect(await screen.findByRole('alert')).toHaveTextContent('Cannot load orders')
		await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
		expect(await screen.findByRole('link', { name: 'Emerald ring' })).toBeInTheDocument()
	})
})

it('shows sparse backend orders without inventing product details or a zero price', async () => {
	mocks.list.mockResolvedValue({ data: [{ id: 'parent-order-1', status: 'Created' }] })
	render(Dashboard)
	expect(await screen.findByRole('link', { name: 'Order parent-order-1', exact: true })).toHaveAttribute('href', '/my/orders/parent-order-1')
	expect(screen.queryByText('$0.00')).not.toBeInTheDocument()
	await fireEvent.change(screen.getByLabelText('Filter orders'), { target: { value: 'processing' } })
	await fireEvent.input(screen.getByLabelText('Search order history'), { target: { value: 'parent-order-1' } })
	expect(screen.getByRole('link', { name: 'Order parent-order-1', exact: true })).toBeInTheDocument()
})
