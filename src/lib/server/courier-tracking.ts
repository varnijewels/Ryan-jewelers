import { createHash } from 'node:crypto'
import { env } from '$env/dynamic/private'
import { orderShipments } from '$lib/theme/ryans-jewels/shipment-tracking.js'

const API = 'https://api.aftership.com/tracking/2026-07'
const statuses: Record<string, string> = { Pending: 'Awaiting carrier updates', InfoReceived: 'Shipment information received', InTransit: 'In transit', OutForDelivery: 'Out for delivery', AvailableForPickup: 'Available for pickup', AttemptFail: 'Delivery attempted', Delivered: 'Delivered', Exception: 'Delivery exception', Expired: 'Tracking expired' }
type Shipment = ReturnType<typeof orderShipments>[number]
type CourierResult = { state: 'connected' | 'waiting' | 'unavailable' | 'unconfigured'; checkedAt?: string; update?: Partial<Shipment> }
// shortcut: one-minute process cache; share it when tracking runs on multiple server instances.
const requests = new Map<string, { expiresAt: number; result: Promise<CourierResult> }>()

function normalizedNumber(value: string) { return value.replace(/\s/g, '').toUpperCase() }

async function lookup(shipment: Shipment, storeId: string, apiKey: string, fetchFn: typeof fetch): Promise<CourierResult> {
	const signal = AbortSignal.timeout(8000)
	const headers = { 'as-api-key': apiKey, 'content-type': 'application/json' }
	const query = new URLSearchParams({ tracking_numbers: shipment.trackingNumber, fields: 'tag,checkpoints', limit: '100' })
	if (shipment.carrierSlug) query.set('slug', shipment.carrierSlug)
	async function list() {
		const response = await fetchFn(`${API}/trackings?${query}`, { headers, signal, redirect: 'error' })
		if (!response.ok) throw new Error('Courier unavailable')
		const body = await response.json()
		if (!Array.isArray(body?.data?.trackings) || body.data.pagination?.has_next_page) throw new Error('Invalid tracking response')
		return body.data.trackings.filter((tracking: any) => normalizedNumber(String(tracking.tracking_number || '')) === normalizedNumber(shipment.trackingNumber) && (!shipment.carrierSlug || tracking.slug === shipment.carrierSlug))
	}
	try {
		let matches = await list()
		if (!matches.length) {
			const id = 'rj_' + createHash('sha256').update(`${storeId}:${shipment.carrierSlug}:${normalizedNumber(shipment.trackingNumber)}`).digest('hex').slice(0, 32)
			const response = await fetchFn(`${API}/trackings`, { method: 'POST', headers, signal, redirect: 'error', body: JSON.stringify({ id, tracking_number: shipment.trackingNumber, ...(shipment.carrierSlug ? { slug: shipment.carrierSlug } : {}) }) })
			const body = await response.json()
			if (response.status === 409 || body?.meta?.code === 4003) matches = await list()
			else if (response.ok && body?.data?.tracking_number) matches = [body.data]
			else throw new Error('Unable to register tracking')
		}
		// A reused AWB can identify several carriers or old shipments; never select one arbitrarily.
		if (matches.length !== 1) return { state: 'unavailable' }
		const tracking = matches[0]
		if (normalizedNumber(String(tracking.tracking_number || '')) !== normalizedNumber(shipment.trackingNumber)) throw new Error('Tracking number mismatch')
		const waiting = !tracking.slug || tracking.slug === 'unrecognized' || !statuses[tracking.tag] || tracking.tag === 'Pending'
		const events = Array.isArray(tracking.checkpoints) ? tracking.checkpoints.map((checkpoint: any) => ({
			status: checkpoint.message || statuses[checkpoint.tag] || 'Shipment updated',
			createdAt: checkpoint.checkpoint_time,
			location: [checkpoint.city, checkpoint.state, checkpoint.country_region_name].filter(Boolean).join(', ')
		})) : []
		const checkedAt = new Date().toISOString()
		if (waiting) return { state: 'waiting', checkedAt }
		return { state: 'connected', checkedAt, update: {
			status: statuses[tracking.tag],
			carrier: tracking.slug.replaceAll('-', ' '),
			trackingUrl: orderShipments({ trackingUrl: tracking.courier_tracking_link })[0].trackingUrl,
			estimatedDelivery: tracking.courier_estimated_delivery_date?.estimated_delivery_date || '',
			updatedAt: tracking.updated_at || '',
			events: events.reverse()
		} }
	} catch { return { state: 'unavailable' } }
}

export async function enrichOrderTracking(orders: any[], storeId = '', fetchFn: typeof fetch = globalThis.fetch) {
	const apiKey = env.AFTERSHIP_API_KEY?.trim()
	return Promise.all(orders.map(async order => ({ ...order, deliveryShipments: await Promise.all(orderShipments(order).map(async shipment => {
		if (!shipment.trackingNumber || !/^[A-Za-z0-9][A-Za-z0-9\s-]{3,79}$/.test(shipment.trackingNumber)) return { ...shipment, connection: 'waiting' }
		if (!apiKey) return { ...shipment, connection: 'unconfigured' }
		const key = createHash('sha256').update(`${apiKey}:${storeId}:${shipment.carrierSlug}:${normalizedNumber(shipment.trackingNumber)}`).digest('hex')
		if (!requests.has(key) || requests.get(key)!.expiresAt <= Date.now()) {
			if (requests.size >= 500) requests.delete(requests.keys().next().value!)
			requests.set(key, { expiresAt: Date.now() + 60000, result: lookup(shipment, storeId, apiKey, fetchFn) })
		}
		const result = await requests.get(key)!.result
		const update = result.update
		return { ...shipment, ...(update ? {
			status: update.status || shipment.status,
			carrier: shipment.carrier || update.carrier,
			trackingUrl: update.trackingUrl || shipment.trackingUrl,
			estimatedDelivery: update.estimatedDelivery || shipment.estimatedDelivery,
			updatedAt: update.updatedAt || shipment.updatedAt,
			events: update.events?.length ? update.events : shipment.events
		} : {}), connection: result.state, checkedAt: result.checkedAt }
	})) })))
}
