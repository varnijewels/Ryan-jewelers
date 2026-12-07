import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { readFile } from 'node:fs/promises'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { refreshLoginWishlist } from '../src/lib/theme/ryans-jewels/login-session.js'

const mocks = vi.hoisted(() => ({ login: vi.fn(), goto: vi.fn().mockResolvedValue(undefined), error: vi.fn(), wishlist: undefined as any, userState: { user: null as any } }))
vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost:3000/auth/login'), data: { store: { loginType: 'EMAIL' } } } }))
vi.mock('$app/navigation', () => ({ goto: mocks.goto }))
vi.mock('$lib/core/services/index.js', () => ({ authService: { login: mocks.login } }))
vi.mock('svelte-sonner', () => ({ toast: { error: mocks.error } }))
vi.mock('$lib/core/composables/index.js', () => ({ LoginModule: class {
	userState = mocks.userState
	wishlistState = mocks.wishlist
	cartState = undefined
	isPhoneNumber = false
	isLoading = false
	step = 1
	identifier = ''
	password = ''
} }))
import LoginPage from '../src/routes/(www)/auth/login/+page.svelte'
beforeEach(() => { vi.clearAllMocks(); mocks.wishlist = undefined; mocks.userState.user = null; sessionStorage.clear(); mocks.login.mockResolvedValue({ id: 'verified-customer', isEmailVerified: true, role: 'USER' }) })

describe('verified login completion', () => {
	it('redirects a verified customer when the optional wishlist state is missing', async () => {
		render(LoginPage)
		await fireEvent.input(screen.getByLabelText('Email address'), { target: { value: 'customer@example.com' } })
		await fireEvent.input(screen.getByLabelText('Password'), { target: { value: 'ExamplePassword1' } })
		await fireEvent.submit(screen.getByRole('form', { name: 'Sign in form' }))
		await waitFor(() => expect(mocks.goto).toHaveBeenCalledWith('/my', { replaceState: true, invalidateAll: true }))
		expect(mocks.error).not.toHaveBeenCalled()
		expect(mocks.userState.user.id).toBe('verified-customer')
	})
	it('does not turn a wishlist network error into a failed login', async () => {
		mocks.wishlist = { setState: vi.fn().mockRejectedValue(new Error('Wishlist unavailable')) }
		render(LoginPage)
		await fireEvent.submit(screen.getByRole('form', { name: 'Sign in form' }))
		await waitFor(() => expect(mocks.goto).toHaveBeenCalled())
		expect(mocks.wishlist.setState).toHaveBeenCalledOnce()
		expect(mocks.error).not.toHaveBeenCalled()
	})
	it('preserves authentication errors and stays on the login page', async () => {
		mocks.login.mockRejectedValueOnce(new Error('Email is not verified'))
		render(LoginPage)
		await fireEvent.submit(screen.getByRole('form', { name: 'Sign in form' }))
		await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('Email is not verified'))
		expect(mocks.goto).not.toHaveBeenCalled()
	})
	it('handles missing, synchronous and asynchronous wishlist failures without rejection', async () => {
		for (const wishlist of [undefined, null, {}, { setState: () => { throw new Error('Failed') } }, { setState: async () => { throw new Error('Failed') } }]) await expect(refreshLoginWishlist(wishlist)).resolves.toBeUndefined()
		const setState = vi.fn().mockResolvedValue(undefined)
		await refreshLoginWishlist({ setState })
		expect(setState).toHaveBeenCalledOnce()
	})
	it('gives every route one shared cart/wishlist context and covers both login surfaces', async () => {
		const root = await readFile('src/routes/+layout.svelte', 'utf8')
		expect(root).toContain('const wishlistState = setWishlistState()')
		expect(root).toContain('setCartState()')
		for (const group of ['(www)', '(legal)', '(my)']) {
			const child = await readFile(`src/routes/${group}/+layout.svelte`, 'utf8')
			expect(child).not.toContain('setWishlistState()')
			expect(child).not.toContain('setCartState()')
		}
		for (const path of ['src/routes/(www)/auth/login/+page.svelte', 'src/lib/components/auth/login-modal.svelte']) {
			const source = await readFile(path, 'utf8')
			expect(source).toContain('refreshLoginWishlist(loginModule.wishlistState)')
			expect(source).not.toContain('loginModule.wishlistState.setState()')
		}
	})
})
