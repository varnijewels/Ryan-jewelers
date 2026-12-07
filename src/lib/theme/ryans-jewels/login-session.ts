// Login succeeds independently of the optional wishlist refresh.
export function refreshLoginWishlist(wishlist?: { setState?: () => unknown } | null) {
	return Promise.resolve().then(() => wishlist?.setState?.()).catch(() => undefined)
}
