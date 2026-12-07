import { fireEvent, render, screen } from '@testing-library/svelte'
import { describe, expect, it, vi } from 'vitest'
const { invalidateAll } = vi.hoisted(() => ({ invalidateAll: vi.fn().mockResolvedValue(undefined) }))
vi.mock('$app/navigation', () => ({ invalidateAll }))
vi.mock('$app/state', () => ({ navigating: { to: null }, page: { url: new URL('https://shop.test/order-tracking'), data: {}, params: {} } }))
vi.mock('$lib/core/stores/index.js', () => ({ getUserState: () => ({ user: null }) }))
import Tracking from '../src/lib/theme/ryans-jewels/RyansJewelsTrackOrderPage.svelte'

const data = { mode: 'guest', signedIn: false, orderNumber: '', otp: '', email: '', orders: [], message: '', signInRequired: false }
describe('Ryan tracking page', () => {
	it('shows an accessible guest lookup form and sign-in option', () => {
		render(Tracking, { data })
		expect(screen.getByLabelText('Tracking code / OTP')).toHaveAttribute('name', 'otp')
		expect(screen.getByLabelText('Checkout email')).toHaveAttribute('type', 'email')
		expect(screen.getByRole('button', { name: 'Track order' }).closest('form')).toHaveAttribute('action', '/order-tracking')
		expect(screen.getByRole('link', { name: /Sign in to view/ })).toHaveAttribute('href', expect.stringContaining('redirect=%2Forder-tracking'))
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
	})
	it('shows the order number form for signed-in customers', () => {
		render(Tracking, { data: { ...data, mode: 'account', signedIn: true, orderNumber: 'RJ-123' } })
		expect(screen.getByLabelText('Order number')).toHaveValue('RJ-123')
		expect(screen.queryByLabelText('Tracking code / OTP')).not.toBeInTheDocument()
		expect(screen.getByRole('link', { name: /View my orders/ })).toHaveAttribute('href', '/my/orders')
	})
	it('shows real shipment details and updates without fabricated estimates', () => {
		render(Tracking, { data: { ...data, orders: [{ id: 'order-1', orderNo: 'RJ-123', status: 'shipped', fulfillment: { trackingNumber: 'TEST-TRACKING-123', courierName: 'Test Carrier' }, tracking: [{ status: 'shipped', createdAt: '2026-12-07', location: 'Salisbury' }] }] } })
		expect(screen.getByText('TEST-TRACKING-123')).toBeInTheDocument()
		expect(screen.getByText('Test Carrier')).toBeInTheDocument()
		expect(screen.getByText('Salisbury')).toBeInTheDocument()
		expect(screen.getByText('We’ll update you when available')).toBeInTheDocument()
		expect(screen.queryByText('California, USA')).not.toBeInTheDocument()
	})
	it('shows a helpful error while keeping the lookup form available', () => {
		render(Tracking, { data: { ...data, message: 'Order not found. Please check your details and try again.' } })
		expect(screen.getByRole('alert')).toHaveTextContent('Order not found')
		expect(screen.getByRole('button', { name: 'Track order' })).toBeEnabled()
	})
})

it('shows each actual package status separately from the order status', () => {
	render(Tracking, { data: { ...data, orders: [{ id: 'order-1', status: 'processing', fulfillments: [{ id: 'shipment-1', trackingNumber: 'TEST-123', shippingStatus: 'delivered', trackingUrl: 'https://carrier.example/TEST-123' }, { id: 'shipment-2', trackingNumber: 'TEST-456', shippingStatus: 'in_transit' }] }] } })
	expect(screen.getByRole('region', { name: 'Package 1' })).toHaveTextContent('Delivered')
	expect(screen.getByRole('region', { name: 'Package 2' })).toHaveTextContent('In Transit')
	expect(screen.getByRole('link', { name: 'Track with carrier' })).toHaveAttribute('href', 'https://carrier.example/TEST-123')
})

it('refreshes the server lookup and lets customers retry if refreshing fails', async () => {
	invalidateAll.mockRejectedValueOnce(new Error('Offline'))
	render(Tracking, { data: { ...data, orders: [{ id: 'order-1', status: 'processing' }] } })
	await fireEvent.click(screen.getByRole('button', { name: 'Refresh status' }))
	expect(await screen.findByRole('alert')).toHaveTextContent('Unable to refresh')
	await fireEvent.click(screen.getByRole('button', { name: 'Refresh status' }))
	expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('allows a signed-in customer to search by AWB and retains the submitted lookup mode', async () => {
	render(Tracking, { data: { ...data, mode: 'account', signedIn: true, lookup: 'tracking', trackingNumber: '1Z999TEST123' } })
	expect(screen.getByRole('combobox', { name: 'Search by' })).toHaveValue('tracking')
	expect(screen.getByLabelText('Courier tracking number / AWB')).toHaveValue('1Z999TEST123')
	expect(screen.getByLabelText('Courier tracking number / AWB')).toHaveAttribute('name', 'tracking')
	await fireEvent.change(screen.getByRole('combobox', { name: 'Search by' }), { target: { value: 'order' } })
	expect(screen.getByLabelText('Order number')).toHaveAttribute('name', 'order')
})
