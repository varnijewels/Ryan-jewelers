function trackingUrl(value: unknown) {
	if (typeof value !== 'string') return ''
	try {
		const url = new URL(value)
		return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
	} catch { return '' }
}

export function orderShipments(order: any) {
	const fulfillments = [...(Array.isArray(order.fulfillments) ? order.fulfillments : []), ...(order.fulfillment ? [order.fulfillment] : [])].filter(Boolean)
	const unique = fulfillments.filter((entry, index, all) => {
		const key = entry.id || entry.trackingNumber
		return !key || all.findIndex(other => (other.id || other.trackingNumber) === key) === index
	})
	return (unique.length ? unique : [order]).map((entry, index) => ({
		key: entry.id || entry.trackingNumber || index,
		trackingNumber: String(entry.trackingNumber || '').trim(),
		carrierSlug: /^[a-z0-9-]{1,60}$/.test(entry.courierSlug || '') ? entry.courierSlug : '',
		carrier: entry.courierName || (typeof entry.shippingProvider === 'string' ? entry.shippingProvider : entry.shippingProvider?.name) || '',
		status: entry.shippingStatus || (fulfillments.length ? entry.status : '') || '',
		estimatedDelivery: entry.estimatedDeliveryDate || entry.deliveryDate || (unique.length <= 1 ? order.estimatedDeliveryDate || order.deliveryDate : '') || '',
		updatedAt: entry.updatedAt || '',
		trackingUrl: trackingUrl(entry.trackingUrl),
		events: Array.isArray(entry.tracking) ? entry.tracking : Array.isArray(entry.timeline) ? entry.timeline : unique.length <= 1 ? (Array.isArray(order.tracking) ? order.tracking : Array.isArray(order.timeline) ? order.timeline : []) : []
	}))
}
