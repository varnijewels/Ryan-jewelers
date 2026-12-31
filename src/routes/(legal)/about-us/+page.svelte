<script lang="ts">
	import { ArrowRight, ArrowUpRight, ChevronRight, MapPin, Phone } from '@lucide/svelte'
	import type { Page } from '$lib/core/types/index.js'
	import { SeoHeader } from '$lib/core/components/index.js'
	import Blocks from '$lib/components/page-blocks/blocks.svelte'
	import RjSocialClip from '$lib/theme/ryans-jewels/RjSocialClip.svelte'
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
		<nav class="about-breadcrumb about-width" aria-label="Breadcrumb">
			<a href="/">Home</a><ChevronRight size={12} strokeWidth={1.4} aria-hidden="true" /><span aria-current="page">About Us</span>
		</nav>

		<header class="about-hero about-width">
			<div class="about-hero-copy">
				<p class="about-eyebrow">The people behind the pieces</p>
				<h1>Jewelry is personal.<br /><em>So are we.</em></h1>
				<p class="about-hero-intro">For the moments you’ll remember, and the pieces you’ll wear every day. We’re Ryan Jewelers, your family-owned jewelry store in Salisbury, Maryland.</p>
				<div class="about-hero-actions">
					<a class="about-button" href="/products">Explore our jewelry <ArrowUpRight size={17} strokeWidth={1.4} aria-hidden="true" /></a>
					<a class="about-link" href="#our-story">Get to know us <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
				</div>
				<div class="about-hero-note"><span class="about-location-mark" aria-hidden="true"><MapPin size={14} strokeWidth={1.3} /></span><p>Fine jewelry. Personal attention.<br /><span>Right here at The Centre at Salisbury.</span></p></div>
			</div>
			<figure class="about-hero-visual">
				<img class="about-hero-ring" src="/ryans-jewels/about/oval-pear-lifestyle-v3.webp" alt="An oval diamond ring with pear-shaped side stones worn on a hand" width="1122" height="1402" fetchpriority="high" decoding="async" />
				<img class="about-hero-earring" src="/ryans-jewels/about/gold-huggie-lifestyle-v3.webp" alt="A close-up of a gold and diamond huggie earring" width="1122" height="1402" decoding="async" />
				<figcaption>For the everyday.<br /><span>And the unforgettable.</span></figcaption>
			</figure>
		</header>

		<nav class="about-index about-width" aria-label="About Ryan Jewelers sections">
			<a href="#our-story"><span><small aria-hidden="true">01</small> Our story</span><ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></a>
			<a href="#our-craft"><span><small aria-hidden="true">02</small> Craft &amp; care</span><ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></a>
			<a href="#made-personal"><span><small aria-hidden="true">03</small> Made personal</span><ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></a>
			<a href="#discover-ryan"><span><small aria-hidden="true">04</small> Visit our store</span><ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></a>
		</nav>

		<section id="our-story" class="about-story about-width" aria-labelledby="about-story-title">
			<figure class="about-story-photo">
				<img src="/ryans-jewels/store/salisbury-storefront-wide-v1.webp" alt="The Ryan Jewelers storefront and jewelry counters at The Centre at Salisbury" width="2400" height="1800" loading="lazy" decoding="async" />
				<figcaption><MapPin size={14} strokeWidth={1.3} aria-hidden="true" /> The Centre at Salisbury, Maryland <span>Our door is open.</span></figcaption>
			</figure>
			<div class="about-story-copy">
				<p class="about-eyebrow">01 / A little about us</p>
				<h2 id="about-story-title">A local store.<br /><em>A personal connection.</em></h2>
				<p>Ryan Jewelers is a family-owned fine jewelry store in Salisbury, Maryland. From engagement rings and wedding bands to custom designs, we bring personal service to the pieces that matter to you.</p>
				<p>Visit our store to compare stones and settings, find a gift, or ask about a piece you already own. You don’t need to have it all figured out before you come in.</p>
				<a class="about-link" href="/contact-us">Start a conversation <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
				<p class="about-story-signoff">Your story. Your style. Your jeweler.</p>
			</div>
		</section>


		<section class="about-approach about-width" aria-labelledby="about-approach-title">
			<header class="about-section-intro">
				<div><p class="about-eyebrow">The Ryan approach</p><h2 id="about-approach-title">The little things<br />make it personal.</h2></div>
				<p>A piece of jewelry can mark a milestone, carry a memory, or simply feel like you. We take time to understand what you’re looking for, then help you explore the details.</p>
			</header>
			<div class="about-principles">
				<article><span class="about-detail-label">A conversation, first</span><h3>Space to ask.</h3><p>Come with a question, a wish list, or no particular plan. Tell us about the person, the occasion, and what matters to you.</p></article>
				<article><span class="about-detail-label">A closer look</span><h3>Details to explore.</h3><p>Compare shapes and settings, look at different metals, and try on a favorite. The small details help you find what feels right.</p></article>
				<article><span class="about-detail-label">Beyond the first wear</span><h3>Care that continues.</h3><p>Ask about cleaning, inspection, or a repair for a piece you already love. Your jewelry story carries on, and we’re here to help.</p></article>
			</div>
		</section>

		<section id="our-craft" class="about-services" aria-labelledby="about-services-title">
			<div class="about-width">
				<header class="about-craft-header">
					<div>
						<p class="about-eyebrow">02 / The work, and the details</p>
						<h2 id="about-services-title">From your first idea<br /><em>to your forever piece.</em></h2>
						<p>Finding it, making it personal, keeping it beautiful. We’re here to help with every part of your jewelry story.</p>
					</div>
					<figure><img src="/ryans-jewels/custom/design-sketch-banner.jpg" alt="A jewelry designer sketching an emerald-cut ring by hand" width="736" height="981" loading="lazy" decoding="async" /><figcaption>A custom piece starts with an idea.</figcaption></figure>
				</header>
				<div class="about-service-list">
					{#each services as service, index}
						<article class="about-service">
							<span class="about-service-number" aria-hidden="true">0{index + 1}</span>
							<h3><a href={service.href}>{service.title}</a></h3>
							<p>{service.text}</p>
							<a class="about-link" href={service.href}>{service.label}<ArrowUpRight size={16} strokeWidth={1.3} aria-hidden="true" /></a>
						</article>
					{/each}
				</div>
			</div>
		</section>


		<section id="made-personal" class="about-personal about-width" aria-labelledby="about-personal-title">
			<div class="about-personal-copy">
				<p class="about-eyebrow">03 / Made around you</p>
				<h2 id="about-personal-title">Your idea.<br />A piece of your own.</h2>
				<p>A sketch, a meaningful detail, a design you’ve been thinking about. You don’t need a finished plan to start a conversation about custom jewelry.</p>
				<ol class="about-personal-steps">
					<li><span aria-hidden="true">01</span><div><h3>Bring your inspiration</h3><p>Share a reference, a story, or a favorite shape. Start with what makes the piece personal to you.</p></div></li>
					<li><span aria-hidden="true">02</span><div><h3>Explore the details</h3><p>Talk through stones, metals, settings, and the little choices that bring your idea together.</p></div></li>
					<li><span aria-hidden="true">03</span><div><h3>Find your next step</h3><p>Discuss the design with our team and ask what’s possible before deciding how to move forward.</p></div></li>
				</ol>
				<a class="about-link" href="/custom">Explore custom design <ArrowUpRight size={16} strokeWidth={1.3} aria-hidden="true" /></a>
			</div>
			<figure class="about-personal-photo" aria-describedby="about-workshop-description">
				<div class="about-personal-video"><RjSocialClip src="/ryans-jewels/custom/design-workshop-banner-v1.mp4" poster="/ryans-jewels/custom/design-workshop-poster-v1.webp" label="Ryan Jewelers workshop video" badge="" /></div>
				<p class="sr-only" id="about-workshop-description">Silent close-up footage of a gold ring being worked on at a jeweler’s bench.</p>
				<figcaption><span>The beauty is in the details.</span><span>One conversation at a time.</span></figcaption>
			</figure>
		</section>

		{#if data?.page?.layouts?.length}<div class="about-blocks about-width"><Blocks layouts={data.page.layouts} /></div>{/if}

		<section id="discover-ryan" class="about-visit about-width" aria-labelledby="about-visit-title">
			<div class="about-visit-photo">
				<img src="/ryans-jewels/store/store-interior.webp" alt="Diamond and jewelry displays inside the Ryan Jewelers store" width="700" height="560" loading="lazy" decoding="async" />
				<p><MapPin size={15} strokeWidth={1.3} aria-hidden="true" /> Salisbury, Maryland</p>
			</div>
			<div class="about-visit-content">
				<p class="about-eyebrow">04 / There’s nothing like trying it on</p>
				<h2 id="about-visit-title">Come in.<br /><em>Make yourself at home.</em></h2>
				<p class="about-visit-intro">Take a closer look, try on a favorite, and talk it through with us. We’d love to help you find your next piece.</p>
				<div class="about-visit-details">
					<address><strong>{ryanContact.location}</strong><span>{ryanContact.address}</span><span>{ryanContact.city}</span></address>
					<a class="about-phone" href={ryanContact.phoneHref}><Phone size={17} strokeWidth={1.3} aria-hidden="true" /><span><small>Talk to our store</small>{ryanContact.phone}</span></a>
				</div>
				<div class="about-visit-actions">
					<a class="about-button" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={17} strokeWidth={1.4} aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span></a>
					<a class="about-link" href="/contact-us">Store details &amp; hours <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
				</div>
				<p class="about-visit-note">Planning a special visit? Give us a call before you come in.</p>
			</div>
		</section>
	</article>
{:else}
	<section class="mt-20"><div class="container mx-auto flex max-w-7xl flex-col px-4 md:px-10"><div class="mx-auto flex max-w-max flex-col items-center py-5 text-center text-3xl font-bold sm:items-start sm:py-10 sm:text-4xl"><h1>About Us</h1><hr class="mt-2.5 w-20 border-t-4 border-zinc-900 opacity-50" /></div><div class="prose-lg prose-p:my-0 prose-li:my-0">{@html data?.page?.content}</div></div></section>
	<Blocks layouts={data?.page?.layouts || []} />
{/if}

<style>
	.rj-about { --about-gutter: var(--rj-page-gutter, 80px); --about-ink: #292f29; --about-muted: #64675f; --about-line: #e2ded3; color: var(--about-ink); background: #fff; font-family: var(--font-body, 'Figtree', sans-serif); }
	.rj-about :is(h1, h2, h3, p, figure) { margin: 0; }
	.rj-about .about-width { width: calc(100% - 2 * var(--about-gutter)); max-width: 1600px; margin-inline: auto; }
	.rj-about a { color: inherit; text-decoration: none; }
	.rj-about a:focus-visible { outline: 2px solid #87672c; outline-offset: 6px; }
	.rj-about p { font-size: 15px; line-height: 1.75; }
	.rj-about .about-eyebrow { color: #87672c; font-size: 12px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	.rj-about h2 { font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.035em; }
	.rj-about :is(h1, h2) em { color: #87672c; font-weight: 400; }
	.rj-about h2 em { font-style: normal; }
	.about-breadcrumb { display: flex; min-height: 50px; align-items: center; gap: 10px; color: var(--about-muted); font-size: 11px; }
	.about-breadcrumb a { display: inline-flex; min-height: 36px; align-items: center; }
	.about-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 48px; padding: 48px 56px; margin-top: 14px; border-radius: 12px; background: #f8f6f0; }
	.about-hero-copy { padding-block: 12px; }
	.about-hero h1 { margin-top: 22px; font: 400 clamp(45px, 4.25vw, 78px)/1.13 var(--font-heading, 'Castoro', Georgia, serif); letter-spacing: -.045em; }
	.rj-about .about-hero-intro { max-width: 43ch; margin-top: 26px; color: var(--about-muted); font-size: 16px; line-height: 1.75; }
	.about-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 26px; margin-top: 30px; }
	.rj-about .about-button { display: inline-flex; min-height: 48px; align-items: center; justify-content: space-between; gap: 26px; padding: 13px 22px; border: 1px solid #28332c; border-radius: 4px; background: #28332c; color: #fff; font-size: 14px; font-weight: 500; line-height: 1.65; transition: background-color 160ms; }
	.rj-about .about-button:hover { border-color: #111d16; background: #111d16; }
	.rj-about .about-button :global(svg) { flex-shrink: 0; }
	.about-link { display: inline-flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 18px; border-bottom: 1px solid #a79f8d; font-size: 14px; line-height: 1.5; transition: color 160ms, border-color 160ms; }
	.about-link :global(svg) { flex-shrink: 0; }
	.about-link:hover { color: #87672c; border-color: #87672c; }
	.about-hero-note { display: flex; gap: 14px; align-items: center; margin-top: 44px; padding-top: 24px; border-top: 1px solid var(--about-line); }
	.about-location-mark { display: grid; width: 28px; height: 28px; flex-shrink: 0; place-items: center; border: 1px solid #b8b89d; border-radius: 50%; color: #87672c; }
	.rj-about .about-hero-note p { font-size: 11px; line-height: 1.8; }
	.about-hero-note p span { color: var(--about-muted); }
	.about-hero-visual { position: relative; min-width: 0; height: 530px; }
	.about-hero-visual img { position: absolute; display: block; object-fit: cover; background: #e2ded3; }
	.about-hero-ring { top: 0; left: 0; width: 78%; height: 475px; border-radius: 8px; object-position: 50% 52%; }
	.about-hero-earring { right: 0; bottom: 0; width: 40%; height: 250px; border: 8px solid #f8f6f0; border-right: 0; border-bottom: 0; border-radius: 8px 0 8px 0; object-position: 50% 48%; }
	.about-hero-visual figcaption { position: absolute; bottom: 0; left: 0; max-width: 54%; color: var(--about-ink); font-size: 11px; line-height: 1.7; }
	.about-hero-visual figcaption span { color: var(--about-muted); }
	.about-index { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; margin-top: 28px; border-bottom: 1px solid var(--about-line); }
	.about-index a { display: flex; min-height: 66px; justify-content: space-between; align-items: center; gap: 16px; padding-block: 15px; color: var(--about-muted); font-size: 14px; }
	.about-index a > span { display: flex; align-items: center; gap: 18px; }
	.about-index small { color: #87672c; font-size: 12px; }
	.about-index a:hover, .rj-about:has(#our-story:target) .about-index a[href="#our-story"], .rj-about:has(#our-craft:target) .about-index a[href="#our-craft"], .rj-about:has(#discover-ryan:target) .about-index a[href="#discover-ryan"] { color: #87672c; }
	.rj-about section[id] { scroll-margin-top: 160px; }
	.about-story { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center; gap: 80px; padding-block: 88px; }
	.about-story-photo img { display: block; width: 100%; height: 480px; border-radius: 8px; object-fit: cover; object-position: 53% 50%; }
	.about-story-photo figcaption { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 14px; color: var(--about-muted); font-size: 11px; line-height: 1.6; }
	.about-story-photo figcaption span { margin-left: auto; }
	.about-story h2 { margin-block: 20px 24px; }
	.about-story-copy > p:not(.about-eyebrow) { color: var(--about-muted); }
	.about-story-copy > p + p { margin-top: 16px; }
	.about-story-copy .about-link { margin-top: 20px; }
	.rj-about .about-story-signoff { margin-top: 30px; padding-top: 22px; border-top: 1px solid var(--about-line); color: #87672c; font-size: 12px; }
	.about-services { padding-block: 64px; background: #293b2d; color: #fff8eb; }
	.about-craft-header { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 80px; }
	.about-services .about-eyebrow { color: #e5d7bc; }
	.about-services h2 { margin-top: 20px; color: #fff8eb; }
	.about-services h2 em { color: #e5d7bc; }
	.about-craft-header > div > p:last-child { max-width: 43ch; margin-top: 24px; color: #eee7d9; font-size: 14px; }
	.about-craft-header img { display: block; width: 100%; height: 260px; border-radius: 8px; object-fit: cover; object-position: 50% 49%; }
	.about-craft-header figcaption { margin-top: 12px; color: #eee7d9; font-size: 11px; line-height: 1.5; }
	.about-service-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; margin-top: 44px; padding-top: 32px; border-top: 1px solid #727861; }
	.about-service { display: flex; min-width: 0; flex-direction: column; align-items: start; }
	.about-service + .about-service { padding-left: 36px; border-left: 1px solid #727861; }
	.about-service-number { margin-bottom: 20px; color: #e5d7bc; font-size: 11px; letter-spacing: .05em; }
	.rj-about .about-service h3 { color: #fff8eb; font: 400 20px/1.3 var(--font-body, 'Figtree', sans-serif); font-family: var(--font-body, 'Figtree', sans-serif) !important; letter-spacing: -.015em; }
	.rj-about .about-service h3 a { display: flex; min-height: 44px; align-items: center; font-family: inherit !important; }
	.about-service h3 a:hover { color: #e5d7bc; }
	.about-service > p { margin-block: 12px 20px; color: #eee7d9; font-size: 14px; line-height: 1.8; }
	.about-service .about-link { gap: 16px; margin-top: auto; border-color: #b8b89d; color: #fff8eb; font-size: 14px; }
	.about-service .about-link:hover { border-color: #fff8eb; }
	.about-services a:focus-visible { outline-color: #e5d7bc; }
	.about-blocks { padding-top: 64px; }
	.about-visit { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); margin-block: 80px; overflow: hidden; border: 1px solid var(--about-line); border-radius: 12px; background: #f8f6f0; }
	.about-visit-photo { position: relative; min-height: 520px; overflow: hidden; background: #293b2d; }
	.about-visit-photo > img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; }
	.about-visit-photo::after { position: absolute; inset: 60% 0 0; content: ''; background: linear-gradient(transparent, rgb(13 23 18 / .84)); pointer-events: none; }
	.rj-about .about-visit-photo > p { position: absolute; z-index: 1; right: 28px; bottom: 26px; left: 28px; display: flex; align-items: center; gap: 9px; color: #fff; font-size: 11px; line-height: 1.5; }
	.about-visit-content { align-self: center; padding: 44px; }
	.about-visit h2 { margin-top: 18px; }
	.rj-about .about-visit-intro { max-width: 48ch; margin-top: 20px; color: var(--about-muted); font-size: 14px; }
	.about-visit-details { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 24px; margin-top: 24px; padding-block: 22px; border-block: 1px solid var(--about-line); }
	.about-visit address { color: var(--about-muted); font-size: 12px; font-style: normal; line-height: 1.8; }
	.about-visit address :is(strong, span) { display: block; }
	.about-visit address strong { margin-bottom: 6px; color: var(--about-ink); font-size: 14px; font-weight: 500; }
	.about-phone { display: inline-flex; min-height: 44px; align-items: start; gap: 10px; font-size: 13px; white-space: nowrap; }
	.about-phone :global(svg) { flex-shrink: 0; margin-top: 3px; color: #87672c; }
	.about-phone span { display: grid; gap: 8px; }
	.about-phone small { color: var(--about-muted); font-size: 11px; }
	.about-phone:hover { color: #87672c; }
	.about-visit-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 24px; }
	.rj-about .about-visit-note { margin-top: 20px; color: var(--about-muted); font-size: 11px; line-height: 1.7; }

	.about-approach { padding-bottom: 80px; }
	.about-section-intro { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 80px; align-items: end; margin-bottom: 32px; }
	.about-section-intro h2 { margin-top: 16px; }
	.about-section-intro > p { max-width: 49ch; color: var(--about-muted); }
	.about-principles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; }
	.about-principles article { padding-top: 24px; border-top: 1px solid var(--about-line); }
	.about-detail-label { color: #87672c; font-size: 12px; line-height: 1.5; }
	.rj-about .about-principles h3, .rj-about .about-personal-steps h3 { margin-top: 12px; font: 400 20px/1.3 var(--font-body, 'Figtree', sans-serif); font-family: var(--font-body, 'Figtree', sans-serif) !important; letter-spacing: -.015em; }
	.about-principles article > p { max-width: 42ch; margin-top: 14px; color: var(--about-muted); font-size: 14px; line-height: 1.8; }
	.about-personal { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 80px; align-items: center; padding-top: 80px; }
	.about-personal h2 { margin-top: 16px; }
	.about-personal-copy > p:not(.about-eyebrow) { max-width: 48ch; margin-top: 20px; color: var(--about-muted); }
	.about-personal-steps { padding: 0; margin: 28px 0 12px; list-style: none; }
	.about-personal-steps li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 14px; padding-block: 20px; border-top: 1px solid var(--about-line); }
	.about-personal-steps li > span { padding-top: 3px; color: #87672c; font-size: 12px; line-height: 1.5; }
	.rj-about .about-personal-steps h3 { margin-top: 0; }
	.about-personal-steps p { max-width: 46ch; margin-top: 8px; color: var(--about-muted); font-size: 14px; line-height: 1.8; }
	.about-personal-photo { padding: 12px; border: 1px solid var(--about-line); border-radius: 12px; background: #f8f6f0; }
	.about-personal-video { position: relative; width: 100%; height: 550px; overflow: hidden; border-radius: 8px; }
	.about-personal-video :global(video), .about-personal-video :global(.clip-poster) { object-position: 42% 50%; }
	.about-personal-photo figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding: 16px 8px 6px; color: var(--about-muted); font-size: 12px; line-height: 1.6; }

	@media (max-width: 1100px) {
		.rj-about { --about-gutter: 32px; }
		.about-hero { padding: 32px; gap: 32px; }
		.about-hero h1 { font-size: clamp(36px, 4.8vw, 50px); }
		.about-hero-visual { height: 460px; }
		.about-hero-ring { height: 410px; }
		.about-hero-earring { height: 220px; }
		.about-hero-actions { gap: 14px 20px; }
		.about-hero-note { margin-top: 28px; }
		.about-story { gap: 40px; padding-block: 64px; }
		.about-story-photo img { height: 440px; }
		.about-craft-header { gap: 40px; }
		.about-service-list { gap: 24px; }
		.about-service + .about-service { padding-left: 24px; }
		.rj-about .about-service h3 { font-size: 18px; }
		.about-visit-content { padding: 32px; }
		.about-visit-details { grid-template-columns: 1fr; gap: 20px; }
		.about-visit { margin-block: 64px; }
		.about-approach { padding-bottom: 64px; }
		.about-section-intro, .about-personal { gap: 40px; }
		.about-principles { gap: 24px; }
		.rj-about .about-principles h3, .rj-about .about-personal-steps h3 { font-size: 18px; }
		.about-personal { padding-top: 64px; }
	}
	@media (max-width: 900px) {
		.about-hero { grid-template-columns: 1fr; gap: 32px; padding: 36px; }
		.about-hero-copy { max-width: 600px; padding: 0; }
		.about-section-intro { grid-template-columns: 1fr; gap: 20px; }
		.about-personal { grid-template-columns: 1fr; gap: 32px; }
		.about-personal-video { height: 420px; }
		.about-hero-intro { max-width: 48ch; }
		.about-hero-note { max-width: 440px; margin-top: 28px; padding-top: 20px; }
		.about-hero-visual { height: 500px; }
		.about-hero-ring { width: 76%; height: 450px; object-position: 50% 53%; }
		.about-hero-earring { width: 35%; height: 270px; object-position: 50% 48%; }
		.about-index { gap: 24px; margin-top: 16px; }
		.about-index a > span { gap: 12px; }
		.about-story { grid-template-columns: 1fr; gap: 32px; }
		.about-story-copy { max-width: 60ch; }
		.about-story-photo img { height: 420px; }
		.about-story h2 { margin-top: 16px; }
		.about-craft-header { grid-template-columns: 1fr 1fr; gap: 32px; }
		.about-service-list { gap: 20px; }
		.about-service + .about-service { padding-left: 20px; }
		.about-service > p { font-size: 13px; }
		.about-service .about-link { gap: 10px; }
		.about-visit { grid-template-columns: 1fr; }
		.about-visit-photo { min-height: 0; height: 350px; }
		.about-visit-content { padding: 36px; }
		.about-visit-details { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
	}
	@media (max-width: 639px) {
		.rj-about { --about-gutter: 24px; }
		.about-hero { gap: 28px; padding: 28px 22px; margin-top: 8px; border-radius: 8px; }
		.about-hero h1 { margin-top: 18px; font-size: clamp(35px, 9vw, 46px); line-height: 1.12; }
		.rj-about .about-eyebrow { font-size: 11px; }
		.rj-about .about-hero-intro { margin-top: 20px; line-height: 1.6; }
		.about-hero-actions { align-items: stretch; flex-direction: column; gap: 12px; margin-top: 24px; }
		.about-hero-actions .about-link { align-self: start; }
		.about-hero-note { margin-top: 22px; padding-top: 20px; }
		.about-hero-visual { height: 350px; }
		.about-hero-ring { width: 80%; height: 305px; }
		.about-hero-earring { width: 43%; height: 182px; border-width: 6px; border-right: 0; border-bottom: 0; }
		.about-hero-visual figcaption { font-size: 10px; line-height: 1.65; }
		.about-index { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 24px; margin-top: 12px; }
		.about-index a { min-height: 70px; gap: 8px; padding-block: 14px; }
		.about-index a > span { align-items: start; flex-direction: column; gap: 6px; }
		.about-index a > :global(svg) { width: 14px; flex-shrink: 0; }
		.about-story { gap: 28px; padding-block: 44px; }
		.about-story-photo img { height: 290px; object-position: 52% 50%; }
		.about-story-photo figcaption { font-size: 10px; }
		.about-story-photo figcaption span { margin-left: 0; }
		.rj-about h2 { font-size: 29px; }
		.about-story h2 { margin-block: 16px 20px; }
		.about-story-copy > p:not(.about-eyebrow) { font-size: 14px; }
		.rj-about .about-story-signoff { margin-top: 24px; padding-top: 20px; font-size: 12px; }
		.about-services { padding-block: 40px; }
		.about-craft-header { grid-template-columns: 1fr; gap: 28px; }
		.about-craft-header h2 { margin-top: 16px; }
		.about-craft-header > div > p:last-child { margin-top: 20px; }
		.about-craft-header img { height: 220px; }
		.about-service-list { grid-template-columns: 1fr; gap: 0; margin-top: 28px; padding-top: 0; }
		.about-service { padding-block: 24px; }
		.about-service + .about-service { padding-left: 0; border-left: 0; border-top: 1px solid #727861; }
		.about-service-number { margin-bottom: 10px; }
		.rj-about .about-service h3 { font-size: 20px; }
		.about-service > p { margin-block: 8px 16px; font-size: 14px; }
		.about-service:last-child { padding-bottom: 0; }
		.about-visit { margin-block: 44px; border-radius: 8px; }
		.about-visit-photo { height: 270px; }
		.rj-about .about-visit-photo > p { left: 22px; right: 22px; bottom: 22px; }
		.about-visit-content { padding: 28px 22px; }
		.about-visit-details { grid-template-columns: 1fr; gap: 20px; }
		.about-visit-actions { align-items: stretch; flex-direction: column; gap: 12px; }
		.about-visit-actions .about-link { align-self: start; }
		.about-visit address { font-size: 13px; }
		.about-phone { font-size: 14px; }
		.about-approach { padding-bottom: 44px; }
		.about-section-intro { margin-bottom: 24px; }
		.about-section-intro > p, .about-personal-copy > p:not(.about-eyebrow) { font-size: 14px; }
		.about-principles { grid-template-columns: 1fr; gap: 24px; }
		.about-principles article { padding-top: 20px; }
		.about-principles article > p { max-width: none; }
		.rj-about .about-principles h3, .rj-about .about-personal-steps h3 { font-size: 20px; }
		.about-personal { padding-top: 44px; }
		.about-personal-steps { margin-top: 24px; }
		.about-personal-photo { padding: 8px; border-radius: 8px; }
		.about-personal-video { height: 330px; border-radius: 4px; }
		.about-personal-photo figcaption { padding: 12px 6px 6px; }
	}
	@media (max-width: 359px) {
		.about-hero { padding-inline: 18px; }
		.about-hero-visual { height: 310px; }
		.about-hero-ring { height: 265px; }
		.about-hero-earring { height: 160px; }
	}
	@media (prefers-reduced-motion: reduce) { .about-link, .about-button { transition: none; } }
</style>
