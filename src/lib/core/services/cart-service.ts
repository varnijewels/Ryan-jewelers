import { CartService } from '@misiki/litekart-connector'

export class StorefrontCartService extends CartService {
    async updateCart2(input: Parameters<CartService['updateCart2']>[0]) {
        // The address API needs "new" to create an address; a missing id returns an empty body.
        return super.updateCart2({
            ...input,
            shippingAddress: input.shippingAddress ? { ...input.shippingAddress, id: input.shippingAddress.id || 'new' } : input.shippingAddress,
            billingAddress: input.billingAddress ? { ...input.billingAddress, id: input.billingAddress.id || 'new' } : input.billingAddress
        })
    }

    async getCartByCartId(cartId: string): Promise<any> {
        try {
            return await super.getCartByCartId(cartId)
        } catch (error: any) {
            // The API represents an existing, empty bag as a 404.
            if (error?.message !== 'Cart is empty') throw error
            return { id: cartId, lineItems: [], qty: 0, subtotal: 0, total: 0, discountAmount: 0, couponCode: null }
        }
    }
}
