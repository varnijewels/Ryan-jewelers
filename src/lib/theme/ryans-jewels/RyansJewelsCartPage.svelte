<script lang="ts">
    import { page } from '$app/state'
    import { goto } from '$app/navigation'
    import { ShoppingBag, Heart, LockKeyhole, ArrowUpRight } from '@lucide/svelte'
    import { toast } from 'svelte-sonner'
    import { formatPrice, fireGTagEvent } from '$lib/core/utils/index.js'
    import { showAuthModal } from '$lib/core/components/index.js'
    import { getUserState, getWishlistState } from '$lib/core/stores/index.js'
    import { isCustomerSignedIn } from './auth-gate.logic.js'
    import { setWishlistSaved } from './wishlist-flow.js'
    import RjCartLine from './RjCartLine.svelte'
    import { checkoutBusy } from './cart-flow.js'
    import RjCheckoutHeader from './RjCheckoutHeader.svelte'
    import './checkout.css'

    let { cartModule, cartState }: { cartModule: any; cartState: any } = $props()
    const userState = getUserState()
    const wishlistState = getWishlistState()
    const signedIn = $derived(isCustomerSignedIn(userState.user) || isCustomerSignedIn((page.data as any)?.user))
    const guestEnabled = $derived(Boolean(page.data?.store?.plugins?.isGuestCheckout?.active))
    const items = $derived(cartState.cart?.lineItems || [])
    const count = $derived(items.reduce((total: number, item: any) => total + Number(item.qty || 0), 0))
    const currency = $derived(page.data?.store?.currency?.code || 'USD')
    const busy = $derived(checkoutBusy(cartState))
    let coupon = $state(''), error = $state(''), processing = $state(false)
    async function applyCoupon() {
        if (processing || busy) return
        processing = true; error = ''
        try { if (cartState.cart?.couponCode) { await cartState.removeCoupon(); coupon = '' } else { await cartState.applyCoupon(coupon.trim()) } }
        catch (cause: any) { error = cause?.message || 'Unable to apply this code.' }
        finally { processing = false }
    }
    function signIn() { sessionStorage.setItem('rj-auth-return-to', '/checkout/address'); showAuthModal('login', { redirect: '/checkout/address' }) }
    async function checkout() {
        if (processing || busy || !items.length) return
        if (!signedIn && !guestEnabled) return signIn()
        processing = true; error = ''
        try { void fireGTagEvent('begin_checkout', { total: cartState.cart.total, items }); await goto('/checkout/address') }
        catch { error = 'Unable to open checkout. Please try again.' }
        finally { processing = false }
    }
    async function save(item: any) {
        if (!signedIn) {
            sessionStorage.setItem('rj-auth-return-to', '/checkout/cart')
            showAuthModal('login', { redirect: '/checkout/cart' })
            return
        }
        if (!page.data?.store?.plugins?.isWishlist?.active) throw new Error('Wishlist is currently unavailable.')
        await setWishlistSaved(wishlistState, item, true)
        toast.success('Saved to your wishlist')
    }
</script>

