<script lang="ts">
    import { onMount } from 'svelte'
    import { page } from '$app/state'
    import { Heart, ShoppingBag, X, ArrowUpRight } from '@lucide/svelte'
    import { getCartState, getWishlistState } from '$lib/core/stores/index.js'
    import { formatPrice } from '$lib/core/utils/index.js'
    import { toast } from 'svelte-sonner'
    import { addSelectionToCart, checkoutBusy } from './cart-flow.js'
    import { loadWishlist, setWishlistSaved } from './wishlist-flow.js'
    import RjWishlistRecommendations from './RjWishlistRecommendations.svelte'

    const cartState = getCartState()
    const wishlistState = getWishlistState()
    const currency = $derived(page.data?.store?.currency?.code || 'USD')
    let items = $state<any[]>([]), loading = $state(true), pending = $state(''), error = $state('')
    const busy = $derived(!!pending || checkoutBusy(cartState))
    const key = (item: any) => `${item.productId}-${item.variantId}`
    function href(item: any) { return item.product?.slug ? `/products/${item.product.slug}?variant_id=${encodeURIComponent(item.variantId || '')}` : '/products' }
    function price(item: any) { return item.variant?.price ?? item.product?.variants?.find((variant: any) => variant.id === item.variantId)?.price ?? item.product?.price }

    async function load() {
        loading = true; error = ''
        try { items = await loadWishlist(wishlistState) }
        catch (cause: any) { error = cause?.message || 'Unable to load your saved pieces. Please try again.' }
        finally { loading = false }
    }
    onMount(() => { void load() })
    async function remove(item: any) {
        if (pending) return
        pending = `remove:${key(item)}`; error = ''
        try { items = await setWishlistSaved(wishlistState, item, false); toast.success('Removed from your wishlist') }
        catch (cause: any) { error = cause?.message || 'Unable to remove this piece. Please try again.' }
        finally { pending = '' }
    }
    async function add(item: any) {
        if (busy) return
        pending = `add:${key(item)}`; error = ''
        try {
            const added = await addSelectionToCart(cartState, { productId: item.productId, variantId: item.variantId, qty: 1 })
            if (!added) throw new Error('Unable to add this piece. Please try again.')
            toast.success('Added to your bag')
        } catch (cause: any) { error = cause?.message || 'Unable to add this piece. Please try again.' }
        finally { pending = '' }
    }
</script>

