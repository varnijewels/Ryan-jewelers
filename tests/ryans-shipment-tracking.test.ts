import { describe, expect, it } from 'vitest'
import { orderShipments } from '../src/lib/theme/ryans-jewels/shipment-tracking.js'

describe('real shipment details', () => {
	it('uses the shipment delivery status independently of order payment/processing status', () => {
		const [shipment] = orderShipments({ status: 'processing', fulfillment: { id: 'shipment-1', shippingStatus: 'delivered', status: 'shipped', trackingNumber: 'TEST-123', courierName: 'Test Carrier' } })
		expect(shipment).toMatchObject({ status: 'delivered', trackingNumber: 'TEST-123', carrier: 'Test Carrier', events: [], estimatedDelivery: '' })
	})
	it('keeps separate packages, dates and histories and removes a duplicated singular fulfillment', () => {
		const first = { id: 'shipment-1', trackingNumber: 'TEST-123', shippingStatus: 'delivered', tracking: [{ status: 'delivered' }] }
		const second = { id: 'shipment-2', trackingNumber: 'TEST-456', shippingStatus: 'in_transit', estimatedDeliveryDate: '2026-12-15' }
		const shipments = orderShipments({ fulfillments: [first, second], fulfillment: first, estimatedDeliveryDate: '2026-12-10', tracking: [{ status: 'processing' }] })
		expect(shipments).toHaveLength(2)
		expect(shipments[0]).toMatchObject({ status: 'delivered', estimatedDelivery: '', events: [{ status: 'delivered' }] })
		expect(shipments[1]).toMatchObject({ status: 'in_transit', estimatedDelivery: '2026-12-15', events: [] })
	})
	it('retains legacy order-level tracking without inventing a shipment status', () => {
		expect(orderShipments({ status: 'processing', trackingNumber: 'LEGACY-123', tracking: [{ status: 'accepted' }] })[0]).toMatchObject({ trackingNumber: 'LEGACY-123', status: '', events: [{ status: 'accepted' }] })
	})
	it('accepts only HTTPS carrier links without embedded credentials', () => {
		for (const trackingUrl of ['javascript:alert(1)', 'data:text/html,unsafe', '/local', 'https://secret@example.com/track', 'http://example.com/track']) {
			expect(orderShipments({ fulfillment: { trackingUrl } })[0].trackingUrl).toBe('')
		}
		expect(orderShipments({ fulfillment: { trackingUrl: 'https://carrier.example/track?id=TEST-123' } })[0].trackingUrl).toBe('https://carrier.example/track?id=TEST-123')
	})
	it('keeps an unshipped order empty and handles sparse backend data', () => {
		expect(orderShipments({ fulfillments: [null], fulfillment: null })[0]).toMatchObject({ trackingNumber: '', carrier: '', status: '', estimatedDelivery: '', events: [] })
	})
})
