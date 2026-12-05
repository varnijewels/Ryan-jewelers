<script lang="ts">
    import { onMount } from 'svelte'
    import { fly } from 'svelte/transition'
    import { cubicInOut } from 'svelte/easing'
    import { goto } from '$app/navigation'
    import { page } from '$app/state'
    import { getCartState } from '$lib/core/stores/index.js'
    import { formatPrice } from '$lib/core/utils/index.js'
    import { X, ShoppingBag, LockKeyhole, ArrowUpRight } from '@lucide/svelte'
    import RjCartLine from './RjCartLine.svelte'
    import { checkoutBusy } from './cart-flow.js'
    const cartState = getCartState()
    const items = $derived(cartState.cart?.lineItems || [])
    const quantity = $derived(items.reduce((total: number, item: any) => total + Number(item.qty || 0), 0))
    const currency = $derived(page.data?.store?.currency?.code || 'USD')
    const busy = $derived(checkoutBusy(cartState))
    const motionDuration = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300
    let dialog: HTMLDialogElement
    let error = $state(''), navigating = $state(false)
    function close() { cartState.isOpen = false }
    onMount(() => {
        const previous = document.activeElement as HTMLElement | null
        const overflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        dialog.showModal()
        window.addEventListener('popstate', close)
        return () => { window.removeEventListener('popstate', close); document.body.style.overflow = overflow; previous?.focus() }
    })
    async function checkout() {
        if (busy || navigating) return
        navigating = true
        try { await goto('/checkout/cart'); close() }
        catch { error = 'Unable to open checkout. Please try again.' }
        finally { navigating = false }
    }
</script>

