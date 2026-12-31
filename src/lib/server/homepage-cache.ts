import type { Handle, RequestEvent } from '@sveltejs/kit'

type Resolve = Parameters<Handle>[0]['resolve']
let cached: { body: ArrayBuffer; headers: Headers; expiresAt: number; staleUntil: number; tenantCookieHeader?: string } | undefined
let refreshing: Promise<unknown> | undefined

async function render(event: RequestEvent, resolve: Resolve) {
	const response = await resolve(event)
	const storeId = event.locals.storeDetails?.id
	const cookies = event.cookies.getAll()
	const tenantCookie = cookies.find(cookie => cookie.name === 'litekart_store_id' && cookie.value === storeId)?.value
	// The store ID is public tenant routing, never a customer session.
	const tenantHeader = tenantCookie ? `litekart_store_id=${encodeURIComponent(tenantCookie)}` : ''
	const headerCookies = response.headers.getSetCookie()
	const tenantCookieHeader = headerCookies.find(cookie => tenantHeader && (cookie === tenantHeader || cookie.startsWith(`${tenantHeader};`)))
	const personalized =
		headerCookies.some(cookie => cookie !== tenantCookieHeader) ||
		cookies.some(cookie => cookie.name !== 'litekart_store_id' || cookie.value !== storeId) ||
		Boolean(tenantCookie && !tenantCookieHeader)
	if (response.status === 200 && response.headers.get('content-type')?.includes('text/html') && !personalized) {
		const body = await response.clone().arrayBuffer()
		const headers = new Headers(response.headers)
		headers.delete('set-cookie')
		cached = { body, headers, expiresAt: Date.now() + 300_000, staleUntil: Date.now() + 3_600_000, tenantCookieHeader }
		response.headers.set('X-Ryan-Homepage-Cache', 'MISS')
	} else if (personalized || response.status < 500) cached = undefined
	return response
}

// shortcut: process-local public page cache, use a shared cache when running multiple instances.
export const handleHomepageCache: Handle = async ({ event, resolve }) => {
	if (
		event.isDataRequest || event.request.method !== 'GET' || event.url.hostname !== 'ryan.varnijewels.com' || event.url.port ||
		event.url.pathname !== '/' || event.url.search ||
		event.request.headers.has('cookie') || event.request.headers.has('authorization')
	) return resolve(event)
	const entry = cached
	if (!entry || Date.now() >= entry.staleUntil) return render(event, resolve)
	const stale = Date.now() >= entry.expiresAt
	if (stale && !refreshing) {
		refreshing = render(event, resolve)
			.then(response => response.body?.cancel())
			.catch(() => undefined)
			.finally(() => { refreshing = undefined })
	}
	const response = new Response(entry.body.slice(0), { headers: entry.headers })
	if (entry.tenantCookieHeader) response.headers.append('set-cookie', entry.tenantCookieHeader)
	response.headers.set('X-Ryan-Homepage-Cache', stale ? 'STALE' : 'HIT')
	return response
}
