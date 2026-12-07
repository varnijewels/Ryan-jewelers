import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { env } from '$env/dynamic/private'
import { enrichOrderTracking } from '../src/lib/server/courier-tracking.js'
import { findAccountOrderByTracking } from '../src/lib/server/order-tracking.js'

let sequence = 0
function response(body: any, status = 200) { return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }) }
function order(number = `TEST-${++sequence}`) { return { id: 'order-1', orderNo: 'RJ-1', status: 'processing', fulfillment: { trackingNumber: number, shippingStatus: 'shipped' } } }
function tracking(number: string, extra: any = {}) { return { tracking_number: number, slug: 'ups', tag: 'Delivered', updated_at: '2026-12-07T10:00:00Z', courier_tracking_link: 'https://carrier.example/track', checkpoints: [{ checkpoint_time: '2026-12-07T10:00:00Z', message: 'Package delivered', city: 'Salisbury', country_region_name: 'United States', location: 'Private street address' }], customers: [{ name: 'Private name', email: 'private@example.com' }], ...extra } }
beforeEach(() => { env.AFTERSHIP_API_KEY = `test-only-key-${++sequence}` })
afterEach(() => { delete env.AFTERSHIP_API_KEY; vi.useRealTimers() })

describe('multi-courier tracking API', () => {
	it('makes no external requests until a private API key is configured', async () => {
		delete env.AFTERSHIP_API_KEY
		const fetch = vi.fn()
		const [result] = await enrichOrderTracking([order()], 'store-1', fetch)
		expect(result.deliveryShipments[0]).toMatchObject({ status: 'shipped', connection: 'unconfigured' })
		expect(fetch).not.toHaveBeenCalled()
	})
	it('does not send invalid or missing AWBs to the provider', async () => {
		const fetch = vi.fn()
		await enrichOrderTracking([order(''), order('https://untrusted.example'), { id: 'order-2' }], 'store-1', fetch)
		expect(fetch).not.toHaveBeenCalled()
	})
	it('reads the documented current API and returns only shipment display fields', async () => {
		const input = order()
		const fetch = vi.fn().mockResolvedValue(response({ data: { trackings: [tracking(input.fulfillment.trackingNumber)] } }))
		const [result] = await enrichOrderTracking([input], 'store-1', fetch)
		const [url, options] = fetch.mock.calls[0]
		expect(url).toContain('https://api.aftership.com/tracking/2026-07/trackings?')
		expect(options.headers['as-api-key']).toBe(env.AFTERSHIP_API_KEY)
		expect(options.redirect).toBe('error')
		expect(result.deliveryShipments[0]).toMatchObject({ status: 'Delivered', connection: 'connected', carrier: 'ups', events: [{ status: 'Package delivered', location: 'Salisbury, United States' }] })
		const serialized = JSON.stringify(result)
		for (const sensitive of [env.AFTERSHIP_API_KEY, 'Private name', 'private@example.com', 'Private street address']) expect(serialized).not.toContain(sensitive)
	})
	it('automatically registers an authorized shipment without fixing a courier or sending customer contacts', async () => {
		const input = order()
		const fetch = vi.fn().mockResolvedValueOnce(response({ data: { trackings: [] } })).mockResolvedValueOnce(response({ data: tracking(input.fulfillment.trackingNumber, { slug: 'unrecognized', tag: 'Pending', checkpoints: [] }) }, 201))
		const [result] = await enrichOrderTracking([input], 'store-1', fetch)
		const [url, options] = fetch.mock.calls[1]
		expect(url).toBe('https://api.aftership.com/tracking/2026-07/trackings')
		expect(options.method).toBe('POST')
		const body = JSON.parse(options.body)
		expect(Object.keys(body).sort()).toEqual(['id', 'tracking_number'])
		expect(body.tracking_number).toBe(input.fulfillment.trackingNumber)
		expect(body.id).toMatch(/^rj_[a-f0-9]{32}$/)
		expect(result.deliveryShipments[0]).toMatchObject({ status: 'shipped', connection: 'waiting', carrier: '' })
	})
	it('recovers when another process already registered the shipment', async () => {
		const input = order()
		const fetch = vi.fn().mockResolvedValueOnce(response({ data: { trackings: [] } })).mockResolvedValueOnce(response({ meta: { code: 4003 } }, 409)).mockResolvedValueOnce(response({ data: { trackings: [tracking(input.fulfillment.trackingNumber)] } }))
		expect((await enrichOrderTracking([input], 'store-1', fetch))[0].deliveryShipments[0].connection).toBe('connected')
		expect(fetch).toHaveBeenCalledTimes(3)
	})
	it('does not choose an arbitrary courier when an AWB is ambiguous', async () => {
		const input = order()
		const fetch = vi.fn().mockResolvedValue(response({ data: { trackings: [tracking(input.fulfillment.trackingNumber), tracking(input.fulfillment.trackingNumber, { slug: 'fedex' })] } }))
		expect((await enrichOrderTracking([input], 'store-1', fetch))[0].deliveryShipments[0]).toMatchObject({ connection: 'unavailable', status: 'shipped' })
		expect(fetch).toHaveBeenCalledTimes(1)
	})
	it.each([401, 403, 429, 500, 503])('preserves saved tracking when the provider returns %s', async status => {
		const fetch = vi.fn().mockResolvedValue(response({ message: 'Private provider error' }, status))
		expect((await enrichOrderTracking([order()], 'store-1', fetch))[0].deliveryShipments[0]).toMatchObject({ connection: 'unavailable', status: 'shipped' })
	})
	it('ignores a mismatched tracking number returned during registration', async () => {
		const fetch = vi.fn().mockResolvedValueOnce(response({ data: { trackings: [] } })).mockResolvedValueOnce(response({ data: tracking('SOMEONE-ELSE') }, 201))
		expect((await enrichOrderTracking([order()], 'store-1', fetch))[0].deliveryShipments[0]).toMatchObject({ connection: 'unavailable', status: 'shipped' })
	})
	it('handles network failure and malformed provider data', async () => {
		for (const fetch of [vi.fn().mockRejectedValue(new Error('Timeout')), vi.fn().mockResolvedValue(response({ data: null }))]) {
			expect((await enrichOrderTracking([order()], 'store-1', fetch))[0].deliveryShipments[0].connection).toBe('unavailable')
		}
	})
	it('shares concurrent requests and checks again after the one-minute cache expires', async () => {
		vi.useFakeTimers()
		const input = order()
		const fetch = vi.fn().mockImplementation(async () => response({ data: { trackings: [tracking(input.fulfillment.trackingNumber)] } }))
		await Promise.all([enrichOrderTracking([input], 'store-1', fetch), enrichOrderTracking([input], 'store-1', fetch)])
		expect(fetch).toHaveBeenCalledTimes(1)
		await vi.advanceTimersByTimeAsync(61000)
		await enrichOrderTracking([input], 'store-1', fetch)
		expect(fetch).toHaveBeenCalledTimes(2)
	})
	it('keeps package identities and latest fallback details when sharing a cached AWB response', async () => {
		const number = `SHARED-${++sequence}`
		const fetch = vi.fn().mockResolvedValue(response({ data: { trackings: [tracking(number, { courier_estimated_delivery_date: null, checkpoints: [] })] } }))
		const input = { id: 'order-1', fulfillments: [{ id: 'package-1', trackingNumber: number, estimatedDeliveryDate: '2026-12-10' }, { id: 'package-2', trackingNumber: number, estimatedDeliveryDate: '2026-12-12' }] }
		const [result] = await enrichOrderTracking([input], 'store-1', fetch)
		expect(result.deliveryShipments.map((shipment: any) => shipment.key)).toEqual(['package-1', 'package-2'])
		expect(result.deliveryShipments.map((shipment: any) => shipment.estimatedDelivery)).toEqual(['2026-12-10', '2026-12-12'])
		expect(fetch).toHaveBeenCalledTimes(1)
	})
	it('keeps newly updated backend details when carrier detection is still pending', async () => {
		const input = order()
		const fetch = vi.fn().mockResolvedValue(response({ data: { trackings: [tracking(input.fulfillment.trackingNumber, { tag: 'Pending', checkpoints: [] })] } }))
		await enrichOrderTracking([input], 'store-1', fetch)
		input.fulfillment.shippingStatus = 'delivered'
		expect((await enrichOrderTracking([input], 'store-1', fetch))[0].deliveryShipments[0].status).toBe('delivered')
	})
})