<section class="rj-wishlist-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Wishlist</span></nav>
    <header><div><p class="eyebrow">Keep a little inspiration</p><h1>Your wishlist.</h1><p>The pieces you love, all in one place.</p></div><a class="shop-link" href="/products">Keep exploring <ArrowUpRight size={16} /></a></header>
    {#if error}<div class="error" role="alert"><p>{error}</p>{#if !items.length}<button type="button" onclick={load} disabled={loading}>Try again</button>{/if}</div>{/if}
    {#if loading}<p class="state" role="status">Loading your saved pieces…</p>
    {:else if items.length}
        <div class="collection-count">{items.length} {items.length === 1 ? 'saved piece' : 'saved pieces'}</div>
        <div class="wishlist-grid">
            {#each items as item (key(item))}
                {@const product = item.product || {}}
                {@const unavailable = !product.slug || !item.variantId || (item.variant?.manageInventory && item.variant?.stock <= 0)}
                <article aria-label={product.title || 'Unavailable piece'}>
                    <div class="media"><a href={href(item)} aria-label="View {product.title || 'product'}"><img src={item.variant?.thumbnail || item.variant?.img || product.thumbnail || '/placeholder.svg'} alt={product.title || 'Saved jewelry'} loading="lazy" /></a><button class="remove" type="button" disabled={!!pending} aria-label="Remove {product.title || 'piece'} from wishlist" onclick={() => remove(item)}><X size={18} strokeWidth={1.4} /></button></div>
                    <a class="title" href={href(item)}>{product.title || 'This piece is currently unavailable'}</a>
                    {#if item.variant?.title && item.variant.title !== 'default'}<p class="variant">{item.variant.title}</p>{/if}
                    <strong class="price">{price(item) != null ? formatPrice(Number(price(item)), currency) : 'Currently unavailable'}</strong>
                    <button class="add" type="button" disabled={busy || unavailable} onclick={() => add(item)}><ShoppingBag size={17} strokeWidth={1.4} />{pending === `add:${key(item)}` ? 'Adding…' : unavailable ? 'Unavailable' : 'Add to Cart'}</button>
                </article>
            {/each}
            <aside class="showroom-card" aria-labelledby="wishlist-showroom-title">
                <img src="/ryans-jewels/home/campaign/oval-halo-hand-v1.webp" alt="An oval diamond ring worn on a hand" width="1100" height="1375" loading="lazy" decoding="async" />
                <span class="showroom-brand">Ryan Jewelers</span>
                <div class="showroom-copy"><p>See it for yourself</p><h2 id="wishlist-showroom-title">Even better<br /><em>in person.</em></h2><a href="/contact-us">Visit showroom <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div>
            </aside>
        </div>
    {:else if !error}<div class="empty"><Heart size={38} strokeWidth={1} /><p class="eyebrow">Room for something special</p><h2>A few favorites, just for you.</h2><p>Tap the heart on a piece you love. We'll keep it here.</p><a class="primary" href="/products">Discover the collection</a></div>{/if}
    <RjWishlistRecommendations {items} />
</section>

<style>
    .rj-wishlist-page { color: #292f29; padding-bottom: 40px; }
    .breadcrumb { display: flex; gap: 10px; margin: 0 0 28px; color: #7c8174; font-size: 11px; } .breadcrumb a { color: inherit; text-decoration: none; }
    header { display: flex; justify-content: space-between; align-items: end; gap: 24px; padding-bottom: 30px; }
    .eyebrow { margin: 0 0 10px; color: #828778; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
    h1 { margin: 0 0 14px; font-size: 46px; font-weight: 400; letter-spacing: -.035em; } header p:not(.eyebrow) { margin: 0; font-size: 14px; color: #757b6e; }
    .shop-link { display: inline-flex; align-items: center; gap: 8px; color: #414a3c; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
    .collection-count { padding-block: 16px; border-top: 1px solid #dedfd8; font-size: 12px; color: #7c8174; }
    .wishlist-grid { display: grid; grid-auto-rows: 1fr; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 32px 24px; }
    article { display: flex; min-width: 0; flex-direction: column; gap: 10px; }
    .showroom-card { position: relative; isolation: isolate; display: flex; min-width: 0; flex-direction: column; justify-content: space-between; gap: 30px; overflow: hidden; padding: 24px; border-radius: 12px; background: #4a5140; color: #fff8eb; }
    .showroom-card > img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; object-position: 52% 42%; }
    .showroom-card::after { position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, #1d292633, transparent 30%, #24352d26 45%, #1b2c26e6 100%); content: ''; }
    .showroom-brand { color: #fff8eb; font-size: 10px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
    .showroom-copy p { margin: 0 0 10px; color: #f1e9dc; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
    .showroom-copy h2 { margin: 0 0 22px; color: #fff8eb; font: 400 clamp(23px, 1.9vw, 34px)/1.1 var(--font-heading, Georgia, serif); letter-spacing: -.025em; }
    .showroom-copy h2 em { font-family: inherit; font-weight: 400; }
    .showroom-copy a { display: flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border: 1px solid #fff8eb99; border-radius: 5px; background: #fff8eb0a; color: #fff8eb; font-size: 12px; text-decoration: none; }
    .showroom-copy a:hover { background: #fff8eb; color: #293b2d; }
    .showroom-copy a:focus-visible { outline-color: #fff8eb; outline-offset: 4px; }
    .media { position: relative; overflow: hidden; border-radius: 12px; aspect-ratio: 1; background: #f5f5f2; }
    .media a { display: block; width: 100%; height: 100%; } .media img { display: block; width: 100%; height: 100%; padding: 14%; object-fit: contain; mix-blend-mode: multiply; }
    .remove { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #ffffffed; color: #414a3c; cursor: pointer; }
    .title { display: -webkit-box; height: 3em; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; color: #414a3c; font-size: 14px; line-height: 1.5; text-decoration: none; overflow-wrap: anywhere; }
    .variant { margin: 0; color: #838879; font-size: 11px; line-height: 1.5; } .price { font-size: 16px; font-weight: 550; }
    .add { display: flex; min-height: 44px; align-items: center; justify-content: center; gap: 8px; margin-top: auto; padding: 10px 8px; border: 1px solid #d9ddd1; border-radius: 5px; background: #fff; color: #292f29; font: 550 13px/1.4 var(--font-body, sans-serif); cursor: pointer; }
    .add:hover { background: #faf6ea; border-color: #bd9b4b; } .primary { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; margin-top: 12px; padding: 12px 24px; border-radius: 5px; background: var(--rj-gold, #cca646); color: #fff; font-size: 14px; text-decoration: none; }
    .state { padding: 70px 20px; color: #7c8174; text-align: center; font-size: 14px; }
    .empty { display: flex; min-height: 420px; align-items: center; justify-content: center; flex-direction: column; gap: 16px; padding: 48px 24px; border-radius: 12px; background: #faf8f1; text-align: center; }
    .empty > svg { color: #b48f3d; } .empty h2 { margin: 0; font-size: 34px; font-weight: 400; } .empty p { margin: 0; color: #7c8174; font-size: 13px; line-height: 1.7; }
    .error { padding: 12px 16px; margin-bottom: 16px; border: 1px solid #ead6cd; border-radius: 5px; color: #9b3d2d; font-size: 13px; } .error p { margin: 0; } .error button { min-height: 44px; padding: 0; border: 0; background: transparent; color: inherit; text-decoration: underline; cursor: pointer; }
    button:disabled { opacity: .5; cursor: default; } :is(a, button):focus-visible { outline: 2px solid #9b772d; outline-offset: 4px; }
    @media (max-width: 767px) { .showroom-card { gap: 20px; padding: 16px 12px; } .showroom-brand { font-size: 8px; letter-spacing: .1em; } .showroom-copy p { margin-bottom: 8px; font-size: 8px; letter-spacing: .06em; } .showroom-copy h2 { margin-bottom: 16px; font-size: 22px; } .showroom-copy a { gap: 4px; padding-inline: 8px; font-size: 10px; } .showroom-copy a :global(svg) { width: 12px; height: 12px; flex-shrink: 0; } }
    @media (max-width: 359px) { .showroom-copy h2 { font-size: 20px; } .showroom-copy a { padding-inline: 6px; } }
    @media (max-width: 1199px) { .wishlist-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 18px; } }
    @media (max-width: 767px) { .breadcrumb { margin-bottom: 22px; } header { align-items: start; flex-direction: column; gap: 20px; padding-bottom: 24px; } h1 { font-size: 34px; } .wishlist-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 14px; } .title { font-size: 13px; } .price { font-size: 15px; } .add { font-size: 12px; gap: 6px; } .empty { min-height: 350px; padding-inline: 20px; } .empty h2 { font-size: 28px; } .remove { top: 3px; right: 3px; background: #ffffffdc; } }
</style>
