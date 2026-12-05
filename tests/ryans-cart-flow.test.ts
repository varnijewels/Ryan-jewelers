import { describe, expect, it, vi } from 'vitest'
import { addSelectionToCart, cartItemHref, checkoutBusy } from '../src/lib/theme/ryans-jewels/cart-flow.js'
import { cartMetalChoices, changeCartMetal } from '../src/lib/theme/ryans-jewels/cart-metal.js'
import { addressError, blankCheckoutAddress, normalizeCheckoutAddress, saveCheckoutDetails } from '../src/lib/theme/ryans-jewels/checkout-address.js'

describe('Ryan cart drawer flow', () => {
	it('opens only after the selected variation is added and preserves other lines', async () => {
		const state = { cart: { lineItems: [{ productId: 'other', variantId: 'other', qty: 2 }] }, isOpen: false, addOrUpdate: vi.fn() }
		state.addOrUpdate.mockImplementation(async (selection) => state.cart.lineItems.push(selection))
		expect(await addSelectionToCart(state, { productId: 'ring', variantId: 'size-7-white', qty: 1 })).toBe(true)
		expect(state.isOpen).toBe(true)
		expect(state.cart.lineItems[0].qty).toBe(2)
	})
	it('confirms an add without opening the drawer when the card uses a notification', async () => {
		const open = vi.fn()
		const state = { cart: { lineItems: [] as any[] }, get isOpen() { return false }, set isOpen(value: boolean) { open(value) }, addOrUpdate: vi.fn() }
		state.addOrUpdate.mockImplementation(async (selection) => state.cart.lineItems.push(selection))
		expect(await addSelectionToCart(state, { productId: 'ring', variantId: 'v1', qty: 1 }, false)).toBe(true)
		expect(open).not.toHaveBeenCalled()
		expect(state.isOpen).toBe(false)
	})
	it('does not show a successful drawer when the shared API swallows an error', async () => {
		const state = { cart: { lineItems: [{ productId: 'ring', variantId: 'v1', qty: 1 }] }, isOpen: false, showCheckout: true, addOrUpdate: vi.fn().mockResolvedValue(undefined) }
		expect(await addSelectionToCart(state, { productId: 'ring', variantId: 'v1', qty: 1 })).toBe(false)
		expect(state.isOpen).toBe(false)
	})
	it('retains the selected variation in cart product links', () => {
		expect(cartItemHref({ slug: 'halo-ring', variantId: 'white-7' })).toBe('/products/halo-ring?variant_id=white-7')
	})
	it('blocks checkout while a line mutation is pending', () => {
		expect(checkoutBusy({ isUpdatingCart: false, updatingItem: { line1: true } })).toBe(true)
		expect(checkoutBusy({ isUpdatingCart: false, updatingItem: { line1: false } })).toBe(false)
	})
})

describe('Guest delivery details', () => {
	const address = { ...blankCheckoutAddress(), firstName: 'Test', lastName: 'Customer', address_1: '123 Test Street', city: 'Salisbury', state: 'MD', zip: '21801' }
	const details = { email: 'guest@example.com', phone: '4105550100', shipping: address, billing: { ...address, address_1: '456 Billing Street' }, sameBilling: true }
	function state() {
		const state: any = { cart: {} }
		state.updateEmail = vi.fn(async (contact) => { Object.assign(state.cart, contact) })
		state.updateShippingAddress = vi.fn(async (data) => { Object.assign(state.cart, data, { shippingAddressId: 'address1' }) })
		return state
	}
	it('accepts a US address without an OTP or landmark', () => {
		expect(addressError(address)).toBe('')
		expect(addressError({ ...address, zip: ' ' })).toBe('ZIP / postal code is required.')
		expect(normalizeCheckoutAddress({ city: ' Salisbury ' }).city).toBe('Salisbury')
	})
	it('saves guest contact and matching billing address before allowing payment', async () => {
		const cart = state()
		await saveCheckoutDetails(cart, details)
		expect(cart.updateEmail).toHaveBeenCalledWith({ email: details.email, phone: details.phone })
		expect(cart.updateShippingAddress).toHaveBeenCalledWith({ shippingAddress: address, billingAddress: address, isBillingAddressSameAsShipping: true })
	})
	it('preserves a separate billing address', async () => {
		const cart = state()
		await saveCheckoutDetails(cart, { ...details, sameBilling: false })
		expect(cart.cart.billingAddress.address_1).toBe('456 Billing Street')
	})
	it('stops before address submission if contact persistence fails', async () => {
		const cart = state()
		cart.updateEmail.mockRejectedValue(new Error('Contact service unavailable'))
		await expect(saveCheckoutDetails(cart, details)).rejects.toThrow('Contact service unavailable')
		expect(cart.updateShippingAddress).not.toHaveBeenCalled()
	})
	it('rejects an unconfirmed address save instead of advancing to payment', async () => {
		const cart = state()
		cart.updateShippingAddress.mockResolvedValue(undefined)
		await expect(saveCheckoutDetails(cart, details)).rejects.toThrow('Your address was not saved')
	})
})

