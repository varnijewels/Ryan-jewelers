import { describe, expect, it, vi } from 'vitest'
import { load } from '../src/routes/(www)/order-tracking/+page.server.js'
import { StorefrontOrderService } from '../src/lib/core/services/order-service.js'

const order = { id: 'order-1', orderNo: 'RJ-123', status: 'shipped' }
const customer = { id: 'customer-1', isEmailVerified: true }
function event(query = '', user: any = null, body: any = { data: [order] }, status = 200) {
	return {
		url: new URL(`https://shop.test/order-tracking${query}`),
		parent: vi.fn().mockResolvedValue({ user }),
		fetch: vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })),
		setHeaders: vi.fn()
	}
}

describe('order tracking lookup', () => {
	it('opens a blank guest form without making an empty API request', async () => {
		const request = event()
		expect(await load(request)).toMatchObject({ mode: 'guest', orders: [], message: '' })
		expect(request.fetch).not.toHaveBeenCalled()
		expect(request.setHeaders).toHaveBeenCalledWith({ 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' })
	})
	it.each(['guest+test@example.com', 'guest%2Btest%40example.com'])('tracks emailed links and preserves plus addresses: %s', async email => {
		const request = event(`?otp=123456&email=${email}`)
		expect(await load(request)).toMatchObject({ mode: 'guest', orders: [order], message: '' })
		const query = new URL(request.fetch.mock.calls[0][0], 'https://shop.test').searchParams
		expect(query.get('email')).toBe('guest+test@example.com')
		expect(query.get('otp')).toBe('123456')
	})
	it.each(['?otp=RJ-123&email=guest@example.com', '?otp=123456', '?email=guest@example.com', '?otp=123456&email=invalid', '?otp=&email=guest@example.com'])('validates guest details before calling the API: %s', async query => {
		const request = event(query)
		expect((await load(request)).message).toContain('numeric tracking code')
		expect(request.fetch).not.toHaveBeenCalled()
	})
	it.each([null, { id: 'customer-1', isEmailVerified: false }])('requires a verified session to look up an order by number', async user => {
		const request = event('?order=RJ-123', user)
		expect(await load(request)).toMatchObject({ orders: [], signInRequired: true })
		expect(request.fetch).not.toHaveBeenCalled()
	})
	it('tracks an account order through the authenticated endpoint', async () => {
		const request = event('?order=RJ-123', customer, order)
		expect(await load(request)).toMatchObject({ mode: 'account', orders: [order] })
		expect(request.fetch).toHaveBeenCalledWith('/api/orders/RJ-123')
	})
	it('encodes order identifiers as a single path segment', async () => {
		const request = event('?order=RJ%2F123%3Fpage%3D2', customer, order)
		await load(request)
		expect(request.fetch).toHaveBeenCalledWith('/api/orders/RJ%2F123%3Fpage%3D2')
	})
	it('keeps all shipments returned by a public tracking code', async () => {
		const request = event('?otp=123456&email=guest@example.com', null, { data: [order, { ...order, id: 'order-2', orderNo: 'RJ-124' }] })
		expect((await load(request)).orders).toHaveLength(2)
	})
	it.each([403, 404])('shows no order data when the backend rejects access: %s', async status => {
		expect(await load(event('?order=RJ-123', customer, { message: 'Private backend message' }, status))).toMatchObject({ orders: [], message: 'Order not found. Please check your details and try again.' })
	})
	it('handles an expired account session with a sign-in link', async () => {
		expect(await load(event('?order=RJ-123', customer, {}, 401))).toMatchObject({ orders: [], signInRequired: true, message: 'Your session has expired. Please sign in again.' })
	})
	it('shows an empty result without claiming the tracking link expired', async () => {
		expect(await load(event('?otp=000000&email=guest@example.com', null, { data: [] }))).toMatchObject({ orders: [], message: 'Order not found. Please check your details and try again.' })
	})
	it.each([429, 500, 503])('allows retry after a temporary API failure: %s', async status => {
		expect((await load(event('?order=RJ-123', customer, {}, status))).message).toContain('temporarily unavailable')
	})
	it('handles network failure without exposing an exception', async () => {
		const request = event('?order=RJ-123', customer)
		request.fetch.mockRejectedValue(new Error('Connection refused'))
		expect((await load(request)).message).toContain('temporarily unavailable')
	})
	it.each(['guest+test@example.com', 'guest test@example.com'])('encodes public lookup values in the shared service: %s', async email => {
		const request = event()
		await new StorefrontOrderService(request.fetch).getOrderByEmailAndOTP({ email, otp: '123456' })
		const query = new URL(request.fetch.mock.calls[0][0], 'https://shop.test').searchParams
		expect(query.get('email')).toBe('guest+test@example.com')
		expect(query.get('otp')).toBe('123456')
	})
})

describe('courier tracking number access', () => {
	it.each([null, { id: 'unverified', isEmailVerified: false }])('rejects an unauthenticated AWB lookup before calling either API', async user => {
		const request = event('?tracking=1Z999TEST123', user)
		expect(await load(request)).toMatchObject({ signInRequired: true, orders: [] })
		expect(request.fetch).not.toHaveBeenCalled()
	})
	it('loads only the account order matching the courier tracking number', async () => {
		const tracked = { ...order, fulfillment: { trackingNumber: '1Z999TEST123', courierName: 'UPS' } }
		const request = event('?tracking=1Z999TEST123', customer, { pageSize: 10, count: 2, data: [tracked, { ...order, id: 'unrelated', fulfillment: { trackingNumber: 'OTHER123' } }] })
		const result = await load(request)
		expect(result.orders).toHaveLength(1)
		expect(result.orders[0]).toMatchObject(tracked)
		expect(result.lookup).toBe('tracking')
	})
	it('rejects malformed tracking numbers before calling the API', async () => {
		const request = event('?tracking=https%3A%2F%2Fevil.example', customer)
		expect((await load(request)).message).toContain('valid courier tracking number')
		expect(request.fetch).not.toHaveBeenCalled()
	})
})
