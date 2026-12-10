<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index.js'
	import RyansJewelsProductDetails from '$lib/theme/ryans-jewels/RyansJewelsProductDetails.svelte'
	import { page } from '$app/state'
	import { demoOptions, demoPhoto, demoShapeImage, demoStyleImage } from '$lib/theme/ryans-jewels/demo/product-demo-data.js'
	import { ProductDemoState } from '$lib/theme/ryans-jewels/demo/product-demo-state.svelte.js'

	const demoState = new ProductDemoState()
	const requestedMetal = page.url.searchParams.get('metal')
	if (requestedMetal && demoOptions.find(option => option.id === 'metal')!.values.includes(requestedMetal)) demoState.selectOption('metal', requestedMetal)
	let postcode = $state(''), delivery = $state(''), reviewName = $state(''), reviewText = $state(''), reviewRating = $state('5'), finished = $state(false), certificateOpen = $state(false)
	const total = $derived(demoState.cartState.cart.lineItems.reduce((sum, item) => sum + item.price * item.qty, 0))
	const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
	function checkDelivery(event: SubmitEvent) {
		event.preventDefault()
		delivery = /^\d{5}(?:-\d{4})?$/.test(postcode.trim()) ? 'Demo estimate: delivery in 5–7 business days. No live shipping quote was requested.' : 'Enter a valid US ZIP code, for example 21801.'
	}
	const demo = { state: demoState, relatedProducts: ['Yellow Gold', 'White Gold', 'Rose Gold', 'White Gold', 'Rose Gold', 'Yellow Gold'].map((metal, index) => ({ id: 'demo-related-' + index, title: 'Ryan Ring · ' + metal, thumbnail: demoPhoto(metal), price: demoState.product.price, href: '/demo/product?metal=' + encodeURIComponent(metal) })), selectOption: demoState.selectOption, shapeImage: demoShapeImage, styleImage: demoStyleImage, onWishlist: demoState.toggleWishlist, onCheckout: () => { finished = false; demoState.checkoutOpen = true }, get outOfStock() { return demoState.outOfStock }, delivery: deliveryPanel, availability: availabilityPanel, extras: extraDetails }
</script>

<svelte:head><title>Product Details Demo | Ryan Jewelers</title><meta name="robots" content="noindex, nofollow" /></svelte:head>

<aside class="demo-notice" aria-label="Product demonstration"><div><strong>Product page demo</strong><p>Sample product, prices, stock and reviews. Bag, checkout and reviews stay in this preview.</p></div><label><input type="checkbox" bind:checked={demoState.outOfStock} /> Preview out-of-stock state</label><a href="/demo/product" data-sveltekit-reload>Reset demo</a></aside>

