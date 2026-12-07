import { enrichOrderTracking } from '$lib/server/courier-tracking.js'
import { findAccountOrderByTracking } from '$lib/server/order-tracking.js'
import { isCustomerSignedIn } from '$lib/theme/ryans-jewels/auth-gate.logic.js'

export async function load({ url, fetch, parent, setHeaders }: any) {
	setHeaders({ 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' })
	const { user, store } = await parent()
	const signedIn = isCustomerSignedIn(user)
	const orderNumber = (url.searchParams.get('order') || '').trim()
	const trackingNumber = (url.searchParams.get('tracking') || '').trim()
	const lookup = url.searchParams.has('tracking') ? 'tracking' : 'order'
	const otp = (url.searchParams.get('otp') || '').trim()
	// shortcut: repair raw '+' in emailed links until the API mail template encodes addresses.
	const email = (url.searchParams.get('email') || '').replace(/ /g, '+').trim()
	const mode = url.searchParams.has('otp') || url.searchParams.has('email') ? 'guest' : signedIn ? 'account' : 'guest'
	const result = { mode, signedIn, orderNumber, trackingNumber, lookup, otp, email, orders: [] as any[], message: '', signInRequired: false }
	let endpoint = ''
	if (lookup === 'tracking') {
		if (!signedIn) return { ...result, signInRequired: true, message: 'Sign in to find an order by its courier tracking number, or use your order confirmation code and email.' }
		if (!/^[A-Za-z0-9][A-Za-z0-9 -]{3,79}$/.test(trackingNumber)) return { ...result, message: 'Please enter a valid courier tracking number.' }
		try {
			const response = await findAccountOrderByTracking(fetch, trackingNumber)
			if (response.status >= 500 || response.status === 429) throw new Error('Tracking unavailable')
			if (response.status !== 200) return { ...result, signInRequired: response.status === 401, message: response.status === 401 ? 'Your session has expired. Please sign in again.' : 'Order not found. Please check your details and try again.' }
			return { ...result, orders: await enrichOrderTracking(response.orders, store?.id), message: response.orders.length ? '' : 'No order in your account matches this tracking number. Check the number or search by order number.' }
		} catch { return { ...result, message: 'Tracking is temporarily unavailable. Please try again in a moment.' } }
	}

	if (mode === 'guest' && (url.searchParams.has('otp') || url.searchParams.has('email'))) {
		if (!/^\d{1,12}$/.test(otp) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return { ...result, message: 'Enter the numeric tracking code from your order confirmation and a valid checkout email address.' }
		}
		endpoint = `/api/orders-public/list?${new URLSearchParams({ otp, email, sort: '-createdAt' })}`
	} else if (orderNumber) {
		if (!signedIn) return { ...result, signInRequired: true, message: 'Sign in to track this order, or use the tracking code and email from your confirmation.' }
		if (orderNumber.length > 100) return { ...result, message: 'Please enter a valid order number.' }
		endpoint = `/api/orders/${encodeURIComponent(orderNumber)}`
	} else return result

	try {
		const response = await fetch(endpoint)
		if (!response.ok) {
			if (response.status >= 500 || response.status === 429) throw new Error('Tracking unavailable')
			return { ...result, message: response.status === 401 ? 'Your session has expired. Please sign in again.' : 'Order not found. Please check your details and try again.', signInRequired: response.status === 401 }
		}
		const body = await response.json()
		const orders = mode === 'guest' ? body?.data : body?.data || body
		const matches = (Array.isArray(orders) ? orders : [orders]).filter((order: any) => order?.orderNo || order?.parentOrderNo || order?.id)
		return { ...result, orders: await enrichOrderTracking(matches, store?.id), message: matches.length ? '' : 'Order not found. Please check your details and try again.' }
	} catch {
		return { ...result, message: 'Tracking is temporarily unavailable. Please try again in a moment.' }
	}
}