<svelte:head><title>Shopping bag | Ryan Jewelers</title></svelte:head>
<section class="rj-checkout rj-cart-review">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Shopping bag</span></nav>
    <RjCheckoutHeader step={1} title="Your shopping bag." description="A few good choices. Review the details, then make them yours." />
    {#await cartState.hasLoaded}<p class="loading-state" role="status">Loading your cart…</p>{:then}
        {#if items.length}
            <div class="checkout-layout">
                <div class="bag-pieces"><div class="pieces-heading"><p>{count} {count === 1 ? 'piece' : 'pieces'} in your bag</p><a href="/my/wishlist"><Heart size={15} strokeWidth={1.4} /> Your wishlist</a></div>
                    {#each items as item (item.id)}<RjCartLine {item} {cartState} onsave={save} saved={!!wishlistState?.isWishlisted?.[`${item.productId}-${item.variantId}`]} />{/each}
                    <a class="continue-shopping" href="/products">Keep exploring <ArrowUpRight size={16} /></a>
                </div>
                <aside class="checkout-card checkout-summary">
                    <p class="summary-eyebrow">The finishing details</p><h2>Order summary</h2>
                    <div class="summary-row"><span>Subtotal</span><strong>{formatPrice(Number(cartState.cart?.subtotal || 0), currency)}</strong></div>
                    {#if cartState.cart?.discountAmount > 0}<div class="summary-row"><span>Discount</span><strong>−{formatPrice(Number(cartState.cart.discountAmount), currency)}</strong></div>{/if}
                    <p class="muted">Final shipping and taxes are confirmed at checkout.</p>
                    <form class="coupon-form" onsubmit={(event) => { event.preventDefault(); applyCoupon() }}><label for="cart-coupon">Have a gift or discount code?</label><div><input id="cart-coupon" bind:value={coupon} placeholder={cartState.cart?.couponCode || 'Enter code'} disabled={!!cartState.cart?.couponCode || processing || busy} /><button type="submit" disabled={busy || processing || (!coupon.trim() && !cartState.cart?.couponCode)}>{cartState.cart?.couponCode ? 'Remove' : 'Apply'}</button></div></form>
                    <div class="summary-row total"><span>Estimated total</span><strong>{formatPrice(Number(cartState.cart?.total ?? cartState.cart?.subtotal ?? 0), currency)}</strong></div>
                    {#if error}<p class="checkout-error" role="alert">{error}</p>{/if}
                    <button class="checkout-primary" type="button" disabled={busy || processing} onclick={checkout}>{processing ? 'Please wait…' : signedIn ? 'Continue to checkout' : guestEnabled ? 'Checkout as guest' : 'Sign in to checkout'}<LockKeyhole size={16} strokeWidth={1.4} /></button>
                    {#if !signedIn && guestEnabled}<p class="account-option">Already have an account? <button class="text-button" type="button" onclick={signIn}>Sign in</button></p><p class="muted centered">No account needed to place your order.</p>{/if}
                    <div class="summary-help"><span>A little guidance?</span><a href="/contact-us">Our team is here to help</a></div>
                </aside>
            </div>
        {:else}<div class="checkout-empty"><ShoppingBag size={40} strokeWidth={1} /><p class="summary-eyebrow">Something lovely is waiting</p><h2>Your cart is empty</h2><p>Find a piece that feels like you.</p><a class="checkout-primary" href="/products">Discover the collection</a><a class="empty-wishlist" href="/my/wishlist">See your wishlist</a></div>{/if}
    {:catch}<div class="checkout-error" role="alert">Unable to load your cart. Please refresh and try again.</div>{/await}
</section>

<style>
    .rj-cart-review { width: calc(100% - 160px); margin: 28px auto 72px; color: #292f29; }
    .breadcrumb { display: flex; gap: 10px; margin-bottom: 28px; color: #7c8174; font-size: 11px; } .breadcrumb a { text-decoration: none; }
    .rj-cart-review :global(.checkout-header h1) { font-size: 46px; font-weight: 400; letter-spacing: -.035em; }
    .rj-cart-review :global(.checkout-header p:not(.eyebrow)) { font-size: 14px; color: #757b6e; line-height: 1.7; }
    .rj-cart-review :global(.checkout-steps) { border-color: #dedfd8; padding-block: 18px; margin: 28px 0 32px; }
    .rj-cart-review :global(.checkout-steps li[aria-current]>span) { background: var(--rj-gold, #cca646); border-color: var(--rj-gold, #cca646); }
    .rj-cart-review :global(.checkout-layout) { grid-template-columns: minmax(0, 1fr) minmax(320px, 380px); gap: clamp(32px, 5vw, 80px); }
    .bag-pieces { min-width: 0; } .pieces-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1px solid #dedfd8; padding-bottom: 16px; font-size: 13px; }
    .pieces-heading p { margin: 0; } .pieces-heading a { display: flex; min-height: 32px; align-items: center; gap: 7px; color: #747c6b; font-size: 12px; text-decoration: none; }
    .continue-shopping { display: inline-flex; min-height: 44px; align-items: center; gap: 9px; margin-top: 10px; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
    .rj-cart-review :global(.checkout-summary) { padding: 30px; border: 1px solid #e8e4d7; border-radius: 12px; background: #faf8f1; top: 150px; }
    .summary-eyebrow { margin: 0 0 12px; color: #838879; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
    .rj-cart-review :global(.checkout-summary h2) { margin-bottom: 28px; font-size: 28px; font-weight: 400; letter-spacing: -.025em; }
    .rj-cart-review :global(.summary-row) { font-size: 14px; } .rj-cart-review :global(.summary-row strong) { font-weight: 550; }
    .rj-cart-review :global(.summary-row.total) { align-items: center; border-color: #e0dece; padding-top: 20px; margin-top: 20px; font-size: 15px; } .rj-cart-review :global(.total strong) { font-size: 21px; }
    .rj-cart-review :global(.muted) { font-size: 12px; color: #7b8170; } .rj-cart-review :global(input) { border-color: #d9dccf; border-radius: 5px 0 0 5px; }
    .rj-cart-review :global(.coupon-form button) { border-color: #d9dccf; border-radius: 0 5px 5px 0; }
    .rj-cart-review :global(.checkout-primary) { gap: 10px; border-radius: 5px; background: var(--rj-gold, #cca646); color: #fff; font-size: 14px; font-weight: 550; }
    .rj-cart-review :global(.checkout-primary:hover) { background: #b69134; } .rj-cart-review :global(.text-button) { color: #5b654e; }
    .account-option { margin: 12px 0 0; text-align: center; font-size: 12px; } .centered { margin-top: 0; text-align: center; }
    .summary-help { display: flex; flex-direction: column; gap: 8px; padding-top: 22px; margin-top: 24px; border-top: 1px solid #e0dece; font-size: 12px; color: #7b8170; text-align: center; } .summary-help a { text-underline-offset: 4px; color: #4f5945; }
    .rj-cart-review :global(.checkout-empty) { display: flex; min-height: 380px; align-items: center; justify-content: center; flex-direction: column; gap: 16px; padding: 48px 24px; border-radius: 12px; background: #faf8f1; }
    .rj-cart-review :global(.checkout-empty h2) { margin: 0; font-size: 34px; font-weight: 400; } .rj-cart-review :global(.checkout-empty p) { margin: 0; color: #7b8170; font-size: 13px; }
    .rj-cart-review :global(.checkout-empty .checkout-primary) { width: auto; min-width: 230px; margin: 8px 0 0; padding-inline: 24px; } .empty-wishlist { min-height: 36px; font-size: 12px; text-underline-offset: 4px; }
    .loading-state { min-height: 250px; padding-block: 80px; color: #7b8170; text-align: center; }
    @media (max-width: 1199px) { .rj-cart-review { width: calc(100% - 64px); } .rj-cart-review :global(.checkout-layout) { gap: 28px; grid-template-columns: minmax(0, 1fr) 320px; } .rj-cart-review :global(.checkout-summary) { padding: 24px; } }
    @media (max-width: 767px) { .rj-cart-review { width: calc(100% - 40px); margin: 24px auto 48px; } .rj-cart-review :global(.checkout-header h1) { font-size: 34px; } .rj-cart-review :global(.checkout-links) { margin-top: 16px; } .rj-cart-review :global(.checkout-steps) { margin-block: 22px; } .rj-cart-review :global(.checkout-layout) { grid-template-columns: minmax(0, 1fr); gap: 28px; } .rj-cart-review :global(.checkout-summary) { padding: 22px 20px; position: static; } .rj-cart-review :global(.checkout-empty h2) { font-size: 28px; } }
</style>
