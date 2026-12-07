import { describe, expect, it, vi } from 'vitest'
import { StorefrontUserService } from '../src/lib/core/services/user-service.js'

function response(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}

describe('storefront email verification service', () => {
	it('creates the pending account without returning it as a signed-in user', async () => {
		const fetch = vi.fn().mockResolvedValue(response({ id: 'pending-user', userAuthToken: 'test-token' }))
		const input = { firstName: 'Test', lastName: 'Customer', phone: '', email: 'customer+test@example.com', password: 'StrongPassword1!', passwordConfirmation: null, origin: 'https://shop.test' }
		await expect(new StorefrontUserService(fetch).signup(input)).resolves.toBeNull()
		expect(fetch).toHaveBeenCalledOnce()
		const [url, request] = fetch.mock.calls[0]
		expect(url).toBe('/api/auth/signup')
		expect(JSON.parse(request.body)).toMatchObject({ email: input.email, origin: input.origin })
	})

	it('rejects a valid server session belonging to an unverified email', async () => {
		const fetch = vi.fn().mockResolvedValue(response({ id: 'pending-user', isEmailVerified: false }))
		await expect(new StorefrontUserService(fetch).getMe()).rejects.toThrow('Verify your email address before signing in')
	})

	it('restores a verified customer session', async () => {
		const customer = { id: 'verified-user', email: 'customer@example.com', isEmailVerified: true }
		const fetch = vi.fn().mockResolvedValue(response(customer))
		await expect(new StorefrontUserService(fetch).getMe()).resolves.toEqual(customer)
	})

	it('preserves registration errors instead of reporting a successful account', async () => {
		const fetch = vi.fn().mockResolvedValue(response({ message: 'Email already exists' }, 409))
		await expect(new StorefrontUserService(fetch).signup({} as any)).rejects.toMatchObject({ message: 'Email already exists' })
	})
})
