<script lang="ts">
	import { ArrowRight, ArrowUpRight, MapPin } from '@lucide/svelte'
	import RjEnquiry from './RjEnquiry.svelte'
	import RjSocialClip from './RjSocialClip.svelte'
	import { diamondBuilderHref } from './mega-menu-data.js'
	import { catalogNavigation } from './catalog-navigation.js'
	import { ryanContact } from './contact-content.js'

	const categoryImages: Record<string, string> = {
		Rings: 'rings-model-detail-v2.webp',
		Earrings: 'earrings-model-detail-v2.webp',
		Pendants: 'pendants-model-detail-v2.webp',
		Bracelets: 'bracelets-model-detail-v2.webp',
		Necklaces: 'necklaces-model-detail-v2.webp'
	}
	const jewelryCategories = catalogNavigation.map((category) => ({ ...category, image: '/ryans-jewels/custom/categories/' + categoryImages[category.name] }))
</script>

<div class="rj-custom">
	<section class="custom-hero" aria-labelledby="custom-title">
		<div class="custom-hero-media"><RjSocialClip src="/ryans-jewels/custom/design-workshop-banner-v1.mp4" poster="/ryans-jewels/custom/design-workshop-poster-v1.webp" label="Custom jewelry workshop video" badge="" /></div>
		<div class="hero-copy">
			<p class="eyebrow">Your vision. Our craft.</p>
			<h1 id="custom-title">Create with <em>Ryan.</em></h1>
			<p>A ring for your forever. A gift with a little more meaning. Let's create something that could only be yours.</p>
			<div class="actions"><a class="button" href="/ring-builder">Design your ring <ArrowUpRight size={17} aria-hidden="true" /></a><a class="text-link" href="#rj-enq">Create a custom piece <ArrowRight size={17} aria-hidden="true" /></a></div>
		</div>
	</section>

	<nav class="custom-nav" aria-label="Explore custom jewelry">
		<a href="#your-design">Find your starting point</a><span aria-hidden="true"></span><a href="#ring-styles">Explore jewelry</a><span aria-hidden="true"></span><a href="#beyond-rings">Beyond the ring</a><span aria-hidden="true"></span><a href="#rj-enq">Talk to your jeweler</a>
	</nav>

	<section class="starting-point page-gutter" id="your-design" aria-labelledby="starting-title">
		<header class="section-heading editorial-heading"><p class="eyebrow">Made with you</p><h2 id="starting-title">An idea. A conversation.<br />A piece of your own.</h2><p>Bring a sketch, a favorite detail or a piece you've been thinking about.<br class="desktop-break" /> We'll work through the stones, setting and finish together.</p></header>
		<div class="design-grid">
			<article class="design-card">
				<a class="design-image" href="/ring-builder" aria-label="Explore the Ryan Ring Studio"><img src="/ryans-jewels/custom/loose-diamonds-scattered-v1.webp" alt="Loose diamonds scattered on a jeweler's sorting paper beside fine tweezers" width="1600" height="800" loading="lazy" /></a>
				<div class="design-copy"><p class="eyebrow">The Ryan Ring Studio</p><h3>Start with a diamond.</h3><p>Choose the shape, setting and metal that feel right for you. Explore the options in our Ring Studio.</p><a class="text-link" href="/ring-builder">Build your ring <ArrowUpRight size={17} aria-hidden="true" /></a><nav class="diamond-origins" aria-label="Choose your diamond origin"><a href={diamondBuilderHref('lab-grown')}>Lab-grown diamond <ArrowUpRight size={14} aria-hidden="true" /></a><span aria-hidden="true"></span><a href={diamondBuilderHref('natural')}>Natural diamond <ArrowUpRight size={14} aria-hidden="true" /></a></nav></div>
			</article>
			<article class="design-card">
				<a class="design-image personal-image" href="/ring-builder" aria-label="Create your own ring in the Ring Studio"><img src="/ryans-jewels/home/campaign/oval-halo-hand-v1.webp" alt="Oval halo diamond ring worn on a hand resting on natural linen" width="1100" height="1375" loading="lazy" /></a>
				<div class="design-copy"><p class="eyebrow">An idea, made personal</p><h3>Start with your story.</h3><p>A sketch, a favorite detail, a special occasion. Share your inspiration and explore the possibilities with us.</p><a class="text-link" href="/ring-builder">Create from scratch <ArrowUpRight size={17} aria-hidden="true" /></a></div>
			</article>
		</div>
	</section>

	<section class="ring-styles page-gutter" id="ring-styles" aria-labelledby="styles-title">
		<header class="section-heading editorial-heading"><p class="eyebrow">The jewelry collection</p><h2 id="styles-title">Start with a piece you love.</h2><p>Explore our collections, then talk to us about making a piece your own.</p></header>
		<div class="style-grid">
			{#each jewelryCategories as style}
				<a class="style-card" data-category={style.name} href={style.href} aria-label="Explore {style.name.toLowerCase()}"><div class="style-image"><img src={style.image} alt={style.name} width="480" height="480" loading="lazy" /></div><div class="style-caption"><h3>{style.name}</h3></div></a>
			{/each}
		</div>
		<div class="style-more"><a class="text-link" href="/products">Explore all jewelry <ArrowUpRight size={17} aria-hidden="true" /></a></div>
	</section>

	<section class="beyond-rings page-gutter" id="beyond-rings" aria-labelledby="beyond-title">
		<header class="section-heading centered"><p class="eyebrow">For every chapter</p><h2 id="beyond-title">A little more <em>personal.</em></h2><p>From the everyday to the once in a lifetime, find inspiration for your next piece.</p></header>
		<div class="inspiration-grid">
			<article class="inspiration-card"><a class="inspiration-image" href="/products?categories=engagement&search=Wedding+Bands" aria-label="Explore wedding bands"><img src="/ryans-jewels/home/campaign/split-shank-eternity-v2.webp" alt="Diamond engagement ring paired with an eternity band, worn together" width="1672" height="941" loading="lazy" /></a><div class="inspiration-copy"><h3>Made for your forever.</h3><p>Find the band that belongs beside your ring.</p><a class="text-link" href="/products?categories=engagement&search=Wedding+Bands">Explore wedding bands <ArrowUpRight size={17} aria-hidden="true" /></a></div></article>
			<article class="inspiration-card"><a class="inspiration-image pendant-image" href="/products?categories=pendants" aria-label="Explore pendants"><img src="/ryans-jewels/home/campaign/signature-pendant-natural-v3.webp" alt="Gold diamond pendant displayed on a cream necklace stand" width="1991" height="790" loading="lazy" /></a><div class="inspiration-copy"><h3>A piece of your story.</h3><p>A meaningful pendant. A gift they'll keep close.</p><a class="text-link" href="/products?categories=pendants">Explore pendants <ArrowUpRight size={17} aria-hidden="true" /></a></div></article>
		</div>
	</section>

	<div class="custom-enquiry"><RjEnquiry /></div>

	<aside class="visit-strip page-gutter" aria-label="Visit Ryan Jewelers">
		<MapPin size={25} strokeWidth={1.2} aria-hidden="true" /><div><h2>Let's create something together.</h2><p>Visit your Ryan jeweler at {ryanContact.location} in Salisbury.</p></div><a class="text-link" href="/contact-us">Plan your visit <ArrowRight size={18} aria-hidden="true" /></a>
	</aside>
</div>

<style>
	.design-copy { pointer-events: none; }
	.design-copy a { pointer-events: auto; }
	.diamond-origins { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 22px; }
	.diamond-origins a { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: 9px; padding-block: 4px; border-bottom: 1px solid #a89a83; font-size: 12px; }
	.diamond-origins > span { width: 1px; height: 16px; background: #d9ccba; }
	.rj-custom { --custom-gutter: var(--rj-page-gutter, 80px); color: var(--rj-ink, #404040); background: white; }
	.page-gutter { padding-inline: var(--custom-gutter); }
	.custom-hero, .design-image, .inspiration-image { border-radius: 12px; }
	.rj-custom :is(h1, h2, h3, p) { margin: 0; }
	.rj-custom :is(section, aside)[id] { scroll-margin-top: 125px; }
	.rj-custom a { color: inherit; text-decoration: none; }
	.rj-custom a:focus-visible { outline: 2px solid var(--rj-ink, #404040); outline-offset: 5px; }
	.rj-custom .eyebrow { margin-bottom: 14px; color: #8a6928; font-size: 11px; font-weight: 500; letter-spacing: .16em; text-transform: uppercase; }
	h1 em, h2 em { font-weight: 400; }
	.custom-hero { position: relative; display: flex; align-items: center; min-height: 800px; background: #292824; overflow: hidden; isolation: isolate; }
	.custom-hero-media { position: absolute; inset: 0; }
	.custom-hero-media :global(button) { right: 24px; bottom: 24px; }
	.custom-hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgb(15 16 15 / 25%), rgb(15 16 15 / 50%) 45%, rgb(15 16 15 / 65%)); pointer-events: none; }
	.custom-hero-media :global(video) { object-position: center; }
	.hero-copy { position: relative; z-index: 1; width: 100%; max-width: 950px; margin: auto; padding: 65px var(--custom-gutter); color: #fff; text-align: center; }
	.hero-copy .eyebrow { color: #f3ddb0; }
	.hero-copy a:focus-visible { outline-color: #fff; }
	.hero-copy .text-link:hover { color: #f3ddb0; }
	.hero-copy h1 { color: #fff; font-size: clamp(48px, 4.7vw, 86px); font-weight: 400; line-height: 1.1; letter-spacing: -.035em; }
	.hero-copy h1 em { color: #fff; font-family: 'Inria Serif', Georgia, serif !important; font-style: normal; font-weight: 400; }
	.hero-copy > p:not(.eyebrow) { max-width: 480px; margin: 25px auto 0; color: #f6f4ef; font-size: 16px; line-height: 1.75; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 22px; margin-top: 30px; }
	.button { display: inline-flex; align-items: center; justify-content: center; gap: 20px; min-height: 49px; padding: 14px 24px; background: var(--rj-gold, #cca646); color: #252821 !important; font-size: 14px; font-weight: 500; transition: background-color 180ms; }
	.button:hover { background: #bd973b; }
	.text-link { display: inline-flex; align-items: center; gap: 14px; width: fit-content; padding-bottom: 4px; border-bottom: 1px solid currentColor; font-size: 14px; line-height: 1.5; transition: color 180ms; }
	.text-link:hover { color: #8a6928; }
	.custom-nav { display: flex; align-items: center; justify-content: center; gap: 35px; padding: 24px var(--custom-gutter); border-bottom: 1px solid var(--rj-rule, #e1d6be); }
	.custom-nav a { font-size: 13px; white-space: nowrap; }
	.custom-nav a:hover { text-decoration: underline; text-underline-offset: 5px; }
	.custom-nav > span { width: 1px; height: 15px; background: var(--rj-rule, #e1d6be); }
	.starting-point { padding-block: 65px 60px; }
	.section-heading { display: flex; justify-content: space-between; align-items: end; gap: 25px; margin-bottom: 30px; }
	.section-heading.centered { display: block; text-align: center; margin-bottom: 34px; }
	.section-heading.editorial-heading { display: block; max-width: 780px; }
	.section-heading h2 { font-size: clamp(30px, 2.7vw, 46px); font-weight: 400; line-height: 1.2; letter-spacing: -.025em; }
	.section-heading > p:not(.eyebrow) { margin: 17px auto 0; color: var(--rj-ink-2, #606060); font-size: 15px; line-height: 1.75; }
	.design-grid, .inspiration-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
	.design-card, .inspiration-card { position: relative; display: grid; align-items: end; min-width: 0; min-height: clamp(540px, 36vw, 640px); overflow: hidden; border-radius: 12px; background: #f8f6f1; }
	.design-card::after, .inspiration-card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 25%, rgb(248 246 241 / 10%) 43%, rgb(248 246 241 / 94%) 72%, #f8f6f1 100%); pointer-events: none; }
	.inspiration-card::after { background: linear-gradient(180deg, transparent 45%, rgb(248 246 241 / 15%) 58%, rgb(248 246 241 / 94%) 78%, #f8f6f1 100%); }
	.design-card:focus-within, .inspiration-card:focus-within { outline: 2px solid var(--rj-ink, #404040); outline-offset: 4px; }
	.design-image, .inspiration-image { position: absolute; inset: 0; display: block; height: 100%; overflow: hidden; background: #f0efed; }
	.design-image img, .inspiration-image img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 400ms; }
	.personal-image img { object-position: center 46%; }
	.design-image:hover img, .inspiration-image:hover img { transform: scale(1.025); }
	.design-copy, .inspiration-copy { position: relative; z-index: 1; padding: 34px 36px; text-align: left; }
	.design-copy .eyebrow { font-size: 10px; margin-bottom: 10px; }
	.design-copy h3, .inspiration-copy h3 { font-family: 'Castoro', serif !important; font-size: clamp(27px, 2.1vw, 35px); line-height: 1.25; font-weight: 400; }
	.design-copy > p:not(.eyebrow), .inspiration-copy p { max-width: 440px; margin: 13px 0 19px; color: var(--rj-ink-2, #606060); font-size: 14px; line-height: 1.75; }
	.ring-styles { padding-block: 14px 60px; }
	.style-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 22px; }
	.style-card { display: block; text-align: center; }
	.style-image { aspect-ratio: 1; border: 1px solid #e8e5dd; border-radius: 12px; background: var(--rj-season-surface, #f5f5f2); overflow: hidden; transition: border-color 200ms, box-shadow 200ms; }
	.style-image img { display: block; width: 100%; height: 100%; object-fit: cover; transform: scale(var(--style-zoom)); transform-origin: var(--style-origin); transition: transform 300ms; }
	.style-card[data-category='Rings'] { --style-zoom: 3.2; --style-origin: 27% 71%; }
	.style-card[data-category='Earrings'] { --style-zoom: 3; --style-origin: 47% 47%; }
	.style-card[data-category='Pendants'] { --style-zoom: 3; --style-origin: 52% 77%; }
	.style-card[data-category='Bracelets'] { --style-zoom: 2.1; --style-origin: 52% 47%; }
	.style-card[data-category='Necklaces'] { --style-zoom: 1.75; --style-origin: 50% 61%; }
	.style-card:hover img { transform: scale(calc(var(--style-zoom) + .04)); }
	.style-card:is(:hover, :focus-visible) .style-image { border-color: #c9af78; box-shadow: 0 8px 24px rgb(64 52 28 / 6%); }
	.style-card:is(:hover, :focus-visible) h3 { color: #8a6928; }
	.style-caption { margin-top: 18px; }
	.style-caption h3 { font-size: 17px; font-weight: 400; line-height: 1.5; transition: color 200ms; }
	.style-more { display: flex; justify-content: flex-start; margin-top: 30px; }
	.beyond-rings { padding-block: 44px 60px; background: #faf8f3; }
	.inspiration-card:first-child .inspiration-image img { object-position: 75% center; }
	.pendant-image img { object-position: 17% center; }
	.custom-enquiry { padding-top: 25px; }
	.custom-enquiry :global(.rj-enq) { padding: 30px var(--custom-gutter) 60px; }
	.custom-enquiry :global(.rj-enq-inner) { max-width: none; border-top: 0; padding-top: 25px; gap: clamp(35px, 6vw, 100px); }
	.custom-enquiry :global(.rj-enq h2) { font-size: clamp(32px, 2.7vw, 46px); }
	.custom-enquiry :global(.rj-enq-intro) { font-size: 14px; }
	.custom-enquiry :global(.rj-enq-store) { height: 180px; }
	.custom-enquiry :global(.rj-enq-submit) { color: #252821; }
	.visit-strip { display: flex; align-items: center; justify-content: center; gap: 22px; padding-block: 31px; background: var(--rj-cream, #faf6ea); border-block: 1px solid var(--rj-rule, #e1d6be); }
	.visit-strip h2 { font-size: 24px; line-height: 1.3; font-weight: 400; }
	.visit-strip p { margin-top: 6px; font-size: 13px; color: var(--rj-ink-2, #606060); }
	.visit-strip .text-link { margin-left: 50px; white-space: nowrap; }
	@media (max-width: 1199px) {
		.rj-custom { --custom-gutter: 32px; }
		.hero-copy > p:not(.eyebrow) { font-size: 15px; }
		.actions { gap: 18px; }
		.custom-nav { gap: 22px; }
		.style-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 16px; }
	}
	@media (max-width: 767px) {
		.rj-custom { --custom-gutter: 24px; }
		.hero-copy { padding: 50px 24px; }
		.hero-copy h1 { font-size: 44px; }
		.hero-copy > p:not(.eyebrow) { margin-top: 18px; }
		.actions { margin-top: 24px; }
		.custom-nav { flex-wrap: wrap; gap: 14px 24px; padding-block: 20px; }
		.custom-nav a { font-size: 12px; }
		.custom-nav > span { display: none; }
		.starting-point { padding-block: 40px; }
		.section-heading, .section-heading.centered { margin-bottom: 26px; }
		.section-heading { align-items: start; flex-direction: column; gap: 18px; }
		.section-heading h2 { font-size: 32px; }
		.section-heading > p:not(.eyebrow) { font-size: 14px; }
		.desktop-break { display: none; }
		.design-grid, .inspiration-grid { grid-template-columns: 1fr; gap: 27px; }
		.design-card, .inspiration-card { min-height: 540px; }
		.design-copy, .inspiration-copy { padding: 28px 24px; }
		.ring-styles { padding-block: 4px 40px; }
		.style-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 15px; }
		.style-caption { margin-top: 14px; }
		.style-caption h3 { font-size: 14px; }
		.beyond-rings { padding-block: 36px 40px; }
		.custom-enquiry { padding-top: 0; }
		.custom-enquiry :global(.rj-enq) { padding-block: 40px; }
		.custom-enquiry :global(.rj-enq-inner) { padding-top: 0; }
		.visit-strip { flex-wrap: wrap; justify-content: flex-start; gap: 16px; padding-block: 27px; }
		.visit-strip > div { flex: 1; }
		.visit-strip h2 { font-size: 23px; }
		.visit-strip p { line-height: 1.7; }
		.visit-strip .text-link { margin-left: 41px; }
	}
	@media (prefers-reduced-motion: reduce) { .rj-custom a, .rj-custom img, .style-image, .style-caption h3 { transition: none; } }
</style>
