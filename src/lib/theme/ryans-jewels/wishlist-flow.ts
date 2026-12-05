import { wishlistService } from '$lib/core/services/index.js'

export function wishlistItem(item: any) {
    return { ...item, productId: item.productId || item.product?.id, variantId: item.variantId || item.variant?.id }
}

export async function loadWishlist(state: any) {
    const response = await wishlistService.fetchWishlist({})
    if (!Array.isArray(response?.data)) throw new Error('Unable to load your saved pieces. Please try again.')
    const items = response.data.map(wishlistItem)
    state.isWishlisted = Object.fromEntries(items.map((item: any) => [`${item.productId}-${item.variantId}`, true]))
    state.count = items.length
    return items
}

export async function setWishlistSaved(state: any, item: { productId: string; variantId: string }, saved: boolean) {
    if (!item.productId || !item.variantId) throw new Error('This product variation is unavailable.')
    const matches = (row: any) => row.productId === item.productId && row.variantId === item.variantId
    let items = await loadWishlist(state)
    if (items.some(matches) === saved) return items
    await wishlistService.toggleWishlist({ productId: item.productId, variantId: item.variantId })
    items = await loadWishlist(state)
    if (items.some(matches) !== saved) throw new Error('Your wishlist was not updated. Please try again.')
    return items
}
