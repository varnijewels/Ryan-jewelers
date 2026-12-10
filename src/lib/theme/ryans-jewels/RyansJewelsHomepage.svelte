<script lang="ts">
	import { ArrowUpRight, Gem, MapPin, MessageCircle } from '@lucide/svelte'
	import RjHero from './RjHero.svelte'
	import RjLoveBanner from './RjLoveBanner.svelte'
	import RjBestSellers from './RjBestSellers.svelte'
	import RjHomeCategories from './RjHomeCategories.svelte'
	import RjChristmasGiftGuide from './RjChristmasGiftGuide.svelte'
	import RjHomeWatches from './RjHomeWatches.svelte'
	import RjEnquiry from './RjEnquiry.svelte'
	import RjHomeFaq from './RjHomeFaq.svelte'
	import RjSocial from './RjSocial.svelte'
	import RjHomeJournal from './RjHomeJournal.svelte'
	import RjHomeShapes from './RjHomeShapes.svelte'
	import RjHomeRingStudio from './RjHomeRingStudio.svelte'
	import RjHomeStore from './RjHomeStore.svelte'
	import { homeCollections } from './home-collections.js'
	import { watchPreviews } from './watch-previews.js'

	let { featuredProducts = [], trendingProducts = [], storefrontProducts = [], loading = false }: {
		featuredProducts?: any[]; trendingProducts?: any[]; storefrontProducts?: any[]; loading?: boolean
		featuredCategories?: any[]; currencyCode?: string; aspectWidth?: string; aspectHeight?: string
	} = $props()
	const collections = $derived(homeCollections(storefrontProducts.length ? storefrontProducts : [...featuredProducts, ...trendingProducts]))
	const categoryRows = [
		{ key: 'rings', label: 'Rings', title: 'Rings, for every chapter.', eyebrow: 'A Christmas promise, made to last', href: '/products?categories=engagement' },
		{ key: 'earrings', label: 'Earrings', title: 'Earrings that light up the everyday.', eyebrow: 'A little Christmas sparkle', href: '/products?categories=women' },
		{ key: 'pendants', label: 'Pendants', title: 'Pendants with a story to tell.', eyebrow: 'Christmas keepsakes, beautifully given', href: '/products?categories=pendants' }
	] as const
	const discoveryRows = [
		{ key: 'topSelling', title: 'Top sellers. Loved for a reason.', eyebrow: 'Christmas favourites, chosen with love', href: '/products?sort=popularity%3Adesc' },
		{ key: 'trending', title: 'Trending now. Yours to make personal.', eyebrow: 'The festive wish list', href: '/products?sort=updatedAt%3Adesc' }
	] as const

</script>

