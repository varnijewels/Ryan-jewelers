<script lang="ts">
    import { page } from '$app/state'
    import { Minus, Plus, Trash2, Heart } from '@lucide/svelte'
    import { formatPrice } from '$lib/core/utils/index.js'
    import { cartItemHref, checkoutBusy } from './cart-flow.js'
    import RjCartMetalOptions from './RjCartMetalOptions.svelte'
    let { item, cartState, onclose, onsave, saved = false, presentation = 'default' }: { item: any; cartState: any; onclose?: () => void; onsave?: (item: any) => Promise<void>; saved?: boolean; presentation?: 'default' | 'drawer' } = $props()
    const busy = $derived(checkoutBusy(cartState))
    let error = $state(''), updating = $state(false), saving = $state(false)
    async function update(qty: number) {
        if (busy || updating) return
        error = ''; updating = true
        try {
            await cartState.update({ lineId: item.id, productId: item.productId, variantId: item.variantId, qty })
            const updated = cartState.cart?.lineItems?.find((line: any) => line.id === item.id)
            if (Number(updated?.qty || 0) !== qty) throw new Error('Cart update failed')
        } catch { error = 'Unable to update your cart. Please try again.' }
        finally { updating = false }
    }
    async function save() {
        if (!onsave || saving) return
        saving = true; error = ''
        try { await onsave(item) }
        catch (cause: any) { error = cause?.message || 'Unable to save this piece. Please try again.' }
        finally { saving = false }
    }
</script>

