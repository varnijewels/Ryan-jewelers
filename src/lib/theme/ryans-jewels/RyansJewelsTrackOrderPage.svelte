<script lang="ts">
	import { navigating } from '$app/state'
	import { ArrowUpRight, Package, Search, Truck } from '@lucide/svelte'
	import RyansJewelsAccountSidebar from './RyansJewelsAccountSidebar.svelte'
	import { productReviewHref } from './commerce-flow.js'

	let { data }: { data: any } = $props()
	const pending = $derived(navigating.to?.url.pathname === '/order-tracking')
	const signInHref = $derived('/?'+new URLSearchParams({ show_auth: 'true', login: 'true', redirect: '/order-tracking' + (data.orderNumber ? '?order=' + encodeURIComponent(data.orderNumber) : '') }))

	function titleCase(value = '') {
		return String(value).replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
	}
	function date(value: any) {
		if (!value) return ''
		const parsed = new Date(value)
		return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
	}
	function shipment(order: any) {
		const fulfillments = [...(order.fulfillments || []), ...(order.fulfillment ? [order.fulfillment] : [])]
		return fulfillments.find(entry => entry.trackingNumber) || fulfillments[0] || {}
	}
</script>

<svelte:head><title>Track Your Order | Ryan Jewelers</title><meta name="robots" content="noindex, nofollow" /><meta name="referrer" content="no-referrer" /></svelte:head>

