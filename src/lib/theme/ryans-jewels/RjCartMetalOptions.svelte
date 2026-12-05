<script lang="ts">
	import { onMount } from 'svelte'
	import { page } from '$app/state'
	import { Check, LoaderCircle } from '@lucide/svelte'
	import { cartMetalChoices, changeCartMetal } from './cart-metal.js'
	import { checkoutBusy } from './cart-flow.js'
	let { item, cartState }: { item: any; cartState: any } = $props()
	let product = $state<any>(null), loading = $state(true), changing = $state(''), error = $state('')
	const choices = $derived(product ? cartMetalChoices(product, item) : [])
	const current = $derived(choices.find((choice) => choice.selected))
	const configuration = $derived(Object.entries((product?.pg || []).find((group: any) => group.id === item.productId) || {}).filter(([key]) => /metal[\s_]*stamp|ring[\s_]*size/i.test(key)).map(([key, value]) => /size/i.test(key) ? `Size ${value}` : String(value)).join(' · '))
	async function loadProduct(slug: string) {
		const response = await fetch(`/api/products/${encodeURIComponent(slug)}`, { headers: { 'x-litekart-store': page.data?.store?.id || '' } })
		if (!response.ok) throw new Error('Unable to load metal options. Please try again.')
		const details = await response.json()
		if (!details?.id || !Array.isArray(details.variants)) throw new Error('Unable to load metal options. Please try again.')
		return details
	}
	async function load() {
		loading = true; error = ''
		try { product = await loadProduct(item.slug) }
		catch (cause: any) { error = cause.message }
		finally { loading = false }
	}
	onMount(() => { if (item.slug) void load(); else loading = false })
	async function select(choice: (typeof choices)[number]) {
		if (checkoutBusy(cartState) || changing || choice.selected || !choice.productId || !choice.variantId) return
		changing = choice.value; error = ''
		const lock = `metal-load:${item.id}`
		cartState.updatingItem[lock] = true
		try {
			const target = choice.productId === product.id ? product : await loadProduct(choice.slug)
			const variant = target.variants.find((variant: any) => variant.id === choice.variantId)
			if (target.id !== choice.productId || !variant) throw new Error('This metal is unavailable in your selected size and karat.')
			cartState.updatingItem[lock] = false
			await changeCartMetal(cartState, item, { productId: target.id, variantId: variant.id }, target.manageInventory ? Number(variant.stock || 0) : undefined)
		} catch (cause: any) { error = cause.message || 'Unable to change the metal. Please try again.' }
		finally { cartState.updatingItem[lock] = false; changing = '' }
	}
</script>

<div class="metal-options" aria-busy={loading || !!changing}>
	{#if loading}<p class="loading">Loading metal options…</p>
	{:else if choices.length}
		<p class="metal-label">Metal <span>{current?.value.replace(/([a-z])([A-Z])/g, '$1 $2')}</span>{#if configuration}{' '}<span class="configuration">{configuration}</span>{/if}</p>
		<div class="metals" role="group" aria-label="Metal color for {item.title}">
			{#each choices as choice (choice.value)}
				<button type="button" aria-label="Select {choice.value.replace(/([a-z])([A-Z])/g, '$1 $2')} for {item.title}" aria-pressed={choice.selected} disabled={checkoutBusy(cartState) || !!changing || !choice.productId || !choice.variantId} title={!choice.productId ? 'Unavailable in this size and karat' : choice.value} onclick={() => select(choice)}><span class="swatch {choice.tone}" aria-hidden="true">{#if changing === choice.value}<LoaderCircle size={13} class="animate-spin" />{:else if choice.selected}<Check size={12} strokeWidth={1.7} />{/if}</span><span class="metal-name">{choice.value.replace(/([a-z])([A-Z])/g, '$1 $2')}</span></button>
			{/each}
		</div>
	{/if}
	{#if error}<p class="error" role="alert">{error} {#if !product}<button type="button" class="retry" onclick={load}>Retry</button>{/if}</p>{/if}
</div>

<style>
	.metal-options { margin-top: 12px; }
	.metal-label { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; margin: 0 0 8px; color: #838979; font-size: 12px; line-height: 1.5; } .metal-label span { color: #414b39; }
	.configuration::before { content: '·'; margin-right: 8px; color: #a3a697; }
	.metals { display: flex; flex-wrap: wrap; gap: 8px; } .metals button { position: relative; display: grid; width: 28px; height: 28px; place-items: center; padding: 0; border: 1px solid #e1e3d9; border-radius: 50%; background: #fff; cursor: pointer; }
	.metals button[aria-pressed=true] { border-color: #b58d35; background: #faf6ea; } .metals button:hover { border-color: #b58d35; }
	.swatch { position: absolute; top: 50%; left: 50%; display: grid; width: 21px; height: 21px; box-sizing: border-box; margin: 0; place-items: center; transform: translate(-50%, -50%); border: 1px solid #0001; border-radius: 50%; color: #5d4c25; }
	.yellow { background: linear-gradient(135deg,#f0dfa0,#d7b860); } .white { background: linear-gradient(135deg,#f7f8f7,#c9cdce); } .rose { background: linear-gradient(135deg,#f0cbb9,#cd9b87); }
	.metal-name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	.loading { margin: 0; color: #838979; font-size: 12px; } .error { margin: 8px 0 0; color: #a32626; font-size: 13px; line-height: 1.5; } .retry { min-height: 40px; border: 0; background: transparent; color: inherit; text-decoration: underline; cursor: pointer; }
	button:disabled { opacity: .45; cursor: default; } button:focus-visible { outline: 2px solid #99772e; outline-offset: 3px; }
</style>
