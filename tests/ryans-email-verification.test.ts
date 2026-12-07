import { describe, expect, it, vi } from 'vitest'

vi.mock('$lib/core/services/index.js', async () => ({ AuthService: (await import('@misiki/litekart-connector')).AuthService }))
import { load } from '../src/routes/(www)/auth/verify/+page.server.js'

function event(query: string, status = 200) {
	return {
		url: new URL(`https://shop.test/auth/verify?${query}`),
		fetch: vi.fn().mockResolvedValue(new Response(JSON.stringify(status === 200 ? { success: true } : { message: 'Invalid or expired token' }), { status, headers: { 'content-type': 'application/json' } }))
	} as any
}

describe('email verification links', () => {
	it.each(['customer+test@example.com', 'customer%2Btest%40example.com'])('verifies a plus address from an API email link: %s', async (email) => {
		const request = event(`email=${email}&token=one-use-test-token`)
		await expect(load(request)).resolves.toEqual({ status: 'success' })
		const [url, options] = request.fetch.mock.calls[0]
		expect(url).toBe('/api/auth/verify-email')
		expect(JSON.parse(options.body)).toEqual({ email: 'customer+test@example.com', token: 'one-use-test-token' })
	})

	it.each(['email=customer@example.com', 'token=one-use-test-token', ''])('rejects incomplete links without calling the API: %s', async (query) => {
		const request = event(query)
		await expect(load(request)).resolves.toEqual({ status: 'failed' })
		expect(request.fetch).not.toHaveBeenCalled()
	})

	it('does not display success for an invalid or expired token', async () => {
		await expect(load(event('email=customer%40example.com&token=expired-test-token', 400))).resolves.toEqual({ status: 'failed' })
	})
})
