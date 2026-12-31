import { beforeEach, afterEach, expect, it, vi } from 'vitest'

let handler: any
const html = (text = 'public home') => new Response(text, { headers: { 'content-type': 'text/html', 'X-Content-Type-Options': 'nosniff' } })
function event(path = '/', headers: Record<string, string> = {}, method = 'GET') {
	const url = new URL(path, 'https://ryan.varnijewels.com')
	return { url, isDataRequest: false, locals: {} as any, request: new Request(url, { method, headers }), cookies: { getAll: () => [], set: vi.fn() } }
}
beforeEach(async () => { vi.resetModules(); vi.useFakeTimers(); vi.setSystemTime(0); handler = (await import('../src/lib/server/homepage-cache.js')).handleHomepageCache })
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

it('caches only successful anonymous homepage HTML and returns independent response bodies', async () => {
	const resolve = vi.fn(async () => html())
	expect((await handler({ event: event(), resolve })).headers.get('X-Ryan-Homepage-Cache')).toBe('MISS')
	const first = await handler({ event: event(), resolve })
	expect(await first.text()).toBe('public home')
	expect(first.headers.get('X-Ryan-Homepage-Cache')).toBe('HIT')
	expect(first.headers.get('X-Content-Type-Options')).toBe('nosniff')
	expect(await (await handler({ event: event(), resolve })).text()).toBe('public home')
	expect(resolve).toHaveBeenCalledTimes(1)
})

it('bypasses cookies, authorization, queries, other pages, hosts and writes', async () => {
	const resolve = vi.fn(async () => html())
	await handler({ event: event(), resolve })
	const cases = [event('/', { cookie: 'connect.sid=customer' }), event('/', { cookie: 'analytics=visitor' }), event('/', { authorization: 'Bearer test' }), event('/?campaign=test'), event('/checkout'), event('/my'), event('/', {}, 'POST'), event('/', {}, 'HEAD'), event('https://another.example/'), event('https://ryan.varnijewels.com:444/')]
	for (const request of cases) expect((await handler({ event: request, resolve })).headers.has('X-Ryan-Homepage-Cache')).toBe(false)
	expect(resolve).toHaveBeenCalledTimes(1 + cases.length)
})

it('does not cache errors, non-HTML, Set-Cookie or cookies queued by SvelteKit', async () => {
	for (const make of [() => new Response('error', { status: 500 }), () => Response.json({ private: true }), () => new Response('session', { headers: { 'content-type': 'text/html', 'set-cookie': 'session=test' } })]) {
		const resolve = vi.fn(async () => make())
		await handler({ event: event(), resolve }); await handler({ event: event(), resolve })
		expect(resolve).toHaveBeenCalledTimes(2)
	}
	const request = event()
	const resolve = vi.fn(async () => { request.cookies.getAll = () => [{ name: 'session', value: 'test' }] as any; return html('session') })
	await handler({ event: request, resolve })
	const fresh = vi.fn(async () => html('fresh'))
	expect(await (await handler({ event: event(), resolve: fresh })).text()).toBe('fresh')
	expect(fresh).toHaveBeenCalledOnce()
})

it('serves stale HTML immediately while refreshing once and keeps it during an origin failure', async () => {
	await handler({ event: event(), resolve: async () => html('old') })
	vi.setSystemTime(300_001)
	let finish!: (value: Response) => void
	const resolve = vi.fn(() => new Promise<Response>(done => { finish = done }))
	const stale = await handler({ event: event(), resolve })
	expect(stale.headers.get('X-Ryan-Homepage-Cache')).toBe('STALE')
	expect(await stale.text()).toBe('old')
	await handler({ event: event(), resolve }); expect(resolve).toHaveBeenCalledOnce()
	finish(html('new'))
	await vi.waitFor(async () => expect(await (await handler({ event: event(), resolve })).text()).toBe('new'))
	vi.setSystemTime(600_002)
	const failure = vi.fn(async () => { throw new Error('origin unavailable') })
	expect(await (await handler({ event: event(), resolve: failure })).text()).toBe('new')
	await Promise.resolve()
	vi.setSystemTime(4_000_000)
	await expect(handler({ event: event(), resolve: failure })).rejects.toThrow('origin unavailable')
})


it('invalidates the old public response if the origin now requires authentication', async () => {
	await handler({ event: event(), resolve: async () => html('old public') })
	vi.setSystemTime(300_001)
	await (await handler({ event: event(), resolve: async () => new Response('sign in', { status: 401 }) })).text()
	const resolve = vi.fn(async () => new Response('sign in', { status: 401 }))
	expect((await handler({ event: event(), resolve })).status).toBe(401)
	expect(resolve).toHaveBeenCalledOnce()
})


it('retains only the verified public store identifier for fresh anonymous visitors', async () => {
	const request = event()
	request.locals.storeDetails = { id: 'public-store' }
	const resolve = vi.fn(async () => { request.cookies.getAll = () => [{ name: 'litekart_store_id', value: 'public-store' }] as any; const response = html(); response.headers.set('set-cookie', 'litekart_store_id=public-store; Path=/; HttpOnly; Secure; SameSite=Lax'); return response })
	await handler({ event: request, resolve })
	const visitor = event()
	expect((await handler({ event: visitor, resolve })).headers.get('X-Ryan-Homepage-Cache')).toBe('HIT')
	const hit = await handler({ event: visitor, resolve })
	expect(hit.headers.getSetCookie()).toEqual(['litekart_store_id=public-store; Path=/; HttpOnly; Secure; SameSite=Lax'])
	expect(resolve).toHaveBeenCalledOnce()
})

it('rejects a store-cookie value that does not match the resolved public store', async () => {
	const request = event()
	request.locals.storeDetails = { id: 'public-store' }
	const resolve = vi.fn(async () => { request.cookies.getAll = () => [{ name: 'litekart_store_id', value: 'unexpected-value' }] as any; return html('unshared') })
	await handler({ event: request, resolve })
	const fresh = vi.fn(async () => html('fresh visitor'))
	expect(await (await handler({ event: event(), resolve: fresh })).text()).toBe('fresh visitor')
	expect(fresh).toHaveBeenCalledOnce()
})


it('keeps SvelteKit navigation JSON separate from cached homepage HTML', async () => {
	await handler({ event: event(), resolve: async () => html() })
	const request = event()
	request.isDataRequest = true
	const resolve = vi.fn(async () => Response.json({ type: 'data', nodes: [] }))
	const response = await handler({ event: request, resolve })
	expect(response.headers.get('content-type')).toContain('application/json')
	expect(await response.json()).toEqual({ type: 'data', nodes: [] })
	expect(resolve).toHaveBeenCalledOnce()
	expect((await handler({ event: event(), resolve })).headers.get('X-Ryan-Homepage-Cache')).toBe('HIT')
})
