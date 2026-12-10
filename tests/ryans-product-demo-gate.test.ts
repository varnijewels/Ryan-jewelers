import { describe, expect, it, vi } from 'vitest'
const mode = vi.hoisted(() => ({ dev: true }))
vi.mock('$app/environment', () => mode)
import { load } from '../src/routes/(www)/demo/product/+page.server.js'
describe('product demo route', () => {
	it('is private and unindexed in local development', () => {
		mode.dev = true
		const setHeaders = vi.fn()
		expect(load({ setHeaders })).toEqual({ productDemo: true })
		expect(setHeaders).toHaveBeenCalledWith({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' })
	})
	it('is unavailable in a production build', () => {
		mode.dev = false
		expect(() => load({ setHeaders: vi.fn() })).toThrow(expect.objectContaining({ status: 404 }))
	})
})
