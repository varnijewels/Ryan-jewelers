import { orderShipments } from '$lib/theme/ryans-jewels/shipment-tracking.js'

export async function findAccountOrderByTracking(fetchFn: typeof fetch, trackingNumber: string) {
	const normalized = trackingNumber.replace(/\s/g, '').toUpperCase()
	const signal = AbortSignal.timeout(15000)
	const seen = new Set<string>()
	// shortcut: scan account orders until the backend provides an indexed AWB lookup.
	for (let page = 1; ; page++) {
		const response = await fetchFn(`/api/orders?${new URLSearchParams({ page: String(page), q: '', sort: '-createdAt' })}`, { signal })
		if (!response.ok) return { status: response.status, orders: [] }
		const body = await response.json()
		if (!Array.isArray(body?.data)) throw new Error('Invalid order response')
		const details = await Promise.all(body.data.map(async (order: any) => {
			if ('fulfillments' in order || 'fulfillment' in order || order.trackingNumber) return { status: 200, order }
			const id = order.parentOrderNo || order.orderNo || order.id
			if (!id) return { status: 404, order: null }
			const response = await fetchFn(`/api/orders/${encodeURIComponent(id)}`, { signal })
			if (!response.ok) return { status: response.status, order: null }
			const body = await response.json()
			return { status: 200, order: body?.data || body }
		}))
		const failure = details.find(entry => entry.status !== 200 && entry.status !== 404)
		if (failure) return { status: failure.status, orders: [] }
		const matches = details.filter(entry => entry.order).map(entry => entry.order).filter((order: any) => orderShipments(order).some(shipment => shipment.trackingNumber.replace(/\s/g, '').toUpperCase() === normalized))
		if (matches.length) return { status: 200, orders: matches }
		if (!body.data.length || page * Number(body.pageSize) >= Number(body.count)) return { status: 200, orders: [] }
		const signature = JSON.stringify(body.data.map((order: any) => order.id || order.orderNo))
		if (!Number.isFinite(Number(body.count)) || !(Number(body.pageSize) > 0) || seen.has(signature)) throw new Error('Invalid order pagination')
		seen.add(signature)
	}
}
