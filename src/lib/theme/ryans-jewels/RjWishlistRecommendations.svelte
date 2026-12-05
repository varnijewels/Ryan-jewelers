<script lang="ts">
    import RjCarousel from './RjCarousel.svelte'
    import RjProductCard from './RjProductCard.svelte'
    import { wishlistRecommendations } from './wishlist-recommendations.js'
    let { items }: { items: any[] } = $props()
    let products = $state<any[]>([]), loading = $state(false), error = $state('')
    let request = 0
    async function load(selected: any[]) {
        const current = ++request
        loading = true; error = ''; products = []
        try {
            const result = selected.length ? await wishlistRecommendations(selected) : []
            if (current === request) products = result
        } catch { if (current === request) error = 'Unable to load related pieces. Please try again.' }
        finally { if (current === request) loading = false }
    }
    $effect(() => {
        void load(items)
        return () => { request++ }
    })
</script>

{#if items.length}
<section class="recommendations rj-editorial-products" aria-labelledby="wishlist-related-title" aria-busy={loading}>
    <header><p>Inspired by your favorites</p><h2 id="wishlist-related-title">You May Also Like</h2><span>A few more pieces in your style.</span></header>
    {#if loading}<div class="loading" role="status" aria-label="Loading related pieces">{#each Array(5) as _}<div></div>{/each}</div>
    {:else if error}<div class="error" role="alert"><p>{error}</p><button type="button" onclick={() => load(items)}>Try again</button></div>
    {:else if products.length}<RjCarousel label="Jewelry related to your wishlist" showArrows>{#each products as product (product.id)}<div class="recommendation"><RjProductCard {product} size="listing" /></div>{/each}</RjCarousel>
    {:else}<p class="no-results">No more related pieces are available right now. <a href="/products">Explore the collection</a></p>{/if}
</section>
{/if}

<style>
    .recommendations { --rh-card-surface: #f5f5f2; margin-top: 64px; padding-top: 32px; border-top: 1px solid #dedfd8; }
    header { padding-bottom: 28px; } header p { margin: 0 0 12px; color: #828778; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
    h2 { margin: 0 0 12px; color: #292f29; font-size: 36px; font-weight: 400; letter-spacing: -.025em; } header span { color: #7c8174; font-size: 13px; }
    .recommendation { flex: 0 0 calc((100% - 96px) / 5); min-width: 0; }
    .recommendations :global(.rj-carousel-track) { gap: 24px; align-items: stretch; }
    .recommendations :global(.rj-carousel-arrows) { top: -64px; right: 0; left: auto; }
    .recommendations :global(.rj-carousel-rail) { display: none; }
    .loading { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 24px; } .loading div { aspect-ratio: 1; border-radius: 12px; background: #f5f5f2; }
    .error, .no-results { padding: 20px 0; color: #7c8174; font-size: 13px; line-height: 1.6; } .error p { margin: 0; } .error button { min-height: 44px; padding: 0; border: 0; background: transparent; color: #8c6b29; text-decoration: underline; cursor: pointer; }
    .no-results a { color: #8c6b29; text-underline-offset: 4px; }
    @media (max-width: 1199px) { .recommendation { flex-basis: calc((100% - 36px) / 3); } .recommendations :global(.rj-carousel-track), .loading { gap: 18px; } }
    @media (max-width: 767px) { .recommendations { margin-top: 40px; padding-top: 26px; } header { padding-bottom: 18px; } h2 { font-size: 28px; } .recommendation { flex-basis: calc((100% - 14px) / 2); } .recommendations :global(.rj-carousel-track) { gap: 14px; } .recommendations :global(.rj-carousel-arrows) { position: static; align-self: flex-end; margin-bottom: 16px; } .loading { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; } .loading div:nth-child(n+3) { display: none; } }
</style>