<article class="cart-line" class:bag-line={presentation === 'drawer'} aria-label={item.title}>
    <div class="product-row"><a class="image" href={cartItemHref(item)} onclick={onclose}><img src={item.thumbnail || '/placeholder.svg'} alt={item.title} /></a><div class="detail"><a class="title" href={cartItemHref(item)} onclick={onclose}>{item.title}</a>{#if item.variantTitle && item.variantTitle !== 'default'}<p class="variant">{item.variantTitle}</p>{/if}<strong class="price">{formatPrice(item.price * item.qty, page.data?.store?.currency?.code || 'USD')}</strong></div></div>
    <RjCartMetalOptions {item} {cartState} />
    <div class="actions"><div class="quantity" role="group" aria-label="Quantity for {item.title}"><button type="button" aria-label="Decrease quantity for {item.title}" disabled={busy || updating || item.qty <= 1} onclick={() => update(item.qty - 1)}><Minus size={13} strokeWidth={1.5} /></button><span aria-live="polite">{item.qty}</span><button type="button" aria-label="Increase quantity for {item.title}" disabled={busy || updating} onclick={() => update(item.qty + 1)}><Plus size={13} strokeWidth={1.5} /></button></div><button class="remove" type="button" aria-label="Remove {item.title}" disabled={busy || updating} onclick={() => update(0)}><Trash2 size={15} strokeWidth={1.4} /><span>Remove</span></button></div>
    {#if onsave}<button class="save" type="button" disabled={saving || saved} onclick={save}><Heart size={14} strokeWidth={1.4} fill={saved ? 'currentColor' : 'none'} />{saving ? 'Saving…' : saved ? 'Saved to wishlist' : 'Save to wishlist'}</button>{/if}
    {#if error}<p class="error" role="alert">{error}</p>{/if}
</article>

<style>
    .cart-line { display: flex; min-width: 0; flex-direction: column; gap: 12px; padding: 26px 0; border-bottom: 1px solid #e4e6df; container-type: inline-size; }
    .cart-line:last-child { border-bottom: 0; }
    .product-row { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 20px; align-items: start; }
    .image { display: block; overflow: hidden; border-radius: 12px; background: #f5f5f2; }
    .image img { display: block; width: 100%; aspect-ratio: 1; padding: 10px; object-fit: contain; mix-blend-mode: multiply; }
    .detail { min-width: 0; padding-top: 2px; }
    .title { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; color: #303a30; font: 400 14px/1.55 var(--font-body, sans-serif); text-decoration: none; }
    .title:hover { text-decoration: underline; text-underline-offset: 4px; }
    .variant { margin: 7px 0; color: #7b8172; font-size: 12px; line-height: 1.5; }
    .price { display: block; margin-top: 10px; color: #292f29; font-size: 16px; font-weight: 550; }
    .cart-line :global(.metal-options) { margin-top: 0; }
    .actions { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid #ecece5; }
    .quantity { display: flex; align-items: center; border: 1px solid #dbded2; border-radius: 5px; background: #fff; }
    .quantity button { display: grid; width: 30px; height: 30px; place-items: center; padding: 0; border: 0; background: transparent; color: #394334; cursor: pointer; }
    .quantity span { min-width: 22px; text-align: center; font-size: 13px; }
    .remove, .save { display: inline-flex; min-height: 44px; align-items: center; gap: 7px; padding: 0; border: 0; background: transparent; color: #747c6c; font: 400 12px/1.5 var(--font-body, sans-serif); cursor: pointer; }
    .remove span { text-decoration: underline; text-underline-offset: 4px; } .save { align-self: flex-start; min-height: 36px; margin-top: -8px; }
    .save:disabled { opacity: 1; } .error { margin: 0; color: #a32626; font-size: 13px; line-height: 1.5; }
    button:disabled { opacity: .45; cursor: default; } :is(a, button):focus-visible { outline: 2px solid #99772e; outline-offset: 3px; }
    @container (max-width: 420px) { .product-row { grid-template-columns: 88px minmax(0, 1fr); gap: 14px; } .title { font-size: 13px; } .price { font-size: 15px; } }
    @media (max-width: 500px) { .cart-line { gap: 14px; padding-block: 22px; } .product-row { grid-template-columns: 88px minmax(0, 1fr); gap: 14px; } }
    .bag-line { display: grid; grid-template-columns: 124px minmax(0, 1fr); gap: 10px 16px; padding: 16px; border: 1px solid var(--rj-card-border, #f5edda); border-radius: 12px; background: #fff; }
    .bag-line:last-child { border-bottom: 1px solid var(--rj-card-border, #f5edda); }
    .bag-line .product-row { display: contents; }
    .bag-line .image { grid-column: 1; grid-row: 1 / 3; align-self: stretch; min-height: 120px; border: 0; border-radius: 12px; background: #f5f5f2; }
    .bag-line .image img { height: 100%; aspect-ratio: auto; padding: 12px; }
    .bag-line .detail { grid-column: 2; padding-top: 0; }
    .bag-line .title { font-size: 14px; line-height: 1.5; -webkit-line-clamp: 3; }
    .bag-line .variant { font-size: 11px; }
    .bag-line .price { margin-top: 12px; font: 550 16px/1.4 var(--font-body, sans-serif); letter-spacing: 0; }
    .bag-line :global(.metal-options) { grid-column: 2; align-self: end; }
    .bag-line :global(.configuration), .bag-line :global(.metal-label) { font-size: 11px; }
    .bag-line :global(.metals) { gap: 6px; }
    .bag-line .actions { grid-column: 1 / -1; padding-top: 8px; border-color: #e5e5e5; }
    .bag-line .quantity { border-color: #dedfd8; background: #fff; }
    .bag-line .remove { color: #747c6c; font-size: 11px; }
    .bag-line :is(.save, .error) { grid-column: 1 / -1; }
    @container (max-width: 430px) { .bag-line { grid-template-columns: 86px minmax(0, 1fr); gap: 10px; padding: 16px; } .bag-line .image { grid-row: 1; min-height: 108px; } .bag-line .image img { padding: 8px; } .bag-line .title { font-size: 13px; } .bag-line .price { margin-top: 10px; font-size: 16px; } .bag-line :global(.metal-options) { grid-column: 1 / -1; } }
</style>
