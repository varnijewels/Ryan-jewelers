<script lang="ts">
	import { ArrowLeft, Check, LoaderIcon, X, Phone, Mail } from '@lucide/svelte'
	import * as InputOTP from '$lib/components/ui/input-otp/index.js'
	import Button from '$lib/components/ui/button/button.svelte'
	import { Label } from '$lib/components/ui/label/index.js'
	import { env } from '$env/dynamic/public'
	import Textbox from '$lib/components/form/textbox.svelte'
	import Modal from '../common/modal.svelte'
	import { page } from '$app/state'
	import { AuthButton } from '$lib/core/components/index.js'
	import { LoginModule, loginModuleSchema as schemas } from '$lib/core/composables/index.js'
	import { z } from 'zod'
	import { toast } from '@misiki/kitcommerce-core'
	import { refreshLoginWishlist } from '$lib/theme/ryans-jewels/login-session.js'
	import { authService } from '$lib/core/services/index.js'
	import { goto } from '$app/navigation'
	import RyansJewelsAuthPopupShell from '$lib/theme/ryans-jewels/RyansJewelsAuthPopupShell.svelte'
	import RjBrandName from '$lib/theme/ryans-jewels/RjBrandName.svelte'

	let { show = $bindable(false), manageHistory = true } = $props()

	const customPhoneSchema = z.string().refine((val) => schemas.phone.safeParse(val.replace(/\s+/g, '')).success, 'Please enter a valid phone number')

	const loginModule = new LoginModule()
	const userState = loginModule.userState
	let resendSeconds = $state(0)
	let otpCooldownStarted = $state(false)
	let resendTimer: ReturnType<typeof setInterval> | undefined

	const recipient = $derived(
		loginModule.identifier.length > 4
			? `${loginModule.identifier.slice(0, Math.min(4, loginModule.identifier.length - 4))}${'•'.repeat(4)}${loginModule.identifier.slice(-2)}`
			: loginModule.identifier
	)
	const loginPrompt = $derived(
		loginModule.isPhoneNumber ? 'Use your phone number to receive a one-time code.' : 'Use your email and password to continue.'
	)

	function checkoutReturnTo() {
		const redirect = page.url.searchParams.get('redirect')
		if (redirect) return decodeURIComponent(redirect)
		if (typeof sessionStorage === 'undefined') return ''
		return sessionStorage.getItem('rj-auth-return-to') || ''
	}

	async function resumeCheckout() {
		const returnTo = checkoutReturnTo()
		const user = userState.user as any
		if (!user?.userId && !user?.id) return
		show = false
		if (returnTo) {
			sessionStorage.removeItem('rj-auth-return-to')
			await goto(returnTo, { replaceState: true, invalidateAll: true })
			return
		}

		const currentUrl = new URL(page.url)
		currentUrl.searchParams.delete('show_auth')
		currentUrl.searchParams.delete('login')
		currentUrl.searchParams.delete('redirect')
		await goto(`${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`, { replaceState: true, invalidateAll: true })
	}

	async function handleLogin(event: SubmitEvent) {
		if (loginModule.isPhoneNumber) {
			let phone = loginModule.identifier.replace(/\s+/g, '')
			if (phone && !phone.startsWith('+')) phone = (page?.data?.store?.storeCountry?.dialCode || '+91') + phone
			loginModule.identifier = phone
			await loginModule.handleSubmit(event)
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
			await resumeCheckout()
		} catch (error: any) {
			toast.error(error?.message || 'Login failed')
		} finally {
			loginModule.isLoading = false
		}
	}

	function startResendCooldown() {
		resendSeconds = 30
		if (resendTimer) clearInterval(resendTimer)
		resendTimer = setInterval(() => {
			resendSeconds = Math.max(0, resendSeconds - 1)
			if (resendSeconds === 0 && resendTimer) {
				clearInterval(resendTimer)
				resendTimer = undefined
			}
		}, 1000)
	}

	async function handleResendOtp() {
		if (resendSeconds > 0) return
		try {
			await authService.getOtp({ phone: loginModule.identifier })
			toast.success('OTP resent successfully')
			startResendCooldown()
		} catch (e: any) {
			toast.error(e.message || 'Failed to resend OTP')
		}
	}

	$effect(() => {
		if (loginModule.step === 2 && loginModule.otpInputRef) {
			const el = loginModule.otpInputRef as HTMLElement
			const input = el.querySelector('input') as HTMLInputElement | null
			if (input) {
				input.focus()
			} else {
				el.focus()
			}
		}
	})

	$effect(() => {
		if (loginModule.step === 2 && !otpCooldownStarted) {
			otpCooldownStarted = true
			startResendCooldown()
		} else if (loginModule.step !== 2) {
			otpCooldownStarted = false
		}
	})

	$effect(() => {
		if (show) {
			loginModule.step = 1
			loginModule.otp = ''
			loginModule.identifier = ''
			verifiedOtp = ''
		}
	})

	import { onDestroy, onMount } from 'svelte'

	onMount(() => {
		// Remove legacy local mock sessions; only the real auth API may sign a user in.
		if (document.cookie.includes('connect.sid=dev-session')) {
			document.cookie = 'connect.sid=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
			document.cookie = 'me=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
			userState.user = null
		}
	})

	onDestroy(() => {
		if (resendTimer) clearInterval(resendTimer)
	})

	let verifiedOtp = $state('')

	$effect(() => {
		if (loginModule.otp.length === 4 && loginModule.otp !== verifiedOtp && !loginModule.isLoading && !userState.loading) {
			verifiedOtp = loginModule.otp
			loginModule.handleVerifyOtp().then(resumeCheckout)
		} else if (loginModule.otp.length !== 4) {
			verifiedOtp = ''
		}
	})
