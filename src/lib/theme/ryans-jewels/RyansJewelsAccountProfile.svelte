<script lang="ts">
	import { onMount } from 'svelte'
	import { page } from '$app/state'
	import { ArrowLeft, ArrowUpRight, Check, LoaderCircle } from '@lucide/svelte'
	import { profileService } from '$lib/core/services/index.js'
	import { getUserState } from '$lib/core/stores/index.js'

	const userState = getUserState()
	let profile = $state<any>({})
	let form = $state({ firstName: '', lastName: '', email: '', phone: '' })
	let loading = $state(true), saving = $state(false), error = $state(''), message = $state('')
	const fields = ['firstName', 'lastName', 'email', 'phone'] as const
	const dirty = $derived(fields.some(key => form[key] !== (profile[key] || '')))
	const fullName = $derived([profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Your account')
	const created = $derived(profile.createdAt ? new Date(profile.createdAt) : null)
	const memberSince = $derived(created && !Number.isNaN(created.getTime()) ? created.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—')

	function resetForm() {
		form = { firstName: profile.firstName || '', lastName: profile.lastName || '', email: profile.email || '', phone: profile.phone || '' }
		error = ''; message = ''
	}
	async function load() {
		loading = true; error = ''
		try {
			const result = await profileService.getOne()
			if (!result?.id && !result?.userId) throw new Error('Unable to load your profile.')
			profile = result; resetForm()
		} catch (cause: any) { error = cause?.message || 'Unable to load your profile. Please try again.' }
		finally { loading = false }
	}
	async function save(event: SubmitEvent) {
		event.preventDefault()
		if (saving || !dirty) return
		const details = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), phone: form.phone.trim() }
		if (!details.firstName || !details.lastName) { error = 'Please enter your first and last name.'; return }
		if (!details.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) { error = 'Please enter a valid email address.'; return }
		if (details.phone && !/^\+?[\d ()\.\-]{7,25}$/.test(details.phone)) { error = 'Please enter a valid phone number.'; return }
		saving = true; error = ''; message = ''
		try {
			await profileService.save({ id: profile.id, ...details })
			profile = { ...profile, ...details }
			userState.user = { ...userState.user, ...details }
			resetForm(); message = 'Your profile has been updated.'
		} catch (cause: any) { error = cause?.message || 'Your changes could not be saved. Please try again.' }
		finally { saving = false }
	}
	onMount(() => { void load() })
</script>

<svelte:head><title>Profile details | Ryan Jewelers</title></svelte:head>

<section class="rj-account-profile" aria-labelledby="profile-title">
	<a class="back" href="/my"><ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" />My account</a>
	<header class="page-heading"><p class="eyebrow">The details that make it yours</p><h1 id="profile-title">Your profile.</h1><p>Keep your contact details up to date, so we can stay in touch about your orders.</p></header>
	{#if loading}<p class="state" role="status">Loading your profile…</p>
	{:else if !profile.id && !profile.userId}<div class="state" role="alert"><p>{error}</p><button type="button" onclick={load}>Try again</button></div>
	{:else}
		<div class="profile-grid">
			<form onsubmit={save} aria-label="Personal information" aria-busy={saving}>
				<div class="form-heading"><h2>Personal information</h2><p>Your details are used for your account and order updates.</p></div>
				{#if error}<p class="error" role="alert">{error}</p>{/if}
				{#if message}<p class="success" role="status"><Check size={16} aria-hidden="true" />{message}</p>{/if}
				<fieldset disabled={saving}>
					<label for="rj-profile-first">First name<input id="rj-profile-first" name="firstName" autocomplete="given-name" maxlength="80" required bind:value={form.firstName} /></label>
					<label for="rj-profile-last">Last name<input id="rj-profile-last" name="lastName" autocomplete="family-name" maxlength="80" required bind:value={form.lastName} /></label>
					<label for="rj-profile-email">Email address<input id="rj-profile-email" name="email" type="email" autocomplete="email" maxlength="254" required bind:value={form.email} /></label>
					<label for="rj-profile-phone">Phone number <span class="optional">(optional)</span><input id="rj-profile-phone" name="phone" type="tel" autocomplete="tel" maxlength="25" bind:value={form.phone} /></label>
				</fieldset>
				<div class="form-actions"><span>{dirty ? 'You have unsaved changes.' : 'Your details are up to date.'}</span><div><button type="button" class="cancel" disabled={!dirty || saving} onclick={resetForm}>Cancel</button><button type="submit" class="primary" disabled={!dirty || saving}>{#if saving}<LoaderCircle class="spinner" size={16} aria-hidden="true" />Saving…{:else}Save changes{/if}</button></div></div>
			</form>
			<aside>
				<div class="identity"><span class="avatar" aria-hidden="true">{profile.firstName?.[0]}{profile.lastName?.[0]}</span><h2>{fullName}</h2><p>{profile.email}</p><dl><div><dt>Member since</dt><dd>{memberSince}</dd></div><div><dt>Store currency</dt><dd>{page.data?.store?.currency?.code || 'USD'}</dd></div></dl></div>
				<div class="help"><h2>A little help?</h2><p>Our Salisbury team is here for your questions, your orders and the pieces you love.</p><a href="/contact-us">Talk to your jeweler <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div>
			</aside>
		</div>
		<div class="account-settings"><div><h2>Account settings</h2><p>Manage your password or request account deletion.</p></div><div><a href="/auth/change-password">Change password <ArrowUpRight size={14} aria-hidden="true" /></a><a class="delete" href="/my/profile/delete">Request account deletion</a></div></div>
	{/if}
</section>

<style>
	.rj-account-profile { width: 100%; color: var(--rj-ink, #404040); }
	.back { display: inline-flex; min-height: 44px; align-items: center; gap: 8px; color: var(--rj-ink-2, #606060); font-size: 12px; text-decoration: none; }
	.page-heading { padding-block: 12px 32px; }
	.eyebrow { margin: 0 0 12px; color: #795a20; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
	h1 { margin: 0 0 14px; font: 400 clamp(34px, 3vw, 46px)/1.15 var(--font-heading, Georgia, serif); }
	.page-heading > p:last-child { max-width: 560px; margin: 0; color: var(--rj-ink-2, #606060); font-size: 14px; line-height: 1.7; }
	h2 { margin: 0; font: 400 23px/1.3 var(--font-heading, Georgia, serif); }
	.profile-grid { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 28px; align-items: start; }
	form { padding: 28px; border: 1px solid var(--rj-rule, #e1d6be); }
	.form-heading { padding-bottom: 24px; border-bottom: 1px solid var(--rj-rule, #e1d6be); }
	.form-heading p, .account-settings p { margin: 10px 0 0; color: var(--rj-ink-2, #606060); font-size: 13px; line-height: 1.7; }
	fieldset { display: grid; min-width: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 20px; margin: 0; padding: 28px 0; border: 0; }
	label { display: block; min-width: 0; font-size: 13px; line-height: 1.5; }
	.optional { color: var(--rj-ink-2, #606060); font-size: 11px; }
	input { display: block; box-sizing: border-box; width: 100%; min-width: 0; min-height: 48px; margin-top: 10px; padding: 12px; border: 1px solid var(--rj-line-2, #d9d9d9); border-radius: 0; background: #fff; color: inherit; font: inherit; }
	input:focus { border-color: #987425; }
	.form-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding-top: 24px; border-top: 1px solid var(--rj-rule, #e1d6be); }
	.form-actions > span { color: var(--rj-ink-2, #606060); font-size: 12px; }
	.form-actions > div { display: flex; gap: 12px; }
	button { display: inline-flex; min-height: 46px; align-items: center; justify-content: center; gap: 8px; padding: 11px 22px; border: 1px solid var(--rj-rule, #e1d6be); background: #fff; color: inherit; font: 500 13px/1.5 var(--font-body, Arial, sans-serif); cursor: pointer; }
	.primary { border-color: var(--rj-gold, #cca646); background: var(--rj-gold, #cca646); color: #252821; }
	.primary:hover:not(:disabled) { background: #bd973b; }
	button:disabled { opacity: .5; cursor: default; }
	aside { display: grid; gap: 24px; }
	.identity { padding: 28px 24px; background: var(--rj-cream, #faf6ea); text-align: center; }
	.avatar { display: grid; width: 64px; height: 64px; margin: 0 auto 18px; place-items: center; border: 1px solid #cbb886; border-radius: 50%; color: #795a20; font-size: 20px; }
	.identity > p { margin: 8px 0 24px; overflow-wrap: anywhere; color: var(--rj-ink-2, #606060); font-size: 12px; }
	dl { margin: 0; padding-top: 16px; border-top: 1px solid var(--rj-rule, #e1d6be); }
	dl > div { display: flex; justify-content: space-between; gap: 12px; padding-block: 8px; font-size: 12px; }
	dt { color: var(--rj-ink-2, #606060); } dd { margin: 0; }
	.help { padding: 0 4px; }
	.help h2 { font-size: 21px; }
	.help p { margin: 12px 0; color: var(--rj-ink-2, #606060); font-size: 13px; line-height: 1.8; }
	.help a, .account-settings a { display: inline-flex; min-height: 44px; align-items: center; gap: 10px; color: inherit; font-size: 13px; text-underline-offset: 5px; }
	.account-settings { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 20px; margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--rj-rule, #e1d6be); }
	.account-settings h2 { font-size: 21px; }
	.account-settings > div:last-child { display: flex; flex-direction: column; align-items: flex-start; }
	.account-settings .delete, .error { color: #813c46; }
	.error, .success { margin: 20px 0 0; font-size: 13px; line-height: 1.6; }
	.success { display: flex; align-items: center; gap: 8px; color: #254638; }
	.state { padding: 48px 0; color: var(--rj-ink-2, #606060); font-size: 14px; }
	:is(a, button, input):focus-visible { outline: 2px solid #8b6b29; outline-offset: 3px; }
	:global(.spinner) { animation: rj-profile-spin 1s linear infinite; }
	@keyframes rj-profile-spin { to { transform: rotate(360deg); } }
	@media (max-width: 1200px) { .profile-grid { grid-template-columns: minmax(0, 1fr); } aside { grid-template-columns: 1fr 1fr; align-items: center; } }
	@media (max-width: 639px) { .page-heading { padding-bottom: 24px; } form { padding: 20px; } fieldset { grid-template-columns: 1fr; gap: 20px; padding-block: 24px; } aside { grid-template-columns: 1fr; gap: 28px; } .form-actions > div { width: 100%; } .form-actions button { flex: 1; padding-inline: 12px; } }
	@media (prefers-reduced-motion: reduce) { :global(.spinner) { animation: none; } }
</style>