{#snippet deliveryPanel()}<form class="demo-delivery" onsubmit={checkDelivery}><label>ZIP code<input bind:value={postcode} placeholder="21801" maxlength="10" autocomplete="off" required /></label><button type="submit">Check delivery</button>{#if delivery}<p role="status">{delivery}</p>{/if}</form>{/snippet}
{#snippet availabilityPanel()}<p>Demo stock: {demoState.outOfStock ? 'Currently unavailable' : 'Available at our Salisbury showroom'}.</p><p>Store pickup availability is sample data for this preview.</p>{/snippet}
{#snippet extraDetails()}<details><summary>Ring Size Guide</summary><table><thead><tr><th>US size</th><th>Inside diameter</th></tr></thead><tbody><tr><td>6</td><td>16.5 mm</td></tr><tr><td>7</td><td>17.3 mm</td></tr><tr><td>8</td><td>18.1 mm</td></tr></tbody></table><p>Illustrative guide. Confirm your measurement with a jeweler.</p></details><details><summary>Price Breakdown</summary><dl><div><dt>Setting and diamond</dt><dd>{money(Number(demoState.selectedVariant.price || demoState.product.price))}</dd></div><div><dt>Quantity</dt><dd>{demoState.qty}</dd></div><div><dt>Demo subtotal</dt><dd>{money(Number(demoState.selectedVariant.price || demoState.product.price) * demoState.qty)}</dd></div></dl></details><details><summary>Certification &amp; Care</summary><p>Sample grading: F–G colour, VS clarity, four-prong setting. No genuine grading certificate is represented by this demo.</p><button type="button" onclick={() => certificateOpen = true}>View sample report</button><p>Clean with warm water and mild soap. Ask a jeweler to check the prongs regularly.</p></details>{/snippet}

<RyansJewelsProductDetails {demo} />

<Dialog.Root bind:open={demoState.cartState.isOpen}><Dialog.Content class="rj-demo-dialog"><Dialog.Header><Dialog.Title>Demo shopping bag</Dialog.Title><Dialog.Description>Preview only. These items were not added to your website shopping bag.</Dialog.Description></Dialog.Header>{#if demoState.cartState.cart.lineItems.length}{#each demoState.cartState.cart.lineItems as item (item.variantId)}<article class="demo-line"><img src={item.thumbnail} alt="" width="76" height="76" /><div><strong>{item.title}</strong><p>{item.variantTitle}</p><p>Quantity: {item.qty} · {money(item.price * item.qty)}</p><button type="button" onclick={() => demoState.removeItem(item.variantId)}>Remove demo item</button></div></article>{/each}<strong>Subtotal: {money(total)}</strong><button class="demo-primary" type="button" onclick={() => { demoState.cartState.isOpen = false; finished = false; demoState.checkoutOpen = true }}>Preview checkout</button>{:else}<p>Your demo bag is empty.</p>{/if}</Dialog.Content></Dialog.Root>

<Dialog.Root bind:open={demoState.checkoutOpen}><Dialog.Content class="rj-demo-dialog"><Dialog.Header><Dialog.Title>Demo checkout</Dialog.Title><Dialog.Description>Review the selected variations and totals. No payment or order will be submitted.</Dialog.Description></Dialog.Header>{#each demoState.cartState.cart.lineItems as item (item.variantId)}<p>{item.variantTitle}<br />Quantity {item.qty} · {money(item.price * item.qty)}</p>{/each}<strong>Demo subtotal: {money(total)}</strong>{#if finished}<p role="status">Demo checkout complete. No payment was taken and no order was placed.</p>{:else}<button class="demo-primary" type="button" onclick={() => finished = true}>Finish demo checkout</button>{/if}</Dialog.Content></Dialog.Root>

<Dialog.Root bind:open={demoState.showReviewForm}><Dialog.Content class="rj-demo-dialog"><Dialog.Header><Dialog.Title>Write a demo review</Dialog.Title><Dialog.Description>Your sample review appears only in this preview.</Dialog.Description></Dialog.Header><form class="demo-form" onsubmit={event => { event.preventDefault(); if (demoState.addReview(reviewName, Number(reviewRating), reviewText)) reviewText = '' }}><label>Your name<input bind:value={reviewName} maxlength="60" /></label><label>Rating<select bind:value={reviewRating}>{#each [5, 4, 3, 2, 1] as rating}<option value={String(rating)}>{rating} stars</option>{/each}</select></label><label>Demo review<textarea bind:value={reviewText} maxlength="1000" required></textarea></label><button class="demo-primary" type="submit">Add demo review</button></form></Dialog.Content></Dialog.Root>

<Dialog.Root bind:open={certificateOpen}><Dialog.Content class="rj-demo-dialog"><Dialog.Header><Dialog.Title>Sample grading report</Dialog.Title><Dialog.Description>DEMO-CERTIFICATE · Illustration only, not an issued laboratory report.</Dialog.Description></Dialog.Header><dl><div><dt>Diamond origin</dt><dd>{demoState.selectedVariant.options?.find((item: any) => item.optionId === 'stone')?.value}</dd></div><div><dt>Shape</dt><dd>{demoState.selectedVariant.options?.find((item: any) => item.optionId === 'shape')?.value}</dd></div><div><dt>Weight</dt><dd>{demoState.selectedVariant.options?.find((item: any) => item.optionId === 'carat')?.value}</dd></div><div><dt>Colour / clarity</dt><dd>F–G / VS (sample)</dd></div></dl></Dialog.Content></Dialog.Root>

<style>
	.demo-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; padding: 18px var(--rj-page-gutter, 64px); border-bottom: 1px solid #e5dfd4; background: #faf6ea; color: #404040; font-size: 12px; }
	.demo-notice > div { flex: 1; min-width: 230px; }.demo-notice strong { font-weight: 600; }.demo-notice p { margin: 5px 0 0; }.demo-notice label { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
	.demo-notice a { color: inherit; text-underline-offset: 4px; }
	:global(.rj-demo-dialog) { width: calc(100% - 32px); max-width: 640px; max-height: 85dvh; overflow-y: auto; color: #404040; border-radius: 8px; }
	.demo-form, .demo-delivery { display: grid; gap: 12px; }.demo-form label, .demo-delivery label { display: grid; gap: 6px; font-size: 13px; }
	input:not([type='checkbox']), select, textarea { width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid #dedbd5; border-radius: 5px; background: #fff; color: #404040; }textarea { min-height: 100px; }
	button { cursor: pointer; font: inherit; } .demo-primary { min-height: 44px; padding: 10px 20px; border: 0; border-radius: 5px; background: #957025; color: #fff; }
	.demo-delivery button, details button { width: fit-content; padding: 8px 14px; border: 1px solid #d5c6a8; border-radius: 5px; background: white; color: #404040; }
	.demo-line { display: flex; align-items: start; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid #eee8df; }.demo-line img { object-fit: contain; }.demo-line strong { font-size: 14px; }.demo-line p { margin: 8px 0; font-size: 12px; line-height: 1.7; }.demo-line button { padding: 0; border: 0; background: none; text-decoration: underline; font-size: 12px; }
	table { width: 100%; font-size: 13px; border-collapse: collapse; }th, td { padding: 9px 0; border-bottom: 1px solid #eee8df; text-align: left; }dl { margin: 8px 0; }dl > div { display: flex; justify-content: space-between; gap: 20px; padding: 10px 0; border-bottom: 1px solid #eee8df; font-size: 13px; }dd { margin: 0; }
	@media(max-width: 600px) { .demo-notice { padding: 16px 20px; gap: 14px; } }
</style>
