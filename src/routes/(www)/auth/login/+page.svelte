<script lang="ts">
	import { LoaderIcon, Mail, Phone } from '@lucide/svelte'
	import { goto } from '$app/navigation'
	import { page } from '$app/state'
	import { toast } from 'svelte-sonner'
	import { LoginModule } from '$lib/core/composables/index.js'
	import { refreshLoginWishlist } from '$lib/theme/ryans-jewels/login-session.js'
	import { authService } from '$lib/core/services/index.js'
	import { normalizePhone } from '$lib/theme/ryans-jewels/auth-flow.js'
	import RyansJewelsAuthShell from '$lib/theme/ryans-jewels/RyansJewelsAuthShell.svelte'

	const loginModule = new LoginModule()
	const userState = loginModule.userState
	let showPassword = $state(false)
	let resending = $state(false)

	function redirectTarget() {
		const stored = typeof sessionStorage === 'undefined' ? '' : sessionStorage.getItem('rj-auth-return-to') || ''
		const requested = page.url.searchParams.get('redirect') || stored
		try {
			const decoded = decodeURIComponent(requested)
			return decoded.startsWith('/') && !decoded.startsWith('//') ? decoded : '/my'
		} catch {
			return '/my'
		}
	}

	function authHref(path: string) {
		const redirect = page.url.searchParams.get('redirect')
		return redirect ? `${path}?redirect=${encodeURIComponent(redirect)}` : path
	}

	async function finishLogin() {
		if (!userState.user) return
		if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('rj-auth-return-to')
		await goto(redirectTarget(), { replaceState: true, invalidateAll: true })
	}

	async function handleLogin(event: SubmitEvent) {
		if (loginModule.isPhoneNumber) {
			event.preventDefault()
			const phone = normalizePhone(loginModule.identifier, page.data.store?.storeCountry?.dialCode || '+91')
			if (!/^\+[1-9]\d{7,14}$/.test(phone)) return toast.error('Please enter a valid phone number')
			loginModule.identifier = phone
			loginModule.isLoading = true
			try {
				await authService.getOtp({ phone })
				loginModule.step = 2
			} catch (error: any) {
				toast.error(error?.message || 'Unable to send the verification code')
			} finally {
				loginModule.isLoading = false
			}
			return
		}

		event.preventDefault()
		loginModule.isLoading = true
		try {
			const user = await authService.login({
				email: loginModule.identifier,
				password: loginModule.password,
				cartId: loginModule.cartState?.cart?.id
			})
			if (!user) return
			userState.user = user
			void loginModule.cartState?.updateEmail({ email: loginModule.identifier }).catch(() => undefined)
			void refreshLoginWishlist(loginModule.wishlistState)
			await finishLogin()
		} catch (error: any) {
			toast.error(error?.message || 'Login failed')
		} finally {
			loginModule.isLoading = false
		}
	}

	async function verifyOtp(event: SubmitEvent) {
		event.preventDefault()
		if (loginModule.isLoading) return
		loginModule.isLoading = true
		try {
			const user = await authService.verifyOtp({ phone: loginModule.identifier, otp: loginModule.otp })
			if (!user) return
			userState.user = user
			void refreshLoginWishlist(loginModule.wishlistState)
			await finishLogin()
		} catch (error: any) {
			toast.error(error?.message || 'The verification code is invalid or expired')
		} finally {
			loginModule.isLoading = false
		}
	}

	async function resendOtp() {
		if (resending) return
		resending = true
		try {
			await authService.getOtp({ phone: loginModule.identifier })
			toast.success('A new verification code has been sent')
		} catch (error: any) {
			toast.error(error?.message || 'Unable to resend the code')
		} finally {
			resending = false
		}
	}
</script>

<svelte:head>
	<title>Sign In | Ryan Jewelers</title>
	<meta name="description" content="Sign in to your Ryan Jewelers account for faster checkout, saved jewelry and order tracking." />
</svelte:head>

<RyansJewelsAuthShell eyebrow="WELCOME BACK" title={loginModule.step === 2 ? 'Verify your number' : 'Sign in to your account'} description={loginModule.step === 2 ? `Enter the 4-digit code sent to ${loginModule.identifier}.` : 'Continue to your saved jewelry, orders and a faster checkout experience.'}>
	{#if loginModule.step === 1}
		{#if !page.data.store?.loginType || page.data.store.loginType === 'BOTH'}
			<div class="rj-auth-switch" aria-label="Choose a sign in method">
				<button type="button" class:active={loginModule.isPhoneNumber} aria-pressed={loginModule.isPhoneNumber} onclick={() => !loginModule.isPhoneNumber && loginModule.switchLoginType()}><Phone size={16} />Phone</button>
				<button type="button" class:active={!loginModule.isPhoneNumber} aria-pressed={!loginModule.isPhoneNumber} onclick={() => loginModule.isPhoneNumber && loginModule.switchLoginType()}><Mail size={16} />Email</button>
			</div>
		{/if}

		<form class="rj-auth-form" onsubmit={handleLogin} aria-label="Sign in form">
			<label>
				<span>{loginModule.isPhoneNumber ? 'Phone number' : 'Email address'}</span>
				<input name="identifier" type={loginModule.isPhoneNumber ? 'tel' : 'email'} bind:value={loginModule.identifier} placeholder={loginModule.isPhoneNumber ? '+91 98765 43210' : 'you@example.com'} autocomplete={loginModule.isPhoneNumber ? 'tel' : 'email'} required />
			</label>

			{#if !loginModule.isPhoneNumber}
				<label>
					<span>Password</span>
					<div class="rj-password">
						<input name="password" type={showPassword ? 'text' : 'password'} bind:value={loginModule.password} placeholder="Enter your password" autocomplete="current-password" minlength="8" required />
						<button type="button" onclick={() => (showPassword = !showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
					</div>
				</label>
				<a class="rj-forgot" href={authHref('/auth/forgot-password')}>Forgot password?</a>
			{/if}

			<button class="rj-auth-submit" type="submit" disabled={loginModule.isLoading || userState.loading}>
				{#if loginModule.isLoading || userState.loading}<LoaderIcon size={18} class="spin" />{/if}
				{loginModule.isLoading || userState.loading ? 'Please wait...' : loginModule.isPhoneNumber ? 'Send verification code' : 'Sign in'}
			</button>
		</form>

		<p class="rj-auth-alternate">New to Ryan Jewelers? <a href={authHref('/auth/signup')}>Create your account</a></p>
	{:else}
		<form class="rj-auth-form" onsubmit={verifyOtp} aria-label="Verify phone number">
			<label>
				<span>Verification code</span>
				<input class="rj-otp" name="otp" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" bind:value={loginModule.otp} placeholder="0000" autocomplete="one-time-code" required />
			</label>
			<button class="rj-auth-submit" type="submit" disabled={loginModule.otp.length !== 4 || loginModule.isLoading || userState.loading}>
				{#if loginModule.isLoading || userState.loading}<LoaderIcon size={18} class="spin" />{/if}
				{loginModule.isLoading || userState.loading ? 'Verifying...' : 'Verify & continue'}
			</button>
		</form>
		<div class="rj-otp-actions">
			<button type="button" onclick={() => { loginModule.step = 1; loginModule.otp = '' }}>Change number</button>
			<button type="button" disabled={resending} onclick={resendOtp}>{resending ? 'Sending...' : 'Resend code'}</button>
		</div>
	{/if}

	<p class="rj-auth-terms">By continuing, you agree to our <a href="/terms-and-conditions">Terms</a> and <a href="/privacy-policy">Privacy Policy</a>.</p>
</RyansJewelsAuthShell>
