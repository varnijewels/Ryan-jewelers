<script lang="ts">
	import { onMount } from 'svelte'
	import { page } from '$app/state'
	import { ArrowUpRight, Heart, MapPin, Package, Search, UserRound } from '@lucide/svelte'
	import { getUserState } from '$lib/core/stores/index.js'
	import { orderService } from '$lib/core/services/index.js'
	import { formatPrice } from '$lib/core/utils/index.js'
	import { dashboardOrderRows, dashboardOrderStatus } from './account-dashboard.logic.js'

	const userState = getUserState()
	const user = $derived(userState?.user?.id || userState?.user?.userId ? userState.user : (page.data as any)?.user || {})
	const userName = $derived([user.firstName, user.lastName].filter(Boolean).join(' ') || user.name || 'Your account')
	const currency = $derived(page.data?.store?.currency?.code || 'USD')
	let orders = $state<any>({ data: [] }), loading = $state(true), error = $state('')
	let orderFilter = $state('all'), orderSearch = $state('')
	const rows = $derived(dashboardOrderRows(orders, orderFilter, orderSearch))
	const shortcuts = [
		{ title: 'Order history', description: 'View and track your purchases.', href: '/my/orders', icon: Package },
		{ title: 'Your wishlist', description: 'Keep your favorite pieces close.', href: '/my/wishlist', icon: Heart },
		{ title: 'Address book', description: 'Manage your delivery details.', href: '/my/addresses', icon: MapPin }
	]
	async function load() {
		loading = true; error = ''
		try {
			const result = await orderService.list({ page: 1, q: '', sort: '-createdAt' })
			if (!Array.isArray(result?.data)) throw new Error('Unable to load your orders.')
			orders = result
		} catch (cause: any) { error = cause?.message || 'Unable to load your orders. Please try again.' }
		finally { loading = false }
	}
	onMount(() => { void load() })
</script>

<svelte:head><title>My account | Ryan Jewelers</title></svelte:head>