describe('Cart metal choices and replacement', () => {
	const original = { id: 'white-line', productId: 'white', variantId: 'white-6', qty: 2 }
	const target = { productId: 'rose', variantId: 'rose-6' }
	const groups = [
		{ id: 'white', slug: 'white-ring', variantId: 'white-6', 'Metal Type': 'White Gold', Size: '6', Karat: '14K', Carat: '1.7', thumbnail: '/white.webp', images: '/white-side.webp' },
		{ id: 'rose', slug: 'rose-ring', variantId: 'rose-6', 'Metal Type': 'Rose Gold', Size: '6', Karat: '14K', Carat: '1.7', thumbnail: '/rose.webp', images: '/rose-side.webp' },
		{ id: 'yellow', slug: 'yellow-ring', variantId: 'yellow-7', 'Metal Type': 'Yellow Gold', Size: '7', Karat: '10K', Carat: '1.7', thumbnail: '/yellow.webp', images: '/yellow-side.webp' }
	]
	function state(extra: any[] = []) {
		const state: any = { cart: { lineItems: [{ ...original }, { id: 'other', productId: 'pendant', variantId: 'pendant', qty: 3 }, ...extra] }, updatingItem: {}, isUpdatingCart: false }
		state.addOrUpdate = vi.fn(async (selection) => {
			expect(checkoutBusy(state)).toBe(true)
			const line = state.cart.lineItems.find((line: any) => line.variantId === selection.variantId)
			if (line) line.qty += selection.qty
			else state.cart.lineItems.push({ id: 'replacement', ...selection })
		})
		state.update = vi.fn(async ({ lineId, qty }) => {
			expect(checkoutBusy(state)).toBe(true)
			if (qty === 0) state.cart.lineItems = state.cart.lineItems.filter((line: any) => line.id !== lineId)
			else state.cart.lineItems.find((line: any) => line.id === lineId).qty = qty
		})
		return state
	}
	it('ignores different photos and preserves size, karat and carat when selecting metal', () => {
		const choices = cartMetalChoices({ pg: groups, ag: { 'Metal Type': ['White Gold', 'Rose Gold', 'Yellow Gold'] } }, original)
		expect(choices.find((choice) => choice.selected)?.productId).toBe('white')
		expect(choices[1]).toMatchObject({ productId: 'rose', variantId: 'rose-6' })
		expect(choices[2].productId).toBe('')
	})
	it('preserves other native variant options without falling back to another size', () => {
		const variants = [{ id: 'white-6', options: [{ optionId: 'metal', value: 'White' }, { optionId: 'size', value: '6' }] }, { id: 'rose-7', options: [{ optionId: 'metal', value: 'Rose' }, { optionId: 'size', value: '7' }] }]
		const choices = cartMetalChoices({ id: 'white', options: [{ id: 'metal', title: 'Metal Color', values: [{ value: 'White' }, { value: 'Rose' }] }], variants }, original)
		expect(choices[0].selected).toBe(true)
		expect(choices[1].variantId).toBe('')
	})
	it('confirms the new variant before removing the old line and preserves unrelated items', async () => {
		const cart = state()
		await changeCartMetal(cart, original, target, 20)
		expect(cart.cart.lineItems).toEqual([{ id: 'other', productId: 'pendant', variantId: 'pendant', qty: 3 }, { id: 'replacement', ...target, qty: 2 }])
		expect(checkoutBusy(cart)).toBe(false)
	})
	it('merges with an existing selected metal while keeping the total quantity', async () => {
		const cart = state([{ id: 'rose-existing', ...target, qty: 3 }])
		await changeCartMetal(cart, original, target, 10)
		expect(cart.cart.lineItems.find((line: any) => line.id === 'rose-existing').qty).toBe(5)
	})
	it('leaves the original in place when an add silently fails', async () => {
		const cart = state(); cart.addOrUpdate.mockResolvedValue(undefined)
		await expect(changeCartMetal(cart, original, target)).rejects.toThrow('original piece is still')
		expect(cart.update).not.toHaveBeenCalled()
		expect(cart.cart.lineItems[0]).toEqual(original)
		expect(checkoutBusy(cart)).toBe(false)
	})
	it('rolls back the added metal if removing the original fails', async () => {
		const cart = state([{ id: 'rose-existing', ...target, qty: 3 }])
		cart.update.mockImplementationOnce(async () => undefined)
		await expect(changeCartMetal(cart, original, target)).rejects.toThrow('original piece is still')
		expect(cart.cart.lineItems.find((line: any) => line.id === 'rose-existing').qty).toBe(3)
		expect(cart.cart.lineItems[0]).toEqual(original)
		expect(checkoutBusy(cart)).toBe(false)
	})
	it('undoes an add when the API returns an unexpected quantity', async () => {
		const cart = state(); cart.addOrUpdate.mockImplementation(async () => cart.cart.lineItems.push({ id: 'replacement', ...target, qty: 1 }))
		await expect(changeCartMetal(cart, original, target)).rejects.toThrow('original piece is still')
		expect(cart.cart.lineItems.map((line: any) => line.id)).toEqual(['white-line', 'other'])
	})
	it('reports both metals clearly if rollback fails, keeping the original safe', async () => {
		const cart = state(); cart.update.mockResolvedValue(undefined)
		await expect(changeCartMetal(cart, original, target)).rejects.toThrow('Both metals are in your bag')
		expect(cart.cart.lineItems[0]).toEqual(original)
		expect(checkoutBusy(cart)).toBe(false)
	})
	it('rejects unavailable stock or concurrent changes before modifying the cart', async () => {
		const cart = state()
		await expect(changeCartMetal(cart, original, target, 1)).rejects.toThrow('quantity selected')
		cart.updatingItem.other = true
		await expect(changeCartMetal(cart, original, target)).rejects.toThrow('Please wait')
		expect(cart.addOrUpdate).not.toHaveBeenCalled()
	})
})
