import { CartService } from '@misiki/litekart-connector'

export class StorefrontCartService extends CartService {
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
