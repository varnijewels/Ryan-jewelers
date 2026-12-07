import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { shippingContextKey } from '../src/lib/theme/ryans-jewels/shipping-checkout.js'

const mode = vi.hoisted(() => ({ dev: true }))
vi.mock('$app/environment', () => ({ get dev() { return mode.dev } }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
vi.mock('$app/navigation', () => ({ goto: vi.fn() }))
vi.mock('$lib/core/utils/index.js', () => ({ formatPrice: (value: number) => '$' + value.toFixed(2) }))
vi.mock('svelte-sonner', () => ({ toast: { success: vi.fn() } }))
import Payment from '../src/lib/theme/ryans-jewels/RyansJewelsPaymentPage.svelte'

function setup() {
	const cart = { id: 'cart1', subtotal: 100, total: 127, shippingRateId: 'worldwide', shippingCharges: 27, email: 'customer@example.com', shippingAddressId: 'address1', shippingAddress: { firstName: 'Test', lastName: 'Customer', address_1: 'Test Street', city: 'Surat', state: 'Gujarat', zip: '395010', countryCode: 'IN' }, lineItems: [{ id: 'line1', title: 'Ring', qty: 1, price: 100 }] }
	const rate = { id: 'worldwide', name: 'Worldwide shipping', base_rate: 27 }
	const paymentModule = { SELECTED_PG_CODE: 'stripe', listOfPaymentMethods: [{ code: 'stripe', name: 'Stripe' }], shippingStatus: { key: shippingContextKey(cart), data: [rate], loading: false, saving: false, error: '' }, shippingRates: { data: [rate] }, placeOrder: vi.fn().mockResolvedValue(undefined), handlePaymentMethodChange: vi.fn() }
	return { cartState: { cart, hasLoaded: Promise.resolve() }, paymentModule }
}

beforeEach(() => { mode.dev = true })
describe('Worldwide shipping preview and real checkout', () => {
	it('shows $10 worldwide shipping locally without submitting demo prices for payment', async () => {
		const props = setup()
		render(Payment, props)
		expect(await screen.findByText('Fixed shipping to all countries · Local demo')).toBeInTheDocument()
		expect(screen.getAllByText('$10.00')).toHaveLength(2)
		expect(screen.getByText('$110.00')).toBeInTheDocument()
		const button = screen.getByRole('button', { name: 'Demo checkout' })
		expect(button).toBeDisabled()
		await fireEvent.click(button)
		expect(props.paymentModule.placeOrder).not.toHaveBeenCalled()
		expect(props.cartState.cart.shippingCharges).toBe(27)
	})
	it('uses the configured backend price in production and allows the existing payment flow', async () => {
		mode.dev = false
		const props = setup()
		render(Payment, props)
		expect(await screen.findByText('$127.00')).toBeInTheDocument()
		expect(screen.getAllByText('$27.00')).toHaveLength(2)
		expect(screen.queryByText(/Local demo/)).not.toBeInTheDocument()
		const button = screen.getByRole('button', { name: 'Continue to secure payment' })
		expect(button).toBeEnabled()
		await fireEvent.click(button)
		await waitFor(() => expect(props.paymentModule.placeOrder).toHaveBeenCalledOnce())
	})
})
