<script lang="ts">
	import { ArrowUpRight, Gem, MapPin, MessageCircle } from '@lucide/svelte'
	import RjHero from './RjHero.svelte'
	import RjLoveBanner from './RjLoveBanner.svelte'
	import RjBestSellers from './RjBestSellers.svelte'
	import RjHomeCategories from './RjHomeCategories.svelte'
	import RjEnquiry from './RjEnquiry.svelte'
	import RjHomeFaq from './RjHomeFaq.svelte'
	import RjSocial from './RjSocial.svelte'
	import RjHomeJournal from './RjHomeJournal.svelte'
	import RjHomeShapes from './RjHomeShapes.svelte'
	import RjHomeStore from './RjHomeStore.svelte'
	import { homeCollections } from './home-collections.js'

	let { featuredProducts = [], trendingProducts = [], storefrontProducts = [], loading = false }: {
		featuredProducts?: any[]; trendingProducts?: any[]; storefrontProducts?: any[]; loading?: boolean
		featuredCategories?: any[]; currencyCode?: string; aspectWidth?: string; aspectHeight?: string
	} = $props()
	const collections = $derived(homeCollections(storefrontProducts.length ? storefrontProducts : [...featuredProducts, ...trendingProducts]))
	const categoryRows = [
		{ key: 'rings', label: 'Rings', title: 'Rings, for every chapter.', eyebrow: 'A little promise. A magical Christmas.', href: '/products?categories=engagement' },
		{ key: 'earrings', label: 'Earrings', title: 'Earrings that light up the everyday.', eyebrow: 'A little sparkle for the season', href: '/products?categories=women' },
		{ key: 'pendants', label: 'Pendants', title: 'Pendants with a story to tell.', eyebrow: 'Something meaningful, beautifully given', href: '/products?categories=pendants' }
	] as const
	const discoveryRows = [
		{ key: 'topSelling', title: 'Top sellers. Loved for a reason.', eyebrow: 'The gifts they’re hoping for', href: '/products?sort=popularity%3Adesc' },
		{ key: 'trending', title: 'Trending now. Yours to make personal.', eyebrow: 'This season’s most-wanted pieces', href: '/products?sort=updatedAt%3Adesc' }
	] as const

</script>

