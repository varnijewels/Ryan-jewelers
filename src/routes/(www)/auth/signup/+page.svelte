<script lang="ts">
	import { LoaderIcon } from '@lucide/svelte'
	import { goto } from '$app/navigation'
	import { page } from '$app/state'
	import { toast } from 'svelte-sonner'
	import { getUserState } from '$lib/core/stores/index.js'
	import RyansJewelsAuthShell from '$lib/theme/ryans-jewels/RyansJewelsAuthShell.svelte'

	const userState = getUserState()
	let firstName = $state('')
	let lastName = $state('')
	let email = $state('')
	let password = $state('')
	let confirmPassword = $state('')
	let accepted = $state(false)
	let showPassword = $state(false)
	let isLoading = $state(false)
	const passwordsMismatch = $derived(confirmPassword.length > 0 && password !== confirmPassword)
	const passwordValid = $derived(password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password))

	function authHref(path: string) {
		const redirect = page.url.searchParams.get('redirect')
		return redirect ? `${path}?redirect=${encodeURIComponent(redirect)}` : path
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault()
		if (!passwordValid) return toast.error('Use 8+ characters with uppercase, lowercase, number and symbol')
		if (passwordsMismatch || password !== confirmPassword) return toast.error('Passwords do not match')
		if (!accepted) return toast.error('Please accept the Terms and Privacy Policy')
		isLoading = true
		try {
			const result = await userState.signup({ firstName, lastName, email, password, origin: page.url.origin })
			if (!result) return
			const redirect = page.url.searchParams.get('redirect')
			if (redirect && typeof sessionStorage !== 'undefined') sessionStorage.setItem('rj-auth-return-to', redirect)
			toast.success('Account created successfully')
			await goto(`/auth/signup/success?email=${encodeURIComponent(email)}`)
		} catch (error: any) {
			toast.error(error?.message || 'Unable to create your account')
		} finally {
			isLoading = false
		}
	}
</script>

<svelte:head>
	<title>Create Account | Ryan Jewelers</title>
	<meta name="description" content="Create your Ryan Jewelers account for saved jewelry, order updates and a faster secure checkout." />
</svelte:head>

<RyansJewelsAuthShell eyebrow="JOIN THE RYAN EXPERIENCE" title="Create your account" description="Save your favourites and track your orders.">
	<form class="rj-signup-form" onsubmit={handleSubmit} aria-label="Create account form">
		<div class="rj-name-row">
			<label><span>First name</span><input name="firstName" bind:value={firstName} autocomplete="given-name" minlength="2" placeholder="First name" required /></label>
			<label><span>Last name</span><input name="lastName" bind:value={lastName} autocomplete="family-name" minlength="2" placeholder="Last name" required /></label>
		</div>
		<label><span>Email address</span><input name="email" type="email" bind:value={email} autocomplete="email" placeholder="you@example.com" required /></label>
		<div class="rj-password-row">
			<label>
				<span>Password</span>
				<div class="rj-password">
					<input name="password" type={showPassword ? 'text' : 'password'} bind:value={password} autocomplete="new-password" minlength="8" placeholder="New password" required />
					<button type="button" onclick={() => (showPassword = !showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
				</div>
			</label>
			<label><span>Confirm password</span><input class:error={passwordsMismatch} name="confirmPassword" type={showPassword ? 'text' : 'password'} bind:value={confirmPassword} autocomplete="new-password" minlength="8" placeholder="Repeat your password" required /></label>
		</div>
		<div class="rj-password-note" class:valid={passwordValid && !passwordsMismatch}>
			<span>{passwordValid && !passwordsMismatch ? '✓' : '◇'}</span>
			{passwordsMismatch ? 'Your passwords do not match.' : 'Use 8+ characters with uppercase, lowercase, a number and a symbol.'}
		</div>
		<label class="rj-consent">
			<input type="checkbox" bind:checked={accepted} required />
			<span>I agree to the <a href="/terms-and-conditions">Terms & Conditions</a> and <a href="/privacy-policy">Privacy Policy</a>.</span>
		</label>
		<button class="rj-auth-submit" type="submit" disabled={isLoading || !accepted || !passwordValid || password !== confirmPassword}>
			{#if isLoading}<LoaderIcon size={18} class="spin" />{/if}
			{isLoading ? 'Creating your account...' : 'Create account'}
		</button>
	</form>

	<p class="rj-auth-alternate">Already have an account? <a href={authHref('/auth/login')}>Sign in</a></p>
</RyansJewelsAuthShell>
