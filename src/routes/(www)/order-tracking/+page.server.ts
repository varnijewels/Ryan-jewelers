import { isCustomerSignedIn } from '$lib/theme/ryans-jewels/auth-gate.logic.js'

export async function load({ url, fetch, parent, setHeaders }: any) {
	setHeaders({ 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' })
	const { user } = await parent()
	const signedIn = isCustomerSignedIn(user)
	const orderNumber = (url.searchParams.get('order') || '').trim()
	const otp = (url.searchParams.get('otp') || '').trim()
	// shortcut: repair raw '+' in emailed links until the API mail template encodes addresses.
	const email = (url.searchParams.get('email') || '').replace(/ /g, '+').trim()
	const mode = url.searchParams.has('otp') || url.searchParams.has('email') ? 'guest' : signedIn ? 'account' : 'guest'
	const result = { mode, signedIn, orderNumber, otp, email, orders: [] as any[], message: '', signInRequired: false }
	let endpoint = ''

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
		return { ...result, orders: matches, message: matches.length ? '' : 'Order not found. Please check your details and try again.' }
	} catch {
		return { ...result, message: 'Tracking is temporarily unavailable. Please try again in a moment.' }
	}
}