<dialog bind:this={dialog} transition:fly|global={{ x: '100%', opacity: 1, duration: motionDuration, easing: cubicInOut }} oncancel={(event) => { event.preventDefault(); close() }} data-lenis-prevent aria-labelledby="cart-drawer-title" onclose={close} onclick={(event) => { if (event.target === dialog) close() }}>
    <div class="cart-shell">
        <div class="panel">
            <div class="masthead"><span class="rj-brand-name">Ryan Jewelers</span><button class="close" type="button" aria-label="Close cart" onclick={close}><X size={22} strokeWidth={1.3} /></button></div>
            <header><p class="eyebrow">Your selection</p><h2 id="cart-drawer-title">Your bag.<span>({quantity})</span></h2></header>
            <div class="selection-label"><span>Jewelry &amp; details</span><span>{quantity} {quantity === 1 ? 'piece' : 'pieces'}</span></div>
            <div class="items">
                {#if items.length}
                    {#each items as item (item.id)}<div class="piece"><RjCartLine {item} {cartState} onclose={close} presentation="drawer" /></div>{/each}
                {:else}<div class="empty"><ShoppingBag size={38} strokeWidth={1} /><h3>Your cart is empty</h3><p>Find a piece that feels like you.</p><button class="primary" type="button" onclick={close}><span>Explore the collection</span><span class="button-arrow"><ArrowUpRight size={20} strokeWidth={1.3} aria-hidden="true" /></span></button></div>{/if}
            </div>
            {#if error}<p class="error" role="alert">{error}</p>{/if}
            {#if items.length}
                <footer>
                    <div class="subtotal"><span>Subtotal</span><strong>{formatPrice(Number(cartState.cart?.subtotal ?? cartState.cart?.total ?? 0), currency)}</strong></div>
                    <p class="summary-note">Shipping and taxes confirmed at checkout.</p>
                    <button class="primary" type="button" disabled={busy || navigating} onclick={checkout}><span>{navigating ? 'Opening checkout…' : 'Checkout'}</span><span class="button-arrow"><ArrowUpRight size={22} strokeWidth={1.3} aria-hidden="true" /></span></button>
                    <div class="footer-links"><button type="button" onclick={close}>Continue shopping</button><span><LockKeyhole size={12} strokeWidth={1.4} aria-hidden="true" />Secure checkout</span></div>
                </footer>
            {/if}
        </div>
    </div>
</dialog>

<style>
    dialog { position: fixed; inset: 0 0 0 auto; width: min(600px, 100%); height: 100dvh; max-height: none; max-width: none; margin: 0; padding: 0; overflow: hidden; border: 0; border-left: 1px solid var(--rj-line, #e5e5e5); border-radius: 12px 0 0 12px; background: #fff; color: var(--rj-ink, #404040); box-shadow: -12px 0 48px #252c261f; }
    dialog::backdrop { background: #29312955; }
    .cart-shell, .panel { height: 100%; min-height: 0; } .panel { display: flex; flex-direction: column; }
    .masthead { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 16px; margin-inline: 28px; padding-block: 12px; border-bottom: 1px solid var(--rj-line, #e5e5e5); }
    .masthead > span { color: #a88532; font: 400 25px/1.2 'Inria Serif', Georgia, serif; letter-spacing: .035em; text-transform: uppercase; }
    .close { display: grid; flex: 0 0 44px; width: 44px; height: 44px; place-items: center; margin-right: -10px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--rj-ink, #404040); cursor: pointer; }
    .close:hover { background: #f5f5f2; }
    header { flex-shrink: 0; padding: 26px 28px 24px; }
    .eyebrow { margin: 0 0 10px; color: #8d743c; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
    h2 { margin: 0; color: #292f29; font: 400 40px/1.1 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
    h2 > span { display: inline-block; margin-left: 12px; color: #7c8174; font: 400 13px/1 var(--font-body, sans-serif); letter-spacing: 0; vertical-align: top; padding-top: 8px; }
    .selection-label { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 12px; margin-inline: 28px; padding-bottom: 12px; border-bottom: 1px solid #dedfd8; color: #7c8174; font-size: 11px; }
    .selection-label > span:first-child { letter-spacing: .08em; text-transform: uppercase; font-size: 10px; }
    .items { flex: 1; min-height: 0; padding: 20px 28px; overflow-y: auto; overscroll-behavior: contain; }
    .piece { container-type: inline-size; } .piece + .piece { margin-top: 18px; }
    footer { flex-shrink: 0; margin: 0 28px; padding: 20px 0 max(20px, env(safe-area-inset-bottom)); border-top: 1px solid #dedfd8; background: #fff; }
    .subtotal { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; font-size: 14px; } .subtotal strong { color: #292f29; font: 550 23px/1.3 var(--font-body, sans-serif); letter-spacing: -.02em; }
    .summary-note { margin: 8px 0 20px; color: #7c8174; font-size: 11px; line-height: 1.5; }
    .primary { display: flex; width: 100%; min-height: 54px; align-items: stretch; justify-content: space-between; gap: 16px; overflow: hidden; padding: 0; border: 0; border-radius: 5px; background: var(--rj-gold, #cca646); color: #fff; text-align: left; font: 550 14px/1.4 var(--font-body, sans-serif); cursor: pointer; }
    .primary > span:first-child { align-self: center; padding: 14px 20px; } .button-arrow { display: grid; flex: 0 0 58px; place-items: center; border-left: 1px solid #fff6; color: #fff; }
    .primary:hover { background: #b69134; }
    .footer-links { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; padding-top: 10px; }
    .footer-links button { min-height: 36px; padding: 0; border: 0; background: transparent; color: #70786a; font-size: 11px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
    .footer-links > span { display: inline-flex; align-items: center; gap: 5px; color: #838879; font-size: 10px; }
    .empty { display: flex; min-height: 38dvh; align-items: center; justify-content: center; flex-direction: column; gap: 16px; padding-block: 30px; text-align: center; } .empty h3, .empty p { margin: 0; } .empty h3 { font: 400 28px/1.25 var(--font-heading, Georgia, serif); } .empty p { color: #7c8174; font-size: 13px; line-height: 1.6; } .empty .primary { max-width: 320px; margin-top: 10px; }
    .error { margin: 0; padding: 0 28px 16px; color: #a32626; font-size: 13px; line-height: 1.5; }
    button:disabled { opacity: .5; cursor: wait; } button:focus-visible { outline: 2px solid #9b772d; outline-offset: 3px; }
    @media (max-width: 500px) { dialog { width: 100%; border-left: 0; border-radius: 0; } .masthead { margin-inline: 18px; padding-block: 8px; } .masthead > span { font-size: 23px; } header { padding: 22px 18px; } h2 { font-size: 35px; } .eyebrow { font-size: 9px; } .selection-label { margin-inline: 18px; } .items { padding: 18px; } footer { margin-inline: 18px; padding-top: 17px; padding-bottom: max(12px, env(safe-area-inset-bottom)); } .subtotal strong { font-size: 21px; } .summary-note { margin-bottom: 16px; font-size: 10px; } .primary { min-height: 50px; } .button-arrow { flex-basis: 50px; } }
    @media (max-width: 359px) { .masthead, .selection-label, footer { margin-inline: 16px; } header { padding-inline: 16px; } .items { padding: 16px; } }
    @media (max-height: 700px) { header { padding-block: 12px; } .eyebrow { margin-bottom: 8px; } h2 { font-size: 34px; } .masthead { padding-block: 2px; } .items { padding-block: 14px; } footer { padding-top: 12px; padding-bottom: max(8px, env(safe-area-inset-bottom)); } .summary-note { margin-bottom: 12px; } .footer-links { padding-top: 4px; } .footer-links button { min-height: 32px; } }
</style>