</script>

<Modal
	bind:show
	{manageHistory}
	rounded
	hideHeader
	hideFooter
	useMaxHeight
	class="p-0"
	hAuto
	wAuto
>
	<RyansJewelsAuthPopupShell>
	<div
		class="rj-auth-content"
	>
		<!-- Close Icon -->
		<div class="rj-auth-close">
			<button
				type="button"
				aria-label="Close modal button"
				class="inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
				onclick={() => {
					show = false
					loginModule.removeUrlParams()
				}}
			>
				<X class="h-5 w-5" />
			</button>
		</div>

		{#if loginModule.step === 1}
			<header class="rj-auth-header">
				<div class="auth-wordmark"><RjBrandName /></div>
				<span class="auth-heading-label">Your Ryan account</span>
				<h1>Welcome back</h1>
				<p>{loginPrompt}</p>
			</header>
			<form
				onsubmit={async (e) => {
					await handleLogin(e)
				}}
				class="rj-auth-form"
			>
				<div class="rj-login-body">
					<div class="rj-login-fields">
						{#if !page.data.store?.loginType || page.data.store?.loginType == 'BOTH'}
							<div class="rj-auth-switch" aria-label="Choose a sign in method">
								<button type="button" class:active={loginModule.isPhoneNumber} aria-pressed={loginModule.isPhoneNumber} onclick={() => !loginModule.isPhoneNumber && loginModule.switchLoginType()}><Phone size={16} aria-hidden="true" />Phone</button>
								<button type="button" class:active={!loginModule.isPhoneNumber} aria-pressed={!loginModule.isPhoneNumber} onclick={() => loginModule.isPhoneNumber && loginModule.switchLoginType()}><Mail size={16} aria-hidden="true" />Email</button>
							</div>
						{/if}
						<div class="rj-login-field">
							<Label for="identifier" class="mb-1 block text-sm font-semibold text-gray-800 dark:text-gray-200">
								{#if loginModule.identifier.length === 0}
									{#if page.data.store?.loginType === 'PHONE'}
										Phone Number
									{:else if page.data.store?.loginType === 'EMAIL'}
										Email Address
									{:else}
										{loginModule.isPhoneNumber ? 'Phone Number' : 'Email Address'}
									{/if}
								{:else}
									{loginModule.isPhoneNumber ? 'Phone Number' : 'Email Address'}
								{/if}
							</Label>
							{#key loginModule.isPhoneNumber}
								<Textbox
									id="identifier"
									name="identifier"
									bind:value={loginModule.identifier}
									placeholder={loginModule.isPhoneNumber ? '+91234567890' : 'johndoe@gmail.com'}
									type={loginModule.isPhoneNumber ? 'tel' : 'email'}
									schema={loginModule.isPhoneNumber ? customPhoneSchema : schemas.email}
									oninput={(e) => {
										if (loginModule.isPhoneNumber) {
											const target = e.target as HTMLInputElement
											const current = target.value
											const cleaned = current.replace(/[^\d\+\s]/g, '')
											if (current !== cleaned) {
												const start = target.selectionStart
												target.value = cleaned
												loginModule.identifier = cleaned
												if (start !== null) {
													target.setSelectionRange(start - 1, start - 1)
												}
											} else {
												loginModule.identifier = current
											}
										}
									}}
									class="h-14 text-base"
									required
								/>
							{/key}
						</div>

						{#if !loginModule.isPhoneNumber}
							<div class="rj-login-field">
								<Label for="password" class="text-sm font-medium text-gray-700 dark:text-gray-300">Password</Label>
								<Textbox
									id="password"
									name="password"
									type="password"
									bind:value={loginModule.password}
									placeholder="Enter your password"
									schema={schemas.password}
									class="h-12"
									required
								/>
							</div>
						{/if}
					</div>
					{#if !loginModule.isPhoneNumber}
						<div class="auth-forgot-row">
							<!-- <div>
							{#if env.PUBLIC_IS_DEMO_MODE}
								<Button
									variant="secondary"
									type="button"
									class="border border-green-600 bg-green-50 text-sm text-green-600 hover:bg-green-100 hover:text-green-500"
									onclick={loginModule.useDemoCredentials}
								>
									Use demo credentials
								</Button>
							{/if}
						</div> -->
							<div class="flex items-center justify-end">
								<AuthButton type="forgot-password" extraqueries={{ email: loginModule.identifier, redirect: checkoutReturnTo() }}>
									<Button variant="link" class="-mr-4 text-sm text-gray-600 hover:text-gray-500">Forgot password?</Button>
								</AuthButton>
							</div>
						</div>
					{/if}

					<Button
						type="submit"
						class="rj-auth-submit"
						disabled={userState.loading || loginModule.isLoading}
					>
						{#if loginModule.isPhoneNumber && (loginModule.isLoading || userState.loading)}
							<LoaderIcon class="mr-2 h-5 w-5 animate-spin" />
							Sending OTP...
						{:else if (loginModule.isLoading || userState.loading) && !loginModule.isPhoneNumber}
							<LoaderIcon class="mr-2 h-5 w-5 animate-spin" />
							Signing in...
						{:else}
							{loginModule.isPhoneNumber ? 'Send OTP' : 'Sign In'}
						{/if}
					</Button>

					{#if loginModule.showSignupButton && page.data.store?.loginType !== 'PHONE'}
						<div class="rj-auth-alternate">
							<p class="text-sm text-gray-500 dark:text-gray-400">
								New to {page?.data?.store?.name}?
								<AuthButton type="signup" extraqueries={{ redirect: checkoutReturnTo() }} class="ml-1 font-semibold text-gray-900 hover:underline dark:text-white">Create an account</AuthButton>
							</p>
						</div>
					{/if}

					<div class="rj-auth-terms">
						<p>
							By continuing, you agree to our
							<a href="/terms-and-conditions" class="font-medium text-gray-700 hover:underline dark:text-gray-300" onclick={() => (show = false)}
								>Terms & Conditions</a
							>
						</p>

						{#if page?.data?.store?.plugins?.isMultiVendor?.active}
							<div class="pt-0.5">
								<a
									href="/auth/join-as-vendor"
									class="font-medium text-gray-600 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white"
									onclick={() => (show = false)}>Join as a Vendor</a
								>
							</div>
						{/if}
					</div>
				</div>
			</form>
		{:else if loginModule.step === 2}
			<div class="flex min-h-[min(540px,100dvh)] flex-col py-1 sm:min-h-0">
				<div class="flex items-center justify-between">
					<button
						type="button"
						class="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
						onclick={() => (loginModule.step = 1)}
					>
						<ArrowLeft class="h-4 w-4" /> Change number
					</button>
					<span class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400"
						><Check class="h-3.5 w-3.5 text-primary" /> Code sent</span
					>
				</div>

				<div class="mt-10 space-y-2 text-center sm:mt-8">
					<h2 class="text-3xl font-bold tracking-tight text-gray-950 dark:text-white">Check your phone</h2>
					<p class="text-sm leading-6 text-gray-600 dark:text-gray-300">
						Enter the 4-digit code sent to <span class="font-semibold text-gray-950 dark:text-white">{recipient}</span>.
					</p>
				</div>

				<div class="flex flex-1 items-center justify-center py-10 sm:py-8">
					<InputOTP.Root
						aria-label="Four digit verification code"
						maxlength={4}
						pattern="\d*"
						bind:value={loginModule.otp}
						bind:ref={loginModule.otpInputRef}
					>
						{#snippet children({ cells })}
							<InputOTP.Group class="gap-2.5 sm:gap-3">
								{#each cells as cell}
									<InputOTP.Slot
										{cell}
										class="h-14 w-12 rounded-md border border-gray-300 bg-white text-xl font-bold shadow-sm transition-colors dark:border-gray-600 dark:bg-gray-900 {cell.isActive
											? 'border-primary ring-2 ring-primary/35'
											: ''}"
									/>
								{/each}
							</InputOTP.Group>
						{/snippet}
					</InputOTP.Root>
				</div>
				<input type="hidden" name="otp" bind:value={loginModule.otp} />

				<div class="space-y-4 text-center">
					<Button
						class="h-12 w-full text-base font-semibold shadow-sm"
						onclick={async () => {
							await loginModule.handleVerifyOtp()
							await resumeCheckout()
						}}
						disabled={loginModule.otp.length !== 4 || userState.loading}
					>
						{#if userState.loading}
							<LoaderIcon class="mr-2 h-5 w-5 animate-spin" /> Verifying...
						{:else}
							Continue
						{/if}
					</Button>
					<p class="text-sm text-gray-600 dark:text-gray-300">
						{#if resendSeconds > 0}
							Resend code in {resendSeconds}s
						{:else}
							Didn't get it? <button
								type="button"
								class="min-h-11 font-semibold text-gray-950 underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-white"
								onclick={handleResendOtp}>Resend code</button
							>
						{/if}
					</p>
				</div>
			</div>
		{/if}
	</div>
	</RyansJewelsAuthPopupShell>
</Modal>