<div class="rj-home rh-home rj-editorial-products">
	<div class="rj-hero-wrap"><RjHero /></div>

	<nav class="rh-assurances rh-gutter" aria-label="The Ryan experience">
		<a href="/contact-us"><MapPin size={19} strokeWidth={1.3} aria-hidden="true" /><span>Your jeweler in Salisbury, MD</span></a>
		<a href="#rj-enq"><Gem size={20} strokeWidth={1.3} aria-hidden="true" /><span>A piece that's yours to create</span></a>
		<a href="/services"><MessageCircle size={19} strokeWidth={1.3} aria-hidden="true" /><span>Personal service, from real people</span></a>
	</nav>

	<RjHomeCategories />

	<div class="rh-picks">
		<RjBestSellers products={collections.bestSellers} {loading} eyebrow="The Christmas edit · The most-loved pieces" title="Best sellers. First on your wish list." headingId="rh-picks-title" />
		<div class="rh-gutter rh-explore"><a class="rh-text-link" href="/products">Explore all jewelry</a></div>
	</div>

	<RjLoveBanner />

	<RjHomeShapes />

	<section class="rh-bridal rh-gutter rh-section" aria-labelledby="rh-bridal-title">
		<div class="rh-bridal-image"><picture><source type="image/avif" srcset="/ryans-jewels/home/campaign/oval-halo-hand-v1.avif" /><img src="/ryans-jewels/home/campaign/oval-halo-hand-v1.webp" alt="An oval halo diamond ring worn on the hand" width="1100" height="1375" loading="lazy" decoding="async" /></picture></div>
		<div class="rh-bridal-copy">
			<p class="rh-eyebrow">A very personal yes</p>
			<h2 id="rh-bridal-title">Your forever.<br /><em>Your way.</em></h2>
			<p>It starts with a feeling. Find the shape, the setting, and the little details that tell your story.</p>
			<div class="rh-bridal-actions">
				<a class="rh-button" href="/ring-builder">Create your ring <ArrowUpRight size={17} strokeWidth={1.4} aria-hidden="true" /></a>
				<a class="rh-text-link" href="/products?categories=engagement">Shop engagement rings</a>
			</div>
		</div>
	</section>

	{#each categoryRows as row}
		<div class="rh-product-section">
			<RjBestSellers products={collections[row.key]} {loading} eyebrow={row.eyebrow} title={row.title} headingId={'rh-'+row.key+'-title'} emptyText="This collection is being refreshed. Explore all jewelry to find your next piece." />
			<div class="rh-gutter rh-explore"><a class="rh-text-link" href={row.href}>Shop all {row.label.toLowerCase()}</a></div>
		</div>
	{/each}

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
	.rj-home.rh-home { --rh-gutter: var(--rj-page-gutter, 80px); --rh-ink: #292f29; --rh-muted: #64675f; --rh-rule: #dedfd8; --rh-card-surface: #f5f5f2; background: #fff; color: var(--rh-ink); }
	.rh-home :is(p, h2, figure) { margin: 0; }
	.rh-home a { color: inherit; }
	.rh-gutter { width: calc(100% - var(--rh-gutter) * 2); margin-inline: auto; }
	.rh-section { padding-block: 88px; }
	.rh-section-heading { margin-bottom: 36px; }
	.rh-eyebrow { margin-bottom: 15px !important; color: #65695e; font-size: 12px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	.rj-home.rh-home h2 { color: var(--rh-ink); font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	.rh-home h2 em { font-family: inherit !important; font-weight: 400; }
	.rh-text-link { display: inline-flex; width: fit-content; min-height: 44px; align-items: center; font-size: 14px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px; }
	.rh-button { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; padding: 13px 28px; border: 1px solid #28332c; background: #28332c; color: #fff !important; font-size: 14px; font-weight: 500; text-decoration: none; transition: background-color 180ms, color 180ms; }
	.rh-button:hover { background: #111d16; }
	.rh-home :global(:is(a, button, input, textarea, summary):focus-visible) { outline: 2px solid #795f33; outline-offset: 5px; }
	.rh-assurances { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-block: 24px; border-bottom: 1px solid var(--rh-rule); }
	.rh-assurances a { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 26px; text-decoration: none; font-size: 13px; }
	.rh-assurances a + a { border-left: 1px solid var(--rh-rule); }
	.rh-assurances :global(svg) { flex: 0 0 auto; }
	.rh-picks { padding-bottom: 64px; }
	.rh-product-section { padding-block: 40px 64px; }
	.rh-product-section + .rh-product-section { padding-top: 24px; }
	.rh-explore { display: flex; justify-content: flex-end; margin-top: 16px; }
	.rh-home :global(.rj-bestsellers) { padding-block: 0; margin: 0; }
	.rh-home :global(.rj-bestsellers-inner) { max-width: none; padding-inline: var(--rh-gutter); --rj-track-start: 0px; --rj-track-end: 0px; --rj-rail-start: 0px; --rj-rail-end: 0px; }
	.rh-home :global(.rj-bestsellers-head) { padding: 0; margin-bottom: 36px; align-items: flex-end; }
	.rh-home :global(.rj-head-eyebrow) { margin-bottom: 15px; color: #65695e; font: 500 12px/1.5 var(--font-body, sans-serif); letter-spacing: .12em; text-transform: uppercase; }
	.rh-home :global(.rj-head-title) { color: var(--rh-ink); font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; white-space: normal; }
	.rh-home :global(.rj-bestsellers-track) { --rj-track-gap: 24px; }
	.rj-home.rh-home :global(.rj-bestsellers .rj-tile--md), .rh-home :global(.rj-bestsellers-skeleton) { width: calc((100% - 96px) / 5); }
	.rh-home :global(.rj-arrow-button), .rh-home :global(.rj-bestsellers-playback) { min-width: 44px; min-height: 44px; }
	.rh-bridal { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); align-items: stretch; padding-top: 0; padding-bottom: 56px; gap: 0; }
	.rh-bridal-image { position: relative; min-height: clamp(420px, 29vw, 520px); overflow: hidden; background: #eeeae1; }
	.rh-bridal-image picture { position: absolute; inset: 0; }
	.rh-bridal-image picture, .rh-bridal-image img { display: block; width: 100%; height: 100%; }
	.rh-bridal-image img { object-fit: cover; object-position: center 42%; }
	.rh-bridal-copy { display: flex; min-width: 0; flex-direction: column; align-items: flex-start; justify-content: center; padding: 36px clamp(28px, 3.4vw, 64px); border: 1px solid var(--rh-rule); border-left: 0; background: var(--rj-cream, #faf6ea); }
	.rj-home.rh-home .rh-bridal h2 { color: var(--rj-ink, #404040); font-size: clamp(38px, 3.4vw, 58px); line-height: 1.12; }
	.rh-bridal h2 em { color: #987425; }
	.rj-home.rh-home .rh-gift-banner h2 { font-size: clamp(40px, 4vw, 66px); line-height: 1.15; }
	.rh-bridal-copy > p:not(.rh-eyebrow) { max-width: 460px; margin: 20px 0 26px; color: var(--rj-ink-2, #606060); font-size: 16px; line-height: 1.7; }
	.rh-bridal-actions { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: center; }
	.rh-bridal .rh-button { gap: 16px; border-color: var(--rj-gold, #cca646); background: var(--rj-gold, #cca646); color: #252821 !important; }
	.rh-bridal .rh-button:hover { background: #bd973b; }
	.rh-bridal-copy .rh-text-link { margin: 0; text-decoration-color: #987425; }
	.rh-gift-banner { position: relative; display: flex; min-height: 520px; height: clamp(520px, 41vw, 720px); align-items: center; overflow: hidden; background: #eee9e1; }
	.rh-gift-banner picture, .rh-gift-banner img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
	.rh-gift-banner img { object-fit: cover; object-position: center; }
	.rh-gift-copy { position: relative; width: 45%; margin-left: var(--rh-gutter); padding-block: 48px; }
	.rh-gift-copy > p:not(.rh-eyebrow) { margin: 24px 0 28px; font-size: 16px; line-height: 1.75; }
	.rh-review { padding-block: 56px 70px; border-top: 1px solid var(--rh-rule); text-align: center; }
	.rh-review blockquote { max-width: 870px; margin: 24px auto 26px; font: 400 clamp(23px, 2.2vw, 34px)/1.5 var(--font-heading, Georgia, serif) !important; }
	.rh-review figcaption { color: var(--rh-muted); font-size: 12px; line-height: 1.6; }
	.rh-review figcaption span { margin-inline: 8px; }
	.rh-review figcaption a { text-underline-offset: 4px; }
	.rh-custom { padding-block: 70px; border-block: 1px solid #e5dac6; background: #f6f1e7 url('/ryans-jewels/home/trust-texture.svg') center / 1600px 600px repeat; }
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
		.rh-section { padding-block: 64px; }
		.rh-assurances a { gap: 8px; font-size: 12px; }
		.rh-picks { padding-top: 0; }
		.rh-bridal { padding-top: 0; padding-bottom: 48px; }
		.rh-bridal-copy { padding: 28px; }
		.rh-bridal-image { min-height: 440px; }
		.rh-gift-copy { width: 48%; }
		.rh-home :global(.rj-enq-inner) { gap: 5%; }
	}
	@media (max-width: 767px) {
		.rh-assurances { grid-template-columns: 1fr; padding-block: 18px; }
		.rh-assurances a { min-height: 28px; font-size: 13px; }
		.rh-assurances a:not(:first-child) { display: none; }
		.rh-bridal { grid-template-columns: 1fr; }
		.rh-bridal-image { min-height: 0; height: clamp(300px, 62vw, 420px); }
		.rh-bridal-copy { padding: 32px; border-left: 1px solid var(--rh-rule); border-top: 0; }
		.rh-bridal-copy > p:not(.rh-eyebrow) { max-width: none; }
		.rh-home :global(.rj-enq-inner) { grid-template-columns: 1fr; }
		.rh-home :global(.rj-enq-story) { display: none; }
		.rh-home :global(.rj-enq-inner) { padding-top: 0; }
	}
	@media (max-width: 639px) {
		.rj-home.rh-home { --rh-gutter: 24px; }
		.rh-section { padding-block: 48px; }
		.rh-product-section { padding-block: 24px 40px; }
		.rh-section-heading { margin-bottom: 28px; }
		.rh-eyebrow { font-size: 11px; margin-bottom: 12px !important; }
		.rj-home.rh-home h2 { font-size: 29px; }
		.rh-picks { padding-top: 0; }
		.rh-bridal { padding-top: 0; padding-bottom: 40px; }
		.rh-bridal-copy { padding: 28px 24px; }
		.rj-home.rh-home .rh-bridal h2 { font-size: clamp(36px, 8.5vw, 44px); }
		.rh-bridal-copy > p:not(.rh-eyebrow) { margin-block: 18px 22px; font-size: 15px; }
		.rh-bridal-actions { gap: 8px 20px; }
		.rj-home.rh-home .rh-gift-banner h2 { font-size: 42px; }
		.rh-gift-banner { display: block; min-height: 0; height: auto; }
		.rh-gift-banner picture, .rh-gift-banner img { position: relative; height: 290px; }
		.rh-gift-banner img { object-position: center; }
		.rh-gift-copy { width: auto; margin-inline: var(--rh-gutter); padding-block: 32px 40px; }
		.rh-gift-copy > p:not(.rh-eyebrow) { margin-block: 20px 24px; }
		.rh-review { padding-block: 40px 45px; }
		.rh-review blockquote { font-size: 24px !important; }
		.rh-review figcaption span { margin-inline: 4px; }
		.rh-custom { padding-block: 46px; }
		.rh-desktop-break { display: none; }
		.rh-home :global(.rj-enq-form) { gap: 20px; }
	}
	@media (prefers-reduced-motion: reduce) { .rh-button { transition: none; } }
</style>
