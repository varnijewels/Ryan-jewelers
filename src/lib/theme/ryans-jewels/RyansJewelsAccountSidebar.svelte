<script lang="ts">
	import { page } from '$app/state'
	import { getUserState } from '$lib/core/stores/index.js'
	import { onMount } from 'svelte'

	const userState = getUserState()
	let sidebar: HTMLElement
	const items = [
		{ label: 'Overview', href: '/my', icon: 'dashboard-profile.svg', match: (path: string) => path === '/my' },
		{ label: 'Personal details', href: '/my/profile', icon: 'dashboard-profile.svg' },
		{ label: 'Order History', href: '/my/orders', icon: 'dashboard-order.svg' },
		{ label: 'My Wishlist', href: '/my/wishlist', icon: 'dashboard-wishlist.svg' },
		{ label: 'Track Orders', href: '/order-tracking', icon: 'dashboard-track.svg' },
		{ divider: true },
		{ label: 'Address Book', href: '/my/addresses', icon: 'dashboard-address.svg' },
		{ label: 'Privacy Policy', href: '/privacy-policy', icon: 'dashboard-terms.svg' },
		{ divider: true },
		{ label: 'FAQ', href: '/faqs', icon: 'dashboard-faq.svg' },
		{ label: 'Terms & Conditions', href: '/terms-and-conditions', icon: 'dashboard-terms.svg' },
		{ divider: true }
	]

	function isActive(item: any) {
		return item.match ? item.match(page.url.pathname) : item.href && page.url.pathname.startsWith(item.href)
	}

	onMount(() => {
		if (window.matchMedia('(max-width: 900px)').matches) sidebar.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
	})
</script>

<aside bind:this={sidebar} class="rj-account-sidebar" aria-label="My account navigation">
	<header><p>Ryan Jewelers</p><h2>My account</h2></header>
	<nav>
		{#each items as item}
			{#if item.divider}
				<hr />
			{:else if item.href}
				<a class:active={isActive(item)} href={item.href} aria-current={isActive(item) ? 'page' : undefined}>
					<img src="/ryans-jewels/account/{item.icon}" alt="" />
					<span>{item.label}</span>
				</a>
			{:else}
				<button type="button" onclick={item.action}>
					<img src="/ryans-jewels/account/{item.icon}" alt="" />
					<span>{item.label}</span>
				</button>
			{/if}
		{/each}
		<button class="logout" type="button" disabled={userState.loading} onclick={() => userState.logout()}>
			<img src="/ryans-jewels/account/dashboard-logout.svg" alt="" />
			<span>{userState.loading ? 'Logging out…' : 'Log out'}</span>
		</button>
	</nav>
</aside>

<style>
	.rj-account-sidebar { box-sizing: border-box; width: 100%; height: auto; padding: 4px 24px 24px 0; border-right: 1px solid var(--rj-rule, #e1d6be); background: #fff; font-family: var(--font-body, Arial, sans-serif); }
	header { padding: 0 12px 24px; }
	header p { margin: 0 0 8px; color: #795a20; font-size: 10px; letter-spacing: .1em; text-transform: uppercase; }
	header h2 { margin: 0; color: var(--rj-ink, #404040); font: 400 26px/1.3 var(--font-heading, Georgia, serif); }
	nav { display: flex; flex-direction: column; gap: 6px; }
	a, button { display: flex; box-sizing: border-box; width: 100%; min-height: 44px; gap: 12px; align-items: center; padding: 10px 12px; border: 1px solid transparent; border-radius: 3px; background: transparent; color: var(--rj-ink-2, #606060); font: 400 14px/22px var(--font-body, Arial, sans-serif); text-align: left; text-decoration: none; white-space: nowrap; cursor: pointer; }
	a img, button img { width: 20px; height: 20px; flex: 0 0 20px; filter: brightness(0); opacity: .62; }
	a.active { box-shadow: inset 2px 0 var(--rj-gold, #cca646); background: var(--rj-cream, #faf6ea); color: var(--rj-ink, #404040); font-weight: 500; }
	a.active img { filter: brightness(0); opacity: .8; }
	a:hover:not(.active), button:hover { background: var(--rj-surface, #f4f4f4); color: var(--rj-heading, #202020); }
	hr { width: 100%; height: 1px; margin: 10px 0; border: 0; background: var(--rj-rule, #e1d6be); }
	.logout { color: #813c46; }
	.logout img { filter: brightness(0); opacity: .65; }
	.logout:hover { color: #813c46; }
	.logout:disabled { opacity: .55; cursor: wait; }

	a:focus-visible, button:focus-visible { outline: 2px solid #8b6b29; outline-offset: 2px; }
	@media (max-width: 900px) {
		header { display: none; }
		.rj-account-sidebar { width: 100%; height: auto; margin-bottom: 28px; padding: 0 0 14px; border-right: 0; border-bottom: 1px solid var(--rj-rule, #e1d6be); overflow-x: auto; }
		nav { width: max-content; flex-direction: row; gap: 10px; align-items: center; }
		a, button { width: auto; height: 40px; padding: 8px 10px; border-radius: 3px; }
		a.active { margin: 0; }
		hr { width: 1px; height: 28px; margin: 0; }
	}
</style>
