import { describe, expect, it, vi } from 'vitest'
import { normalizeCheckoutAddress } from '../src/lib/theme/ryans-jewels/checkout-address.js'
import { StorefrontCartService } from '../src/lib/core/services/cart-service.js'

const address = { firstName: 'Test', lastName: 'Customer', address_1: '123 Test Street', city: 'Salisbury', state: 'MD', countryCode: 'US', zip: '21801' }
function checkoutApi() {
    let created = 0
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body || '{}'))
        if (url === '/api/address') {
            // The real API returns 200 with an empty body when the id is omitted.
            if (!body.id) return new Response('', { status: 200 })
            return Response.json({ ...body, id: body.id === 'new' ? `address-${++created}` : body.id })
        }
        if (url === '/api/carts/cart-1' && init?.method === 'PATCH') return Response.json({ id: 'cart-1', ...body })
        throw new Error('Unexpected checkout request')
    })
    return { fetcher, service: new StorefrontCartService(fetcher) }
}

describe('checkout address API contract', () => {
    it('saves a new address without the empty JSON response and shares its id with billing', async () => {
        const { service, fetcher } = checkoutApi()
        const saved = await service.updateCart2({ cartId: 'cart-1', shippingAddress: address, billingAddress: address, isBillingAddressSameAsShipping: true } as any)
        expect(saved).toMatchObject({ shippingAddressId: 'address-1', billingAddressId: 'address-1' })
        expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toMatchObject({ ...address, id: 'new' })
        expect(fetcher.mock.calls.filter(([url]) => url === '/api/address')).toHaveLength(1)
        expect(address).not.toHaveProperty('id')
    })
    it('creates separate shipping and billing addresses when both ids are missing', async () => {
        const { service, fetcher } = checkoutApi()
        const saved = await service.updateCart2({ cartId: 'cart-1', shippingAddress: address, billingAddress: { ...address, address_1: '456 Billing Street' }, isBillingAddressSameAsShipping: false } as any)
        expect(saved).toMatchObject({ shippingAddressId: 'address-1', billingAddressId: 'address-2' })
        const addresses = fetcher.mock.calls.filter(([url]) => url === '/api/address').map(([, init]) => JSON.parse(String(init?.body)))
        expect(addresses.map(item => item.id)).toEqual(['new', 'new'])
        expect(addresses[1].address_1).toBe('456 Billing Street')
    })
    it('preserves saved-address ids so existing account addresses can be reused', async () => {
        const { service, fetcher } = checkoutApi()
        const saved = await service.updateCart2({ cartId: 'cart-1', shippingAddress: { ...address, id: 'saved-shipping' }, billingAddress: { ...address, id: 'saved-billing' }, isBillingAddressSameAsShipping: false } as any)
        expect(saved).toMatchObject({ shippingAddressId: 'saved-shipping', billingAddressId: 'saved-billing' })
        expect(fetcher.mock.calls.filter(([url]) => url === '/api/address').map(([, init]) => JSON.parse(String(init?.body)).id)).toEqual(['saved-shipping', 'saved-billing'])
    })
    it('keeps contact-only updates free of address creation', async () => {
        const { service, fetcher } = checkoutApi()
        await service.updateCart2({ cartId: 'cart-1', email: 'test@example.com', phone: '+12025550123' })
        expect(fetcher).toHaveBeenCalledOnce()
        expect(fetcher.mock.calls[0][0]).toBe('/api/carts/cart-1')
    })
    it('preserves server validation failures instead of pretending the address was saved', async () => {
        const fetcher = vi.fn().mockResolvedValue(Response.json({ message: 'Country is not supported' }, { status: 422 }))
        await expect(new StorefrontCartService(fetcher).updateCart2({ cartId: 'cart-1', shippingAddress: address } as any)).rejects.toMatchObject({ message: 'Country is not supported' })
    })
})

it('includes the creation id in the form payload before it reaches the SDK', () => {
    expect(normalizeCheckoutAddress({ ...address, firstName: ' Test ' })).toMatchObject({ id: 'new', firstName: 'Test' })
    expect(normalizeCheckoutAddress({ ...address, id: ' saved-address ' })).toHaveProperty('id', 'saved-address')
})
