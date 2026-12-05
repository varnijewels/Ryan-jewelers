import { expect, it, vi } from 'vitest'
import { StorefrontCartService } from '../src/lib/core/services/cart-service.js'

it('restores an empty bag when the API returns its documented empty-cart response', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Cart is empty' }), { status: 404, headers: { 'content-type': 'application/json' } }))
    const service = new StorefrontCartService(fetcher)
    expect(await service.getCartByCartId('cart-1')).toMatchObject({ id: 'cart-1', lineItems: [], qty: 0, subtotal: 0, total: 0 })
})
it('preserves server failures and successful cart totals', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Service unavailable' }), { status: 503, headers: { 'content-type': 'application/json' } })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'cart-1', qty: 2, subtotal: 200, lineItems: [{ id: 'one', qty: 2 }] }), { headers: { 'content-type': 'application/json' } }))
    const service = new StorefrontCartService(fetcher)
    await expect(service.getCartByCartId('cart-1')).rejects.toMatchObject({ message: 'Service unavailable' })
    expect(await service.getCartByCartId('cart-1')).toMatchObject({ qty: 2, subtotal: 200 })
})
