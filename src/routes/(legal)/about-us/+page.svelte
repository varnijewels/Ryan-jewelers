<script lang="ts">
	import { ArrowRight, ArrowUpRight, ChevronRight, MapPin, Phone } from '@lucide/svelte'
	import type { Page } from '$lib/core/types/index.js'
	import { SeoHeader } from '$lib/core/components/index.js'
	import Blocks from '$lib/components/page-blocks/blocks.svelte'
	import { ryanContact } from '$lib/theme/ryans-jewels/contact-content.js'
	import { ryansSeoText } from '$lib/theme/ryans-jewels/seo.js'

	interface Props { data: { page: Page; theme?: { name: string } } }
	const { data }: Props = $props()
	const isRyans = $derived(data?.theme?.name === 'ryans-jewels')
	const description = 'Meet Ryan Jewelers, a family-owned jewelry store at The Centre at Salisbury, Maryland. Explore fine jewelry, custom designs and jewelry care with our team.'
	// Store background checked against theryanjewelers.com/about-us.htm on 2026-12-07.
	const services = [
		{ title: 'Find your next piece', text: 'Compare diamond shapes, try on a setting, or find a gift. Explore engagement rings, wedding bands, earrings and pendants with a little help from our team.', label: 'Explore our jewelry', href: '/products' },
		{ title: 'Make something personal', text: 'Bring a sketch, a reference or an idea. We’ll talk through the stones, setting and details with you, then work out the next steps together.', label: 'Discover custom design', href: '/custom' },
		{ title: 'Care for what you love', text: 'A broken clasp, a setting that needs attention, or a favorite piece ready for a clean. Ask us about repairs, cleaning, inspection and jewelry appraisals.', label: 'View jewelry services', href: '/services' }
	]
</script>

<SeoHeader
	metaTitle={isRyans ? 'About Ryan Jewelers | Our Story & Salisbury Store' : ryansSeoText(data?.page?.metaTitle, 'About Ryan Jewelers')}
	metaDescription={isRyans ? description : ryansSeoText(data?.page?.metaDescription, description)}
/>