describe('AWB lookup within the signed-in customer order API', () => {
	it('finds a fulfillment on a later account-order page', async () => {
		const wanted = order('1Z999TEST123')
		const fetch = vi.fn().mockResolvedValueOnce(response({ pageSize: 1, count: 2, data: [order('OTHER123')] })).mockResolvedValueOnce(response({ pageSize: 1, count: 2, data: [wanted] }))
		expect(await findAccountOrderByTracking(fetch, '1z999 test123')).toEqual({ status: 200, orders: [wanted] })
		expect(fetch.mock.calls[1][0]).toContain('page=2')
		for (const [url] of fetch.mock.calls) expect(url).toMatch(/^\/api\/orders\?page=/)
	})
	it('fetches authorized order details when the list omits fulfillment relations', async () => {
		const full = order('AWB123456')
		const fetch = vi.fn().mockResolvedValueOnce(response({ pageSize: 10, count: 1, data: [{ id: 'order-1', orderNo: 'RJ-1' }] })).mockResolvedValueOnce(response(full))
		expect(await findAccountOrderByTracking(fetch, 'AWB123456')).toEqual({ status: 200, orders: [full] })
		expect(fetch.mock.calls[1][0]).toBe('/api/orders/RJ-1')
	})
	it('preserves a session failure from an order-detail lookup', async () => {
		const fetch = vi.fn().mockResolvedValueOnce(response({ pageSize: 10, count: 1, data: [{ id: 'order-1' }] })).mockResolvedValueOnce(response({}, 401))
		expect(await findAccountOrderByTracking(fetch, 'AWB123456')).toEqual({ status: 401, orders: [] })
	})
	it('returns no unrelated order when the AWB is absent', async () => {
		const fetch = vi.fn().mockResolvedValue(response({ pageSize: 10, count: 1, data: [order('OTHER123')] }))
		expect(await findAccountOrderByTracking(fetch, 'MISSING123')).toEqual({ status: 200, orders: [] })
	})
	it('stops when the backend rejects the session', async () => {
		const fetch = vi.fn().mockResolvedValue(response({}, 401))
		expect(await findAccountOrderByTracking(fetch, 'AWB123')).toEqual({ status: 401, orders: [] })
	})
	it('stops when a backend ignores pagination instead of looping forever', async () => {
		const fetch = vi.fn().mockImplementation(async () => response({ pageSize: 1, count: 3, data: [order('OTHER123')] }))
		await expect(findAccountOrderByTracking(fetch, 'MISSING123')).rejects.toThrow('pagination')
		expect(fetch).toHaveBeenCalledTimes(2)
	})
})
