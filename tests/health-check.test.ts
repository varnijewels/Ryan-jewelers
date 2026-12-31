import { beforeEach, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
	lookup: vi.fn(),
	env: { PUBLIC_LITEKART_API_URL: 'https://api.example.test', PUBLIC_LITEKART_STORE_ID: 'store-1', PUBLIC_STOREFRONT_THEME: 'ryans-jewels' }
}))
vi.mock('$env/dynamic/public', () => ({ env: mocks.env }))
vi.mock('$env/dynamic/private', () => ({ env: {} }))
vi.mock('$lib/core/services/index.js', () => ({ StoreService: class { getStoreByIdOrDomain = mocks.lookup } }))

beforeEach(() => {
	vi.resetModules()
	mocks.lookup.mockReset().mockRejectedValue(new Error('backend unavailable'))
	mocks.env.PUBLIC_LITEKART_API_URL = 'https://api.example.test'
})

function event(path = '/health') {
	const url = new URL(path, 'https://ryan.varnijewels.com')
	return { url, isDataRequest: false, request: new Request(url), locals: {} as any, fetch, cookies: { get: vi.fn(), getAll: () => [], set: vi.fn() } }
}

async function respond(request: ReturnType<typeof event>, resolve: any) {
	const { handle } = await import('../src/hooks.server.js')
	const { with_request_store } = await import('@sveltejs/kit/internal/server')
	const state = { tracing: { record_span: ({ fn }: any) => fn(undefined) } }
	return with_request_store({ event: request, state } as any, () => handle({ event: request, resolve } as any))
}

it('keeps readiness independent of the backend and avoids tenant cookies', async () => {
	const { GET } = await import('../src/routes/health/+server.js')
	const request = event()
	const response = await respond(request, () => GET(request as any))
	expect(response.status).toBe(200)
	expect(await response.text()).toBe('ok')
	expect(response.headers.get('cache-control')).toBe('no-store')
	expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
	expect(mocks.lookup).not.toHaveBeenCalled()
	expect(request.cookies.set).not.toHaveBeenCalled()
})

it('still rejects a container missing its required API configuration', async () => {
	mocks.env.PUBLIC_LITEKART_API_URL = ''
	const { GET } = await import('../src/routes/health/+server.js')
	const request = event()
	const response = await respond(request, () => GET(request as any))
	expect(response.status).toBe(503)
	expect(await response.text()).toContain('PUBLIC_LITEKART_API_URL')
	expect(mocks.lookup).not.toHaveBeenCalled()
})

it('continues resolving the store for ordinary pages', async () => {
	mocks.lookup.mockResolvedValue({ id: 'store-1' })
	const request = event('/about-us')
	const response = await respond(request, async () => new Response('about'))
	expect(response.status).toBe(200)
	expect(mocks.lookup).toHaveBeenCalledOnce()
	expect(request.locals.storeDetails.id).toBe('store-1')
})