{#if isRyans}
	<article class="rj-about">
		<nav class="about-breadcrumb about-width" aria-label="Breadcrumb"><a href="/">Home</a><ChevronRight size={12} strokeWidth={1.4} aria-hidden="true" /><span aria-current="page">About Us</span></nav>

		<header class="about-masthead about-width">
			<div><p class="rj-about-eyebrow">Ryan Jewelers · Salisbury, Maryland</p><h1>Your jeweler.<br /><em>Here in Salisbury.</em></h1></div>
			<div class="about-intro"><p>We’re a family-owned jewelry store at The Centre at Salisbury. Come in for a new ring, a gift, a custom idea, or a little care for a piece you’ve loved for years.</p><a class="about-link" href="#discover-ryan">Come say hello <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div>
		</header>

		<figure class="about-store-banner about-width">
			<img src="/ryans-jewels/store/salisbury-storefront-wide-v1.webp" alt="The Ryan Jewelers storefront and jewelry counters at The Centre at Salisbury" width="2400" height="1800" fetchpriority="high" decoding="async" />
			<figcaption><span><MapPin size={14} strokeWidth={1.3} aria-hidden="true" />The Centre at Salisbury, Maryland</span><span>A little closer to your jeweler.</span></figcaption>
		</figure>

		<nav class="about-index about-width" aria-label="About Ryan Jewelers sections"><a href="#our-story">Inside Ryan <ArrowUpRight size={13} strokeWidth={1.4} aria-hidden="true" /></a><a href="#our-craft">What we do <ArrowUpRight size={13} strokeWidth={1.4} aria-hidden="true" /></a><a href="#discover-ryan">Visit us <ArrowUpRight size={13} strokeWidth={1.4} aria-hidden="true" /></a></nav>

		<section id="our-story" class="about-story about-width" aria-labelledby="about-story-title">
			<div class="about-story-copy"><p class="rj-about-eyebrow">Across the counter</p><h2 id="about-story-title">Our kind of<br />jewelry store.</h2><p>Ryan Jewelers is a family-owned fine jewelry store in Salisbury, Maryland. From engagement rings and wedding bands to custom designs, we bring personal service to the pieces that matter to you.</p><p>Visit our Salisbury store to compare stones and settings, find a gift, or ask about a piece you already own. You don’t need to have it all figured out before you come in.</p><a class="about-link" href="/contact-us">Meet us in store <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div>
			<figure><img src="/ryans-jewels/store/store-interior.webp" alt="Diamond and jewelry displays inside the Ryan Jewelers store" width="700" height="560" loading="lazy" decoding="async" /><figcaption>Inside Ryan Jewelers <span>Personal service, in person.</span></figcaption></figure>
		</section>

		<section id="our-craft" class="about-services" aria-labelledby="about-services-title">
			<div class="about-services-inner about-width">
				<div class="about-services-intro"><p class="rj-about-eyebrow">The work, and the details</p><h2 id="about-services-title">From a custom idea<br />to everyday care.</h2><figure><img src="/ryans-jewels/custom/design-sketch-banner.jpg" alt="A jewelry designer sketching an emerald-cut ring by hand" width="736" height="981" loading="lazy" decoding="async" /><figcaption>A custom piece starts with an idea.</figcaption></figure></div>
				<div class="about-service-list">{#each services as service, index}<article class="about-service"><span class="about-service-number" aria-hidden="true">0{index + 1}</span><div><h3><a href={service.href}>{service.title}<ArrowUpRight size={20} strokeWidth={1.2} aria-hidden="true" /></a></h3><p>{service.text}</p><a class="about-link" href={service.href}>{service.label}<ArrowRight size={15} strokeWidth={1.3} aria-hidden="true" /></a></div></article>{/each}</div>
			</div>
		</section>

		{#if data?.page?.layouts?.length}<div class="about-blocks about-width"><Blocks layouts={data.page.layouts} /></div>{/if}

		<section id="discover-ryan" class="about-visit about-width" aria-labelledby="about-visit-title">
			<a class="about-visit-photo" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer" aria-label="Get directions to Ryan Jewelers at The Centre at Salisbury (opens in a new tab)"><img src="/ryans-jewels/store/storefront.webp" alt="The entrance to Ryan Jewelers at The Centre at Salisbury" width="816" height="1020" loading="lazy" decoding="async" /><span><MapPin size={16} strokeWidth={1.3} aria-hidden="true" />The Centre at Salisbury<ArrowUpRight size={18} strokeWidth={1.3} aria-hidden="true" /></span></a>
			<div class="about-visit-content">
				<p class="rj-about-eyebrow">Your local jeweler</p><h2 id="about-visit-title">Visit us in Salisbury.</h2><p class="about-visit-intro">Come in, try on a favorite and talk it through with us. We’d love to help you find your next piece.</p>
				<div class="about-visit-details"><address><strong>{ryanContact.location}</strong><span>{ryanContact.address}</span><span>{ryanContact.city}</span></address><a class="about-phone" href={ryanContact.phoneHref}><Phone size={18} strokeWidth={1.3} aria-hidden="true" /><span><small>Talk to our store</small>{ryanContact.phone}</span></a></div>
				<div class="about-visit-actions"><a class="rj-about-button" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span></a><a class="about-link" href="/contact-us">Store details <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div><p class="about-visit-note">Planning a special visit? Give us a call before you come in.</p>
			</div>
		</section>
	</article>
{:else}
	<section class="mt-20"><div class="container mx-auto flex max-w-7xl flex-col px-4 md:px-10"><div class="mx-auto flex max-w-max flex-col items-center py-5 text-center text-3xl font-bold sm:items-start sm:py-10 sm:text-4xl"><h1>About Us</h1><hr class="mt-2.5 w-20 border-t-4 border-zinc-900 opacity-50" /></div><div class="prose-lg prose-p:my-0 prose-li:my-0">{@html data?.page?.content}</div></div></section>
	<Blocks layouts={data?.page?.layouts || []} />
{/if}

<style>
	.rj-about { --about-gutter: 80px; --about-ink: #292f29; --about-muted: #64675f; --about-line: #e2ded3; color: var(--about-ink); background: #fff; font-family: var(--font-body, 'Figtree', sans-serif); }
	.rj-about :is(h1, h2, h3, p, figure) { margin: 0; }
	.rj-about .about-width { width: calc(100% - 2 * var(--about-gutter)); margin-inline: auto; }
	.rj-about :is(a, button):focus-visible { outline: 2px solid #957025; outline-offset: 5px; }
	.rj-about a { color: inherit; text-decoration: none; }
	.rj-about p { font-size: 15px; line-height: 1.8; }
	.rj-about h2 { font: 400 clamp(32px, 3vw, 48px)/1.2 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.025em; }
	.rj-about .rj-about-eyebrow { color: #87672c; font-size: 10px; line-height: 1.6; letter-spacing: .15em; text-transform: uppercase; }
	.about-breadcrumb { display: flex; min-height: 50px; align-items: center; gap: 10px; color: #74766f; font-size: 11px; }
	.about-breadcrumb a { display: flex; min-height: 36px; align-items: center; }
	.about-masthead { display: grid; grid-template-columns: 1.45fr 1fr; align-items: end; gap: 80px; padding-block: 26px 44px; }
	.about-masthead h1 { margin-top: 16px; font: 400 clamp(44px, 4.3vw, 72px)/1.12 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.035em; }
	.about-masthead h1 em { color: #8b6a2b; font: inherit; font-style: normal; }
	.about-intro { justify-self: start; max-width: 400px; padding-bottom: 5px; }
	.about-intro p { color: var(--about-muted); }
	.about-link { display: inline-flex; min-height: 40px; align-items: center; gap: 18px; border-bottom: 1px solid #a79f8d; font-size: 13px; line-height: 1.5; transition: color 160ms, border-color 160ms; }
	.about-link:hover { color: #886728; border-bottom-color: #886728; }
	.about-intro .about-link { margin-top: 18px; }
	.about-store-banner > img { display: block; width: 100%; height: clamp(360px, 34vw, 610px); border-radius: 12px; object-fit: cover; object-position: 50% 52%; background: #eeeae2; }
	.about-store-banner figcaption { display: flex; justify-content: space-between; gap: 20px; padding-block: 16px; color: #77796f; font-size: 11px; line-height: 1.6; }
	.about-store-banner figcaption > span:first-child { display: flex; align-items: center; gap: 8px; }
	.rj-about .about-index { display: flex; width: fit-content; max-width: calc(100% - 2 * var(--about-gutter)); justify-content: center; gap: 6px; margin-top: 6px; padding: 6px; border: 1px solid #e5dfd0; border-radius: 8px; background: #faf8f2; }
	.about-index a { display: inline-flex; min-height: 46px; align-items: center; justify-content: center; gap: 18px; padding: 10px 28px; border-radius: 5px; color: #575c51; font-size: 14px; transition: color 160ms, background-color 160ms; }
	.about-index a:hover, .rj-about:has(#our-story:target) .about-index a[href="#our-story"], .rj-about:has(#our-craft:target) .about-index a[href="#our-craft"], .rj-about:has(#discover-ryan:target) .about-index a[href="#discover-ryan"] { color: #795b25; background: #fff; }
	.rj-about section[id] { scroll-margin-top: 175px; }
	.about-story { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); align-items: center; gap: clamp(48px, 8vw, 140px); padding-block: 96px; }
	.about-story-copy { max-width: 470px; }
	.about-story h2 { margin-block: 16px 24px; }
	.about-story-copy > p:not(.rj-about-eyebrow) { color: var(--about-muted); }
	.about-story-copy > p + p { margin-top: 16px; }
	.about-story .about-link { margin-top: 20px; }
	.about-story figure img { display: block; width: 100%; aspect-ratio: 1.35; border-radius: 12px; object-fit: cover; }
	.about-story figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 20px; padding-top: 14px; color: #62665c; font-size: 11px; line-height: 1.6; }
	.about-story figcaption span { color: #87897f; }
	.about-services { padding-block: 72px; background: #f8f6f0; }
	.about-services-inner { display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); gap: clamp(48px, 9vw, 160px); align-items: start; }
	.about-services h2 { margin-top: 16px; }
	.about-services-intro figure { max-width: 560px; margin-top: 32px; }
	.about-services-intro img { display: block; width: 100%; aspect-ratio: 1.3; object-fit: cover; object-position: 50% 58%; border-radius: 12px; }
	.about-services-intro figcaption { margin-top: 12px; color: #838375; font-size: 11px; line-height: 1.6; }
	.about-service { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 16px; padding-block: 28px; border-bottom: 1px solid #ddd7c9; }
	.about-service-number { padding-top: 8px; color: #9a824e; font-size: 11px; letter-spacing: .04em; }
	.about-service:first-child { padding-top: 0; }
	.about-service h3 { color: #33392e; font: 400 28px/1.3 var(--font-heading, 'Castoro', Georgia, serif); font-family: var(--font-heading, 'Castoro', Georgia, serif) !important; }
	.about-service h3 a { display: flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 18px; font-family: inherit !important; }
	.about-service h3 :global(svg) { flex-shrink: 0; color: #92733a; }
	.about-service h3 a:hover { color: #87672c; }
	.about-service p { max-width: 53ch; margin-top: 10px; color: var(--about-muted); font-size: 14px; }
	.about-service .about-link { margin-top: 9px; border-bottom: 0; color: #725b2e; font-size: 12px; }
	.about-service .about-link:hover { text-decoration: underline; text-underline-offset: 4px; }
	.about-blocks { padding-top: 64px; }
	.about-visit { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); margin-block: 80px; overflow: hidden; border: 1px solid #e5dfd0; border-radius: 12px; background: #fbfaf6; }
	.about-visit-photo { position: relative; display: block; min-height: 460px; overflow: hidden; background: #302b24; }
	.about-visit-photo > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 62%; }
	.about-visit-photo::after { position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, #171911a6); content: ''; pointer-events: none; }
	.about-visit-photo > span { position: absolute; z-index: 1; right: 28px; bottom: 26px; left: 28px; display: flex; align-items: center; gap: 10px; color: #fff; font-size: 12px; line-height: 1.5; }
	.about-visit-photo > span :global(svg:last-child) { margin-left: auto; }
	.about-visit-content { align-self: center; padding: clamp(36px, 4vw, 64px); }
	.about-visit h2 { margin-top: 14px; font-size: clamp(32px, 2.8vw, 44px); }
	.rj-about .about-visit-intro { max-width: 47ch; margin-top: 16px; color: var(--about-muted); font-size: 14px; }
	.about-visit-details { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 22px; margin-top: 28px; padding-block: 24px; border-block: 1px solid #e4dfd3; }
	.about-visit address { color: #62665c; font-size: 13px; font-style: normal; line-height: 1.85; }
	.about-visit address :is(strong, span) { display: block; }
	.about-visit address strong { margin-bottom: 7px; color: #33392e; font-size: 16px; font-weight: 500; }
	.about-phone { display: inline-flex; min-height: 44px; align-items: start; gap: 12px; font-size: 14px; white-space: nowrap; }
	.about-phone :global(svg) { margin-top: 3px; flex-shrink: 0; color: #886a32; }
	.about-phone span { display: grid; gap: 10px; }
	.about-phone small { color: #7b7c6f; font-size: 11px; }
	.about-phone:hover { color: #87672c; }
	.about-visit-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; margin-top: 26px; }
	.rj-about-button { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; gap: 22px; padding: 12px 22px; border: 1px solid #957025; border-radius: 5px; background: #957025; color: #fff !important; font-size: 13px; line-height: 1.5; }
	.rj-about-button:hover { background: #806023; }
	.rj-about .about-visit-note { margin-top: 20px; color: #878374; font-size: 11px; line-height: 1.7; }

	@media (max-width: 1100px) {
		.rj-about { --about-gutter: 32px; }
		.about-masthead { gap: 40px; }
		.about-masthead h1 { font-size: 48px; }
		.about-intro { max-width: 320px; }
		.about-story { gap: 48px; padding-block: 64px; }
		.about-services { padding-block: 56px; }
		.about-services-inner { gap: 48px; }
		.about-services-intro img { aspect-ratio: 1.15; }
		.about-visit { margin-block: 64px; }
		.about-visit-content { padding: 32px; }
		.about-visit-details { grid-template-columns: 1fr; gap: 18px; }
		.rj-about section[id] { scroll-margin-top: 230px; }
	}
	@media (max-width: 760px) {
		.about-masthead { grid-template-columns: 1fr; gap: 22px; padding-block: 20px 32px; }
		.about-masthead h1 { font-size: clamp(40px, 7.6vw, 55px); }
		.about-intro { justify-self: start; max-width: 48ch; }
		.about-intro .about-link { margin-top: 10px; }
		.about-store-banner > img { height: 360px; object-position: 55% 52%; }
		.about-store-banner figcaption > span:last-child { display: none; }
		.about-index a { gap: 14px; padding-inline: 20px; }
		.about-story { grid-template-columns: 1fr; gap: 30px; }
		.about-story-copy { max-width: 58ch; }
		.about-services-inner { grid-template-columns: 1fr; gap: 32px; }
		.about-services-intro figure { max-width: none; margin-top: 24px; }
		.about-services-intro img { max-height: 420px; aspect-ratio: 1.4; }
		.about-service p { max-width: none; }
		.about-visit { grid-template-columns: 1fr; }
		.about-visit-photo { min-height: 0; height: 300px; }
		.about-visit-details { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
	}
	@media (max-width: 480px) {
		.rj-about { --about-gutter: 20px; }
		.about-breadcrumb { min-height: 44px; }
		.about-masthead h1 { font-size: clamp(36px, 9.2vw, 44px); }
		.about-masthead .rj-about-eyebrow { font-size: 9px; letter-spacing: .12em; }
		.about-intro p { font-size: 14px; }
		.about-store-banner > img { height: 300px; object-position: 58% 52%; }
		.about-store-banner figcaption { padding-block: 12px; font-size: 10px; }
		.rj-about .about-index { gap: 2px; }
		.about-index a { min-height: 44px; padding: 10px 12px; font-size: 13px; }
		.about-index a :global(svg) { display: none; }
		.about-story { padding-block: 48px; }
		.about-story-copy > p:not(.rj-about-eyebrow) { font-size: 14px; }
		.about-story figure img { aspect-ratio: 1.2; }
		.about-services { padding-block: 44px; }
		.about-services-intro img { aspect-ratio: 1.45; }
		.about-service { grid-template-columns: 22px minmax(0, 1fr); gap: 12px; padding-block: 24px; }
		.about-service h3 { font-size: 24px; }
		.about-visit { margin-block: 44px; }
		.about-visit-photo { height: 260px; }
		.about-visit-content { padding: 28px 22px; }
		.about-visit-details { grid-template-columns: 1fr; gap: 18px; margin-top: 22px; }
		.about-visit address { font-size: 13px; }
		.about-visit address strong { font-size: 16px; }
		.about-visit-actions { gap: 12px 20px; margin-top: 24px; }
		.rj-about-button { gap: 14px; padding-inline: 16px; font-size: 12px; }
	}
	@media (prefers-reduced-motion: reduce) { .about-link, .about-index a { transition: none; } }
</style>