<div class="rj-track-shell" class:guest={!data.signedIn}>
	{#if data.signedIn}<RyansJewelsAccountSidebar />{/if}
	<main aria-labelledby="tracking-title">
		<header class="page-heading"><p class="eyebrow">Your Ryan Jewelers order</p><h1 id="tracking-title">Follow your piece.</h1><p>From our hands to yours. Check the latest updates on your order.</p></header>
		<section class="lookup" aria-labelledby="lookup-title">
			<div class="lookup-heading"><Package size={24} strokeWidth={1.2} aria-hidden="true" /><div><h2 id="lookup-title">Track your order</h2><p>{data.mode === 'account' ? 'Enter the order number shown in your order history.' : 'Use the numeric tracking code and checkout email from your order confirmation.'}</p></div></div>
			<form action="/order-tracking" method="GET" aria-busy={pending}>
				<div class="fields">
					{#if data.mode === 'account'}
						<label>Order number<input name="order" value={data.orderNumber} maxlength="100" required autocomplete="off" placeholder="Your order number" /></label>
					{:else}
						<label>Tracking code / OTP<input name="otp" value={data.otp} inputmode="numeric" pattern="[0-9]{1,12}" maxlength="12" required autocomplete="off" placeholder="Code from your confirmation" /></label>
						<label>Checkout email<input name="email" type="email" value={data.email} maxlength="254" required autocomplete="email" placeholder="you@example.com" /></label>
					{/if}
				</div>
				<div class="lookup-actions"><button class="rj-auth-submit" type="submit" disabled={pending}><Search size={16} aria-hidden="true" />{pending ? 'Finding your order…' : 'Track order'}</button>{#if data.signedIn}<a href="/my/orders">View my orders <ArrowUpRight size={14} aria-hidden="true" /></a>{:else}<a href={signInHref}>Sign in to view your orders <ArrowUpRight size={14} aria-hidden="true" /></a>{/if}</div>
			</form>
		</section>

		{#if pending}<p class="message" role="status">Finding your order…</p>
		{:else if data.message}<div class="message" role="alert"><p>{data.message}</p>{#if data.signInRequired}<a href={signInHref}>Sign in to your account <ArrowUpRight size={14} aria-hidden="true" /></a>{/if}</div>{/if}

		{#if !pending}
			{#each data.orders as order, index (order.id || order.orderNo || index)}
				{@const fulfillment = shipment(order)}
				{@const trackingNumber = fulfillment.trackingNumber || order.trackingNumber}
				{@const estimate = order.estimatedDeliveryDate || order.deliveryDate || fulfillment.estimatedDeliveryDate}
				{@const events = Array.isArray(order.tracking) ? order.tracking : Array.isArray(order.timeline) ? order.timeline : []}
				<section class="order" aria-label={'Tracking for order ' + (order.orderNo || order.parentOrderNo || order.id)}>
					<header class="order-heading"><div><p class="eyebrow">Order {order.orderNo || order.parentOrderNo || order.id}</p><h2>{titleCase(order.status || 'Status unavailable')}</h2>{#if date(order.createdAt)}<p>Placed {date(order.createdAt)}</p>{/if}</div><Truck size={32} strokeWidth={1} aria-hidden="true" /></header>
					<div class="shipment"><div><span>Tracking number</span><strong>{trackingNumber || 'Not assigned yet'}</strong></div><div><span>Carrier</span><strong>{fulfillment.courierName || fulfillment.shippingProvider || 'Awaiting shipment details'}</strong></div><div><span>Estimated delivery</span><strong>{date(estimate) || 'We’ll update you when available'}</strong></div></div>
					{#if order.lineItems?.length}<div class="items">{#each order.lineItems as item, itemIndex (item.id || itemIndex)}<div class="item">{#if item.thumbnail || item.img}<img src={item.thumbnail || item.img} alt="" width="64" height="64" />{/if}<div><strong>{item.title || item.name || 'Your jewellery'}</strong>{#if item.qty || item.quantity}<p>Quantity: {item.qty || item.quantity}</p>{/if}{#if String(order.status).toLowerCase() === 'delivered' && item.slug}<a href={productReviewHref(item)}>Write a review <ArrowUpRight size={12} aria-hidden="true" /></a>{/if}</div></div>{/each}</div>{/if}
					<div class="timeline"><h3>Delivery updates</h3>{#if events.length}<ol>{#each events as event, eventIndex (event.id || eventIndex)}<li><i aria-hidden="true"></i><div><strong>{titleCase(event.status || event.title || event.message || 'Order updated')}</strong>{#if date(event.createdAt || event.created_at || event.timestamp)}<time>{date(event.createdAt || event.created_at || event.timestamp)}</time>{/if}{#if event.location || event.comment}<p>{event.location || event.comment}</p>{/if}</div></li>{/each}</ol>{:else}<p>There are no delivery updates yet. The latest order status is shown above.</p>{/if}</div>
					<footer>{#if data.mode === 'account'}<a href={'/my/orders/' + encodeURIComponent(order.parentOrderNo || order.orderNo || order.id)}>View order details <ArrowUpRight size={14} aria-hidden="true" /></a>{/if}<a href="/contact-us">Need help with this order? <ArrowUpRight size={14} aria-hidden="true" /></a></footer>
				</section>
			{/each}
		{/if}
	</main>
</div>

<style>
	.rj-track-shell { display: grid; grid-template-columns: clamp(225px, 15.625vw, 300px) minmax(0, 1fr); width: min(calc(100% - clamp(64px, 8.333vw, 160px)), 1760px); gap: 40px; align-items: start; margin: 44px auto 64px; color: var(--rj-ink, #404040); }
	.rj-track-shell.guest { display: block; max-width: 1100px; }
	main { min-width: 0; }
	.page-heading { margin-bottom: 28px; }
	.eyebrow { margin: 0 0 10px; color: #8b682c; font-size: 10px; letter-spacing: .15em; text-transform: uppercase; }
	h1 { margin: 0 0 12px; font: 400 clamp(34px, 3vw, 48px)/1.1 'Inria Serif', serif; }
	h2 { margin: 0; font: 400 26px/1.2 'Inria Serif', serif; }
	p { margin: 0; color: #74746d; font-size: 13px; font-weight: 400; line-height: 1.7; }
	.lookup, .order { padding: 28px; border: 1px solid #e5dfd4; border-radius: 8px; background: #fff; }
	.lookup-heading { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
	.lookup-heading h2 { font-size: 24px; margin-bottom: 5px; }
	.lookup-heading > :global(svg) { flex-shrink: 0; color: #9b7835; }
	.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 20px; }
	label { display: flex; flex-direction: column; gap: 9px; font-size: 12px; }
	input { width: 100%; min-width: 0; height: 48px; padding: 0 14px; border: 1px solid #dedbd5; border-radius: 5px; background: #fff; font: inherit; font-size: 14px; }
	input:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid #8b682c; outline-offset: 3px; }
	.lookup-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 24px; margin-top: 24px; }
	button { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 46px; padding: 0 28px; border: 0; border-radius: 5px; background: #957025; color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
	button:disabled { opacity: .6; cursor: wait; }
	a { display: inline-flex; align-items: center; gap: 8px; color: inherit; font-size: 12px; text-underline-offset: 5px; }
	.message { margin-top: 20px; padding: 20px 24px; border: 1px solid #e5dfd4; border-radius: 5px; background: #faf8f3; }
	.message a { margin-top: 12px; }
	.order { margin-top: 24px; }
	.order-heading { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 24px; }
	.order-heading h2 { margin-bottom: 8px; }
	.order-heading :global(svg) { color: #8b682c; }
	.shipment { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding: 22px 0; border-block: 1px solid #eee8df; }
	.shipment span { display: block; margin-bottom: 8px; color: #74746d; font-size: 11px; }
	.shipment strong { font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }
	.items { display: grid; gap: 16px; padding-top: 24px; }
	.item { display: flex; align-items: center; gap: 16px; }
	.item img { object-fit: contain; border-radius: 5px; background: #faf9f6; }
	.item strong { font-size: 13px; font-weight: 500; }
	.timeline { margin-top: 28px; }
	h3 { font-size: 14px; font-weight: 500; margin: 0 0 16px; }
	ol { margin: 0; padding: 0; list-style: none; }
	li { position: relative; display: flex; gap: 18px; padding-bottom: 24px; }
	li:not(:last-child)::before { position: absolute; top: 12px; bottom: 0; left: 4px; border-left: 1px solid #e5dfd4; content: ''; }
	li i { z-index: 1; flex: 0 0 9px; height: 9px; margin-top: 4px; border-radius: 50%; background: #9b7835; }
	li strong { display: block; font-size: 13px; font-weight: 500; }
	time { display: block; margin-top: 4px; color: #74746d; font-size: 11px; }
	.order footer { display: flex; flex-wrap: wrap; gap: 24px; padding-top: 20px; margin-top: 12px; border-top: 1px solid #eee8df; }
	@media (max-width: 900px) { .rj-track-shell { display: block; width: calc(100% - 32px); margin-top: 24px; } main { margin-top: 24px; } }
	@media (max-width: 600px) { .lookup, .order { padding: 22px 18px; } .lookup-heading { align-items: flex-start; gap: 12px; } .lookup-actions { align-items: flex-start; gap: 20px; } .lookup-actions button { width: 100%; } .shipment { grid-template-columns: 1fr; gap: 18px; } }
</style>