{#snippet watchPreviewCard(product: (typeof watchPreviews)[number])}
	<article class="watch-preview-card">
		<a class="watch-preview-photo" href="/contact-us" aria-label="Enquire about {product.title}">
			<img src={product.thumbnail} alt={product.title} width="600" height="600" loading="lazy" decoding="async" />
			<span>Style preview</span>
		</a>
		<h3><a href="/contact-us">{product.title}</a></h3>
		<p>{product.finish}</p>
		<a class="watch-preview-enquire" href="/contact-us">Enquire about this style <ArrowUpRight size={15} strokeWidth={1.4} aria-hidden="true" /></a>
	</article>
{/snippet}

<div class="rj-home rh-home rj-editorial-products">
	<div class="rj-hero-wrap"><RjHero /></div>

	<nav class="rh-assurances rh-gutter" aria-label="The Ryan experience">
		<a href="/contact-us"><MapPin size={19} strokeWidth={1.3} aria-hidden="true" /><span>Your jeweler in Salisbury, MD</span></a>
		<a href="#rj-enq"><Gem size={20} strokeWidth={1.3} aria-hidden="true" /><span>A piece that's yours to create</span></a>
		<a href="/services"><MessageCircle size={19} strokeWidth={1.3} aria-hidden="true" /><span>Personal service, from real people</span></a>
	</nav>

	<RjHomeCategories />

	<RjChristmasGiftGuide />

	<div class="rh-picks">
		<RjBestSellers products={collections.bestSellers} {loading} eyebrow="The Christmas edit · The most-loved pieces" title="Best sellers. First on your wish list." headingId="rh-picks-title" />
		<div class="rh-gutter rh-explore"><a class="rh-text-link" href="/products">Explore all jewelry</a></div>
	</div>

	<RjLoveBanner />

	<RjHomeShapes />

	<RjHomeRingStudio />

	{#each categoryRows as row}
		<div class="rh-product-section" class:has-divider={row.key === 'earrings'}>
			<RjBestSellers products={collections[row.key]} {loading} eyebrow={row.eyebrow} title={row.title} headingId={'rh-'+row.key+'-title'} emptyText="This collection is being refreshed. Explore all jewelry to find your next piece." />
			<div class="rh-gutter rh-explore"><a class="rh-text-link" href={row.href}>Shop all {row.label.toLowerCase()}</a></div>
		</div>
	{/each}

	<div class="rh-watch-section">
		<RjHomeWatches />

		<div class="rh-product-section rh-watch-products">
			<RjBestSellers products={collections.watches.length ? collections.watches : watchPreviews} card={collections.watches.length ? undefined : watchPreviewCard} eyebrow={collections.watches.length ? "A Christmas gift that keeps time" : "The Christmas watch edit · Style preview"} title="Watches, for every moment." headingId="rh-watch-collection-title" />
			<div class="rh-gutter rh-explore"><a class="rh-text-link" href={collections.watches.length ? "/products?search=watch" : "/contact-us"}>{collections.watches.length ? "Shop all watches" : "Enquire about watches"}</a></div>
		</div>
	</div>

	<section class="rh-gift-banner" aria-labelledby="rh-gift-title">
		<picture><source media="(max-width: 639px)" srcset="/ryans-jewels/home/christmas/christmas-proposal-mobile-v5.webp" /><source type="image/avif" srcset="/ryans-jewels/home/christmas/christmas-proposal-v5.avif" /><img src="/ryans-jewels/home/christmas/christmas-proposal-v5.webp" alt="An emerald-cut diamond ring in a gift box beside a Christmas tree and candlelight" width="1920" height="800" loading="lazy" decoding="async" /></picture>
		<div class="rh-gift-copy"><p class="rh-eyebrow">For someone who means everything</p><h2 id="rh-gift-title">The best gifts<br /><em>feel personal.</em></h2><p>For the one on your mind.<br />And the moment under the tree.</p><a class="rh-button" href="/products">Find their piece</a></div>
	</section>

	{#each discoveryRows as row}
		<div class="rh-product-section">
			<RjBestSellers products={collections[row.key]} {loading} eyebrow={row.eyebrow} title={row.title} headingId={'rh-'+row.key+'-title'} emptyText="Discover more pieces from our current collection." />
			<div class="rh-gutter rh-explore"><a class="rh-text-link" href={row.href}>Explore the collection</a></div>
		</div>
	{/each}

	<RjHomeStore />

	<section class="rh-review rh-gutter" aria-labelledby="rh-review-title">
		<p class="rh-eyebrow" id="rh-review-title">A word from our customers</p>
		<figure><blockquote>“Had a fantastic experience purchasing a necklace for my daughter. … Customer service was great.”</blockquote><figcaption>Customer review excerpt <span aria-hidden="true">·</span> <a href="https://www.loc8nearme.com/maryland/salisbury/jewelry-stores/" target="_blank" rel="noopener noreferrer">Read on Loc8NearMe</a></figcaption></figure>
	</section>

	<section class="rh-custom" aria-labelledby="rh-custom-title">
		<header class="rh-gutter rh-section-heading"><p class="rh-eyebrow">A gift only you could give</p><h2 id="rh-custom-title">Have something in mind?</h2><p>A custom ring, a meaningful gift, a piece that's entirely you.<br class="rh-desktop-break" /> Tell us a little about it. We'll take it from there.</p></header>
		<RjEnquiry />
	</section>
	<RjHomeJournal />
	<RjHomeFaq />
	<RjSocial />
</div>

<style>
	.watch-preview-card { display: flex; width: 100%; min-width: 0; flex-direction: column; gap: 10px; color: var(--rh-ink); }
	.watch-preview-photo { position: relative; display: block; width: 100%; aspect-ratio: 1; overflow: hidden; border-radius: 12px; background: transparent; }
	.watch-preview-photo img { display: block; width: 100%; height: 100%; padding: 8%; object-fit: contain; }
	.watch-preview-photo span { position: absolute; top: 12px; left: 12px; padding: 4px 7px; border: 1px solid #e6dcc9; border-radius: 3px; background: #fff; color: #75603a; font-size: 9px; line-height: 1.5; letter-spacing: .06em; text-transform: uppercase; }
	.watch-preview-card h3 { display: -webkit-box; overflow: hidden; height: 3em; margin: 0; font: 400 14px/1.5 var(--font-body, sans-serif); letter-spacing: normal; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
	.watch-preview-card h3 a { color: inherit; text-decoration: none; }
	.watch-preview-card p { margin: 0; color: var(--rh-muted); font-size: 12px; line-height: 1.6; }
	.watch-preview-enquire { display: flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 8px; padding-top: 10px; border-top: 1px solid var(--rh-rule); color: inherit; font-size: 12px; line-height: 1.5; text-decoration: none; }
	.watch-preview-card a:focus-visible { outline: 2px solid #795f33; outline-offset: 4px; }
	.rj-home.rh-home { --rh-gutter: var(--rj-page-gutter, 80px); --rh-section-gap: 80px; display: flex; flex-direction: column; gap: var(--rh-section-gap); padding-bottom: var(--rh-section-gap); --rh-ink: #292f29; --rh-muted: #64675f; --rh-rule: #dedfd8; --rh-card-surface: #fff; background: #fff; color: var(--rh-ink); }
	.rj-home.rh-home > :global(*) { margin-block: 0; padding-block: 0; }
	.rh-home :is(p, h2, figure) { margin: 0; }
	.rh-home a { color: inherit; }
	.rh-gutter { width: calc(100% - var(--rh-gutter) * 2); margin-inline: auto; }
	.rh-section-heading { margin-bottom: 36px; }
	.rh-eyebrow { margin-bottom: 15px !important; color: #65695e; font-size: 12px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	.rj-home.rh-home h2 { color: var(--rh-ink); font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	.rh-home h2 em { font-family: inherit !important; font-weight: 400; }
	.rh-text-link { display: inline-flex; width: fit-content; min-height: 44px; align-items: center; font-size: 14px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px; }
	.rh-button { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; padding: 13px 28px; border: 1px solid #28332c; background: #28332c; color: #fff !important; font-size: 14px; font-weight: 500; text-decoration: none; transition: background-color 180ms, color 180ms; }
	.rh-button:hover { background: #111d16; }
	.rh-home :global(:is(a, button, input, textarea, summary):focus-visible) { outline: 2px solid #795f33; outline-offset: 5px; }
	.rh-assurances { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.rh-assurances a { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 26px; text-decoration: none; font-size: 13px; }
	.rh-assurances a + a { border-left: 1px solid var(--rh-rule); }
	.rh-assurances :global(svg) { flex: 0 0 auto; }
	.has-divider { position: relative; }
	.has-divider::before { content: ''; position: absolute; top: calc(var(--rh-section-gap) * -.5); left: var(--rh-gutter); right: var(--rh-gutter); height: 1px; background: var(--rh-rule); pointer-events: none; }
	.rh-watch-section { --rh-watch-inset: clamp(28px, 3.5vw, 62px); width: calc(100% - var(--rh-gutter) * 2); margin-inline: auto; border: 1px solid var(--rh-rule); border-radius: 12px; background: #fff; }
	.rh-watch-section :global(.rh-watches) { width: 100%; margin: 0; padding: 0; }
	.rh-watch-section :global(.watch-panel) { border-radius: 11px 11px 0 0; }
	.rh-watch-products { padding-block: 40px 32px; }
	.rh-home .rh-watch-section :global(.rj-bestsellers-inner) { padding-inline: var(--rh-watch-inset); }
	.rh-watch-products .rh-explore { width: calc(100% - var(--rh-watch-inset) * 2); }
	.rh-explore { display: flex; justify-content: flex-end; margin-top: 16px; }
	.rh-home :global(.rj-bestsellers) { padding-block: 0; margin: 0; }
	.rh-home :global(.rj-bestsellers-inner) { max-width: none; padding-inline: var(--rh-gutter); --rj-track-start: 0px; --rj-track-end: 0px; --rj-rail-start: 0px; --rj-rail-end: 0px; }
	.rh-home :global(.rj-bestsellers-head) { padding: 0; margin-bottom: 36px; align-items: flex-end; }
	.rh-home :global(.rj-head-eyebrow) { margin-bottom: 15px; color: #65695e; font: 500 12px/1.5 var(--font-body, sans-serif); letter-spacing: .12em; text-transform: uppercase; }
	.rh-home :global(.rj-head-title) { color: var(--rh-ink); font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; white-space: normal; }
	.rh-home :global(.rj-bestsellers-track) { --rj-track-gap: 24px; }
	.rj-home.rh-home :global(.rj-bestsellers .rj-tile--md), .rh-home :global(.rj-bestsellers-skeleton) { width: calc((100% - 96px) / 5); }
	.rh-home :global(.rj-arrow-button), .rh-home :global(.rj-bestsellers-playback) { min-width: 44px; min-height: 44px; }
	.rj-home.rh-home .rh-gift-banner h2 { font-size: clamp(40px, 4vw, 66px); line-height: 1.15; }
	.rh-gift-banner { position: relative; display: flex; min-height: 520px; height: clamp(520px, 41vw, 720px); align-items: center; overflow: hidden; background: #eee9e1; }
	.rh-gift-banner picture, .rh-gift-banner img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
	.rh-gift-banner img { object-fit: cover; object-position: center; }
	.rh-gift-copy { position: relative; width: 45%; margin-left: var(--rh-gutter); padding-block: 48px; }
	.rh-gift-copy > p:not(.rh-eyebrow) { margin: 24px 0 28px; font-size: 16px; line-height: 1.75; }
	.rh-review { text-align: center; }
	.rh-review blockquote { max-width: 870px; margin: 24px auto 26px; font: 400 clamp(23px, 2.2vw, 34px)/1.5 var(--font-heading, Georgia, serif) !important; }
	.rh-review figcaption { color: var(--rh-muted); font-size: 12px; line-height: 1.6; }
	.rh-review figcaption span { margin-inline: 8px; }
	.rh-review figcaption a { text-underline-offset: 4px; }
	.rh-custom { background: #fff; }
	.rh-custom .rh-section-heading > p:last-child { margin-top: 18px; color: var(--rh-muted); font-size: 16px; line-height: 1.7; }
	.rh-home :global(.rj-enq) { padding-block: 0; background: transparent; }
	.rh-home :global(.rj-enq-inner) { display: block; padding-top: 0; border: 0; background: transparent; }
	.rh-home :global(.rj-enq-story) { display: none; }
	.rh-home :global(.rj-enq-story > .rj-enq-eyebrow), .rh-home :global(.rj-enq-story > h2), .rh-home :global(.rj-enq-intro), .rh-home :global(.rj-enq-process), .rh-home :global(.rj-enq-call) { display: none; }
	.rh-home :global(.rj-enq-store) { height: 100%; max-height: 410px; margin: 0; object-fit: cover; }
	.rh-home :global(.rj-enq-form) { padding: 0; gap: 22px; }
	.rh-home :global(.rj-enq-form-head) { display: none; }
	.rh-home :global(.rj-enq-label) { font-size: 14px; }
	.rh-home :global(.rj-enq-input) { min-height: 48px; border-radius: 0; border-color: #d5d8ce; background: #fff; font-size: 16px; }
	.rh-home :global(.rj-enq-submit) { min-height: 48px; border-radius: 0; background: #28332c; color: #fff; font-size: 14px; }
	@media (max-width: 1100px) { .rj-home.rh-home :global(.rj-bestsellers .rj-tile--md), .rh-home :global(.rj-bestsellers-skeleton) { width: calc((100% - 48px) / 3); } }
	@media (max-width: 639px) { .rj-home.rh-home :global(.rj-bestsellers .rj-tile--md), .rh-home :global(.rj-bestsellers-skeleton) { width: calc((100% - 16px) / 2); } .rh-home :global(.rj-bestsellers-track) { --rj-track-gap: 16px; } .rh-home :global(.rj-bestsellers-head) { align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; } .rh-home :global(.rj-bestsellers-controls) { margin-left: auto; } .rh-home :global(.rj-head-title) { font-size: 29px; }    }
	@media (max-width: 1100px) {
		.rj-home.rh-home { --rh-gutter: 32px; }
		.rh-watch-section { --rh-watch-inset: 32px; }
		.rh-assurances a { gap: 8px; font-size: 12px; }
		.rh-gift-copy { width: 48%; }
		.rh-home :global(.rj-enq-inner) { gap: 5%; }
	}

	@media (max-width: 767px) {
		.rh-assurances { grid-template-columns: 1fr; }
		.rh-assurances a { min-height: 28px; font-size: 13px; }
		.rh-assurances a:not(:first-child) { display: none; }
		.rh-home :global(.rj-enq-inner) { grid-template-columns: 1fr; }
		.rh-home :global(.rj-enq-story) { display: none; }
		.rh-home :global(.rj-enq-inner) { padding-top: 0; }
	}
	@media (max-width: 639px) {
		.rj-home.rh-home { --rh-gutter: 24px; }
		.rh-watch-section { --rh-watch-inset: 24px; }
		.rh-section-heading { margin-bottom: 28px; }
		.rh-eyebrow { font-size: 11px; margin-bottom: 12px !important; }
		.rj-home.rh-home h2 { font-size: 29px; }
		.rj-home.rh-home .rh-gift-banner h2 { font-size: 42px; }
		.rh-gift-banner { display: block; min-height: 0; height: auto; }
		.rh-gift-banner picture, .rh-gift-banner img { position: relative; height: 290px; }
		.rh-gift-banner img { object-position: center; }
		.rh-gift-copy { width: auto; margin-inline: var(--rh-gutter); padding-block: 32px 40px; }
		.rh-gift-copy > p:not(.rh-eyebrow) { margin-block: 20px 24px; }
		.rh-review blockquote { font-size: 24px !important; }
		.rh-review figcaption span { margin-inline: 4px; }
		.rh-desktop-break { display: none; }
		.rh-home :global(.rj-enq-form) { gap: 20px; }
	}
	@media (prefers-reduced-motion: reduce) { .rh-button { transition: none; } }
</style>