<section class="rj-dashboard" aria-labelledby="account-title">
	<header class="account-heading"><div><p class="eyebrow">Your Ryan Jewelers account</p><h1 id="account-title">Welcome back{user.firstName ? `, ${user.firstName}` : ''}.</h1><p>Your details, favorite pieces and orders. All in one place.</p></div><a class="continue" href="/products">Continue shopping <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></header>
	<div class="account-shortcuts">
		{#each shortcuts as shortcut}{@const Icon = shortcut.icon}<a href={shortcut.href}><Icon size={23} strokeWidth={1.2} aria-hidden="true" /><div><h2>{shortcut.title}</h2><p>{shortcut.description}</p></div><ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>{/each}
	</div>
	<div class="dashboard-grid">
		<section class="orders" aria-labelledby="recent-orders-title">
			<header><h2 id="recent-orders-title">Recent orders</h2><a href="/my/orders">View all orders <ArrowUpRight size={14} aria-hidden="true" /></a></header>
			<div class="order-tools"><label class="order-search"><Search size={16} strokeWidth={1.4} aria-hidden="true" /><input type="search" bind:value={orderSearch} placeholder="Search product or order ID" aria-label="Search order history" /></label><select bind:value={orderFilter} aria-label="Filter orders"><option value="all">All orders</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></div>
			{#if loading}<p class="state" role="status">Loading your orders…</p>
			{:else if error}<div class="state error" role="alert"><p>{error}</p><button type="button" onclick={load}>Try again</button></div>
			{:else if rows.length}
				<div class="order-list">{#each rows.slice(0, 3) as row (row.key)}
					{@const orderId = row.order.parentOrderNo || row.order.orderNo || row.order.id}
					{@const orderHref = '/my/orders/' + encodeURIComponent(orderId)}
					{@const status = dashboardOrderStatus(row.order.status)}
					{@const amount = row.item.total ?? row.item.price ?? row.order.total}
					<article><a class="order-image" href={orderHref} aria-label={'View ' + (row.item.title || 'order ' + orderId)}>{#if row.item.thumbnail || row.item.image}<img src={row.item.thumbnail || row.item.image} alt={row.item.title || 'Ordered jewelry'} width="88" height="88" />{:else}<Package size={28} strokeWidth={1} aria-hidden="true" />{/if}</a><div class="order-info"><div class="order-title"><a href={orderHref}>{row.item.title || 'Order ' + orderId}</a><span class="status {status}">{row.order.status || 'Processing'}</span></div><p>Order {orderId}{#if row.item.qty || row.item.quantity} <span aria-hidden="true">·</span> Qty {row.item.qty || row.item.quantity}{/if}</p>{#if amount != null}<strong>{formatPrice(Number(amount), currency)}</strong>{/if}<div class="order-actions"><a href={orderHref}>Order details <ArrowUpRight size={13} aria-hidden="true" /></a>{#if status !== 'cancelled'}<a href={'/order-tracking?order=' + encodeURIComponent(orderId)}>Track order <ArrowUpRight size={13} aria-hidden="true" /></a>{/if}</div></div></article>
				{/each}</div>
			{:else}<div class="state empty"><Package size={32} strokeWidth={1} aria-hidden="true" /><h3>{orderSearch || orderFilter !== 'all' ? 'No matching orders.' : 'Your next chapter starts here.'}</h3><p>{orderSearch || orderFilter !== 'all' ? 'Try another search or choose all orders.' : 'When you find your piece, your orders will appear here.'}</p><a href="/products">Explore the collection <ArrowUpRight size={15} aria-hidden="true" /></a></div>{/if}
		</section>
		<aside>
			<section class="details" aria-labelledby="account-details-title"><div class="details-title"><UserRound size={20} strokeWidth={1.2} aria-hidden="true" /><h2 id="account-details-title">Your details</h2></div><strong>{userName}</strong>{#if user.email}<p>{user.email}</p>{/if}{#if user.phone}<p>{user.phone}</p>{/if}<a href="/my/profile">Edit profile <ArrowUpRight size={15} aria-hidden="true" /></a></section>
			<section class="help"><img src="/ryans-jewels/navigation/tablet-menu-logo.png" width="72" height="72" alt="Ryan Jewelers" /><h2>Here for you.</h2><p>Questions about an order or a piece you love? Talk to our Salisbury team.</p><a href="/contact-us">Get in touch <ArrowUpRight size={15} aria-hidden="true" /></a></section>
		</aside>
	</div>
</section>

<style>
	.rj-dashboard { width: 100%; color: var(--rj-ink, #404040); }
	.account-heading { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 20px; padding-bottom: 32px; }
	.eyebrow { margin: 0 0 14px; color: #795a20; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
	h1 { margin: 0 0 14px; font: 400 clamp(32px, 3vw, 46px)/1.18 var(--font-heading, Georgia, serif); }
	.account-heading p:last-child { margin: 0; color: var(--rj-ink-2, #606060); font-size: 14px; line-height: 1.7; }
	.continue { display: inline-flex; min-height: 44px; align-items: center; gap: 14px; color: inherit; font-size: 13px; text-underline-offset: 5px; }
	.account-shortcuts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-bottom: 32px; border: 1px solid var(--rj-rule, #e1d6be); }
	.account-shortcuts > a { display: flex; min-width: 0; align-items: center; gap: 16px; padding: 24px 20px; color: inherit; text-decoration: none; }
	.account-shortcuts > a + a { border-left: 1px solid var(--rj-rule, #e1d6be); }
	.account-shortcuts > a:hover { background: var(--rj-cream, #faf6ea); }
	.account-shortcuts :global(svg:first-child) { flex-shrink: 0; color: #987425; }
	.account-shortcuts :global(svg:last-child) { flex-shrink: 0; margin-left: auto; }
	h2 { margin: 0; font: 400 23px/1.3 var(--font-heading, Georgia, serif); }
	.account-shortcuts h2 { font-size: 20px; }
	.account-shortcuts p { margin: 7px 0 0; color: var(--rj-ink-2, #606060); font-size: 12px; line-height: 1.6; }
	.dashboard-grid { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 28px; align-items: start; }
	.orders { min-width: 0; padding: 28px; border: 1px solid var(--rj-rule, #e1d6be); }
	.orders > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
	.orders > header a, .order-actions a, aside a, .empty > a { display: inline-flex; min-height: 44px; align-items: center; gap: 10px; color: inherit; font-size: 12px; text-underline-offset: 5px; }
	.order-tools { display: flex; gap: 12px; margin-top: 20px; }
	.order-search { display: flex; min-width: 0; flex: 1; align-items: center; gap: 10px; padding-inline: 12px; border: 1px solid var(--rj-line-2, #d9d9d9); }
	.order-search :global(svg) { flex-shrink: 0; }
	input { width: 100%; min-width: 0; min-height: 44px; border: 0; outline: 0; background: transparent; color: inherit; font: 13px var(--font-body, Arial, sans-serif); }
	select { min-height: 44px; max-width: 45%; padding: 8px; border: 1px solid var(--rj-line-2, #d9d9d9); background: #fff; color: inherit; font: 12px var(--font-body, Arial, sans-serif); }
	.order-list article { display: flex; gap: 20px; padding-block: 24px; border-bottom: 1px solid var(--rj-rule, #e1d6be); }
	.order-list article:last-child { padding-bottom: 0; border: 0; }
	.order-image { display: grid; place-items: center; color: var(--rj-ink-2, #606060); flex: 0 0 88px; height: 88px; background: var(--rj-surface, #f4f4f4); }
	.order-image img { display: block; width: 100%; height: 100%; padding: 8px; object-fit: contain; }
	.order-info { min-width: 0; flex: 1; }
	.order-title { display: flex; flex-wrap: wrap; align-items: start; justify-content: space-between; gap: 10px; }
	.order-title > a { flex: 1; min-width: 120px; color: inherit; font-size: 15px; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; text-decoration: none; }
	.order-info p { margin: 8px 0; overflow-wrap: anywhere; color: var(--rj-ink-2, #606060); font-size: 11px; line-height: 1.6; }
	.order-info p span { margin-inline: 6px; }
	.order-info > strong { font-size: 14px; font-weight: 500; }
	.status { padding: 4px 8px; background: var(--rj-surface, #f4f4f4); font-size: 10px; line-height: 1.5; text-transform: capitalize; }
	.status.delivered { background: #eff3ed; color: #254638; }
	.status.cancelled { background: #f8eeee; color: #813c46; }
	.status.shipped { background: var(--rj-cream, #faf6ea); color: #795a20; }
	.order-actions { display: flex; flex-wrap: wrap; gap: 6px 24px; margin-top: 4px; }
	aside { display: grid; gap: 24px; }
	.details { padding: 24px 0; border-block: 1px solid var(--rj-rule, #e1d6be); }
	.details-title { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
	.details-title h2 { font-size: 22px; }
	.details > strong { font-size: 15px; font-weight: 500; }
	.details p { margin: 8px 0; overflow-wrap: anywhere; color: var(--rj-ink-2, #606060); font-size: 13px; }
	.details > a { margin-top: 10px; }
	.help { padding: 24px; background: var(--rj-cream, #faf6ea); }
	.help img { display: block; width: 72px; height: 72px; margin: -8px 0 12px; object-fit: contain; }
	.help p { margin: 14px 0 6px; color: var(--rj-ink-2, #606060); font-size: 13px; line-height: 1.8; }
	.state { margin: 0; padding-block: 44px; color: var(--rj-ink-2, #606060); font-size: 13px; line-height: 1.7; }
	.empty { display: flex; align-items: center; flex-direction: column; gap: 14px; padding: 48px 12px 24px; text-align: center; }
	.empty h3 { margin: 0; color: var(--rj-ink, #404040); font-size: 18px; font-weight: 500; }
	.empty p { max-width: 300px; margin: 0; }
	.error { color: #813c46; }
	.state button { min-height: 44px; padding: 10px 18px; border: 1px solid var(--rj-rule, #e1d6be); background: #fff; color: var(--rj-ink, #404040); cursor: pointer; }
	:is(a, button, select):focus-visible, .order-search:focus-within { outline: 2px solid #8b6b29; outline-offset: 3px; }
	@media (max-width: 1200px) { .account-shortcuts > a { gap: 10px; padding: 20px 14px; } .account-shortcuts h2 { font-size: 18px; } .dashboard-grid { grid-template-columns: minmax(0, 1fr); } aside { grid-template-columns: 1fr 1fr; gap: 28px; } }
	@media (max-width: 639px) { .account-heading { padding-bottom: 24px; gap: 12px; } .account-shortcuts { grid-template-columns: 1fr; margin-bottom: 24px; } .account-shortcuts > a + a { border-top: 1px solid var(--rj-rule, #e1d6be); border-left: 0; } .account-shortcuts > a { padding: 18px; gap: 14px; } .orders { padding: 20px; } .order-tools { flex-wrap: wrap; } .order-search { flex-basis: 100%; } select { width: 100%; max-width: none; } .order-list article { gap: 12px; } .order-image { flex-basis: 64px; height: 72px; } .order-title > a { min-width: 0; flex-basis: 100%; font-size: 14px; } aside { grid-template-columns: 1fr; } }
</style>
