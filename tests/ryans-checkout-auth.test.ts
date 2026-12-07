import { describe, expect, it, vi } from 'vitest'

vi.mock('$lib/core/services/index.js', () => ({
	UserService: class {
		constructor(private fetch: typeof globalThis.fetch) {}

		async getMe() {
			const response = await this.fetch('/api/users/me')
			if (!response.ok) throw new Error('Invalid session')
			return response.json()
		}
	}
}))

import { load } from '../src/routes/(www)/checkout/+layout.server.js'

function event(path: string, sid?: string, response = new Response('{}', { status: 401 }), guestCheckout = false) {
	return {
		cookies: { get: (name: string) => (name === 'connect.sid' ? sid : undefined) },
		fetch: vi.fn().mockResolvedValue(response),
		parent: vi.fn().mockResolvedValue({ store: { plugins: { isGuestCheckout: { active: guestCheckout } } } }),
		url: new URL(`https://shop.test${path}`)
	} as any
}

function customer() {
	return new Response(JSON.stringify({ id: 'user_1' }), {
		status: 200,
		headers: { 'content-type': 'application/json' }
	})
}

describe('Ryan checkout authentication', () => {
	it('requires login before serving the cart, address or payment pages', async () => {
		for (const path of ['/checkout/cart', '/checkout/address', '/checkout/payment']) {
			await expect(load(event(path))).rejects.toMatchObject({
				status: 307,
				location: `/auth/login?redirect=${encodeURIComponent(path)}`
			})
		}
	})

	it('retains the cart return URL without redirecting back to the protected cart before login', async () => {
		await expect(load(event('/checkout/cart?coupon=GIFT'))).rejects.toMatchObject({
			status: 307,
			location: '/auth/login?redirect=%2Fcheckout%2Fcart%3Fcoupon%3DGIFT'
		})
	})

	it('allows an authenticated customer to open the cart and continue checkout', async () => {
		for (const path of ['/checkout/cart', '/checkout/address', '/checkout/payment']) {
			await expect(load(event(path, 'valid-session', customer()))).resolves.toEqual({})
		}
	})

	it('requires cart login even if guest checkout is enabled', async () => {
		await expect(load(event('/checkout/cart', undefined, undefined, true))).rejects.toMatchObject({
			status: 307, location: '/auth/login?redirect=%2Fcheckout%2Fcart'
		})
	})

	it('rejects an unverified signup session at every protected checkout step', async () => {
		for (const path of ['/checkout/cart', '/checkout/address', '/checkout/payment']) {
			const response = new Response(JSON.stringify({ id: 'pending-user', isEmailVerified: false }), { status: 200 })
			await expect(load(event(path, 'signup-session', response))).rejects.toMatchObject({ status: 307, location: '/auth/login?redirect=' + encodeURIComponent(path) })
		}
	})

	it('rejects expired sessions and empty user responses', async () => {
		for (const response of [new Response('{}', { status: 401 }), new Response('{}', { status: 200 })]) {
			await expect(load(event('/checkout/cart', 'stale-session', response))).rejects.toMatchObject({
				status: 307, location: '/auth/login?redirect=%2Fcheckout%2Fcart'
			})
		}
	})

	it('does not accept the old local dev-session as a customer login', async () => {
		const request = event('/checkout/cart', 'dev-session', customer())
		await expect(load(request)).rejects.toMatchObject({ status: 307, location: '/auth/login?redirect=%2Fcheckout%2Fcart' })
		expect(request.fetch).not.toHaveBeenCalled()
	})

	it('keeps enabled guest address and payment flows working', async () => {
		for (const path of ['/checkout/address', '/checkout/payment']) {
			await expect(load(event(path, undefined, undefined, true))).resolves.toEqual({})
		}
	})

	it('leaves order result routes available', async () => {
		for (const path of ['/checkout/success', '/checkout/failed', '/checkout/process']) {
			const request = event(path)
			await expect(load(request)).resolves.toEqual({})
			expect(request.fetch).not.toHaveBeenCalled()
		}
	})
})
