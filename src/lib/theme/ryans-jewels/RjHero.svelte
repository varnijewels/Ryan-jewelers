<script lang="ts">
	import { onMount } from 'svelte'
	import { Pause, Play } from '@lucide/svelte'
	import { snowfallEnabled } from './snowfall.js'
	import * as Carousel from '$lib/components/ui/carousel'
	import type { CarouselAPI } from '$lib/components/ui/carousel/context.js'

	const slides = [
		{ label: 'Christmas gifts', image: 'christmas-gifting-white-gold-v2.webp', mobile: 'christmas-gifting-white-gold-mobile-v2.webp', alt: 'Diamond earrings in a white gift box with gold Christmas ribbons and evergreen branches', eyebrow: 'The Christmas gift edit', title: 'Make their Christmas.', accent: 'Make it personal.', description: 'A little sparkle. A whole lot of meaning. Find a gift they’ll love this Christmas, and for all the years after.', primary: 'Shop Christmas gifts', href: '/products', secondary: 'Explore engagement rings', secondaryHref: '/products?categories=engagement', caption: 'Little treasures. Beautifully given.' },
		{ label: 'Rings', image: 'christmas-ring-white-gold-v3.webp', mobile: 'christmas-ring-white-gold-mobile-v3.webp', alt: 'An emerald-cut three-stone gold diamond ring in a white Christmas ring box with gold ribbon', eyebrow: 'For your Christmas yes', title: 'A season for yes.', accent: 'A lifetime of love.', description: 'Make this Christmas the start of your forever. Discover diamond rings with the little details that make your story yours.', primary: 'Shop engagement rings', href: '/products?categories=engagement', secondary: 'Create your ring', secondaryHref: '/ring-builder', caption: 'A promise worth keeping.' },
		{ label: 'Pendants', image: 'christmas-pendant-white-gold-v1.webp', mobile: 'christmas-pendant-white-gold-mobile-v1.webp', alt: 'A gold leaf diamond pendant on a white gift envelope with gold Christmas ribbon', eyebrow: 'Something meaningful, beautifully given', title: 'A little gold.', accent: 'A lot of meaning.', description: 'For your favorite person, and the little moments you share. Find a pendant they’ll reach for long after the holidays.', primary: 'Shop pendants', href: '/products?categories=pendants', secondary: 'Explore all gifts', secondaryHref: '/products', caption: 'Small gift. Lasting feeling.' },
		{ label: 'Holiday collection', holiday: true, image: 'red-velvet-edit-v2/desktop.webp', mobile: 'red-velvet-edit-v2/mobile.webp', tablet: 'red-velvet-edit-v2/tablet.webp', compact: 'red-velvet-edit-v2/compact.webp', smallTablet: 'red-velvet-edit-v2/small-tablet.webp', smallMobile: 'red-velvet-edit-v2/small-mobile.webp', alt: 'Ryan diamond rings, halo earrings and a gold leaf pendant arranged on rich red velvet for Christmas', eyebrow: 'The Christmas gift edit', title: 'Gifts to remember.', accent: 'Moments to treasure.', description: 'Thoughtful gifts. Unforgettable moments.', primary: 'Shop rings', href: '/products?categories=engagement', secondary: 'Shop earrings', secondaryHref: '/products?categories=women', caption: 'Little treasures. Beautifully given.' }
	]
	const imageRoot = '/ryans-jewels/home/christmas/'
	const firstMobileSrcset = `${imageRoot}${slides[0].mobile.replace('.webp', '-480.avif')} 480w, ${imageRoot}${slides[0].mobile.replace('.webp', '-768-q55.avif')} 768w, ${imageRoot}${slides[0].mobile.replace('.webp', '.avif')} 960w`
	let api = $state<CarouselAPI>()
	let activeIndex = $state(0), paused = $state(true), hovered = $state(false), focused = $state(false), hidden = $state(false), touching = $state(false), reducedMotion = $state(false), visible = $state(true)

	onMount(() => {
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
		const updatePreference = () => { reducedMotion = preference.matches; if (preference.matches) paused = true }
		const updateVisibility = () => hidden = document.hidden
		updatePreference(); updateVisibility()
		paused = preference.matches || window.matchMedia('(max-width: 639px), (pointer: coarse)').matches
		preference.addEventListener('change', updatePreference)
		document.addEventListener('visibilitychange', updateVisibility)
		const hero = document.getElementById('ryans-home-hero')
		const observer = globalThis.IntersectionObserver ? new IntersectionObserver(entries => visible = entries.some(entry => entry.isIntersecting)) : null
		if (hero) observer?.observe(hero)
		return () => { observer?.disconnect(); preference.removeEventListener('change', updatePreference); document.removeEventListener('visibilitychange', updateVisibility) }
	})
	$effect(() => {
		const carousel = api
		if (!carousel) return
		const select = () => activeIndex = carousel.selectedScrollSnap()
		select(); carousel.on('select', select); carousel.on('reInit', select)
		return () => { carousel.off('select', select); carousel.off('reInit', select) }
	})
	$effect(() => {
		if (!api || paused || hovered || focused || hidden || touching || !visible) return
		const timer = window.setInterval(() => api?.scrollNext(reducedMotion), 3500)
		return () => window.clearInterval(timer)
	})
	function navigate(event: KeyboardEvent) {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
		event.preventDefault()
		if (event.key === 'ArrowLeft') api?.scrollPrev(true)
		else api?.scrollNext(true)
	}
</script>

<svelte:head>
	<link rel="preload" as="image" type="image/avif" media="(min-width: 640px)" href={imageRoot + slides[0].image.replace('.webp', '.avif')} fetchpriority="high" />
	<link rel="preload" as="image" type="image/avif" media="(max-width: 639px)" href={imageRoot + slides[0].mobile.replace('.webp', '.avif')} imagesrcset={firstMobileSrcset} imagesizes="100vw" fetchpriority="high" />
</svelte:head>

<Carousel.Root
	id="ryans-home-hero"
	class={slides[activeIndex]?.holiday ? "rj-hero rh-hero is-holiday-active" : "rj-hero rh-hero"} opts={{ loop: true, align: 'start' }} setApi={(value) => api = value}
	data-testid="hero-section" aria-label="Featured Christmas jewelry" aria-describedby="rh-hero-instructions" tabindex="0" onkeydown={navigate}
	onpointerover={(event: PointerEvent) => { if (event.pointerType !== 'touch') hovered = !(event.target instanceof Element && event.target.closest('.rh-hero-motion-toggle')) }} onpointerleave={() => hovered = false}
	onfocusin={() => focused = true} onfocusout={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focused = false }}
	ontouchstart={() => touching = true} ontouchend={() => touching = false} ontouchcancel={() => touching = false}
>
	<p id="rh-hero-instructions" class="sr-only">Use the left and right arrow keys to browse banners.</p>
	<Carousel.Content class="rh-hero-track !ml-0" aria-live={paused || hovered || focused || touching ? 'polite' : 'off'}>
		{#each slides as slide, index}
			<Carousel.Item class={`rh-hero-slide !pl-0${slide.holiday ? ' is-holiday' : ''}`} aria-label={`${index + 1} of ${slides.length}: ${slide.label}`} aria-hidden={index !== activeIndex} inert={index !== activeIndex ? true : undefined}>
				<picture class="rh-hero-picture">
					{#if slide.holiday}
						<source media="(max-width: 359px)" type="image/avif" srcset={imageRoot + slide.smallMobile?.replace('.webp', '.avif')} />
						<source media="(max-width: 359px)" srcset={imageRoot + slide.smallMobile} />
						<source media="(max-width: 479px)" type="image/avif" srcset={imageRoot + slide.mobile?.replace('.webp', '.avif')} />
						<source media="(max-width: 479px)" srcset={imageRoot + slide.mobile} />
						<source media="(max-width: 767px)" type="image/avif" srcset={imageRoot + slide.smallTablet?.replace('.webp', '.avif')} />
						<source media="(max-width: 767px)" srcset={imageRoot + slide.smallTablet} />
						<source media="(max-width: 1100px)" type="image/avif" srcset={imageRoot + slide.tablet?.replace('.webp', '.avif')} />
						<source media="(max-width: 1100px)" srcset={imageRoot + slide.tablet} />
						<source media="(max-width: 1279px)" type="image/avif" srcset={imageRoot + slide.compact?.replace('.webp', '.avif')} />
						<source media="(max-width: 1279px)" srcset={imageRoot + slide.compact} />
					{:else}
						<source media="(max-width: 639px)" type="image/avif" srcset={index === 0 ? firstMobileSrcset : imageRoot + slide.mobile?.replace('.webp', '.avif')} sizes="100vw" />
						<source media="(max-width: 639px)" srcset={imageRoot + slide.mobile} />
					{/if}
					<source type="image/avif" srcset={imageRoot + slide.image.replace('.webp', '.avif')} />
					<img src={imageRoot + slide.image} alt={slide.alt} width="1920" height="800" fetchpriority={index === 0 ? 'high' : 'low'} loading={index === activeIndex ? 'eager' : 'lazy'} decoding="async" draggable="false" />
				</picture>
				<div class="rh-hero-inner">
					<div class="rh-hero-copy">
						<p class="rh-hero-eyebrow">{slide.eyebrow}</p>
						<svelte:element this={index === activeIndex ? 'h1' : 'h2'} class="rh-hero-title">{slide.title}<br /><em>{slide.accent}</em></svelte:element>
						<p class="rh-hero-description">{slide.description}</p>
						<div class="rh-hero-actions"><a class={slide.holiday ? 'rh-holiday-button' : 'rh-hero-primary'} href={slide.href}>{slide.primary}</a><a class={slide.holiday ? 'rh-holiday-button' : 'rh-hero-secondary'} href={slide.secondaryHref}>{slide.secondary}</a></div>
					</div>
					<p class="rh-hero-caption">{slide.caption}</p>
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Content>
	{#if $snowfallEnabled}
		<div class="rh-snowfall" aria-hidden="true">
			{#each Array(40) as _, index}
				<span style={`--x:${(index * 37) % 100}%;--size:${2 + index % 4}px;--duration:${7 + index % 7}s;--delay:-${(index * 1.7) % 14}s;--drift:${(index % 2 ? 1 : -1) * (12 + index % 25)}px;--rest:${(index * 23) % 100}%`}></span>
			{/each}
		</div>
	{/if}
	<button class="rh-hero-motion-toggle" type="button" aria-label={paused ? 'Play hero banners' : 'Pause hero banners'} onclick={() => { paused = !paused; focused = false; hovered = false }}>{#if paused}<Play size={16} aria-hidden="true" />{:else}<Pause size={16} aria-hidden="true" />{/if}<span>{paused ? 'Play hero banners' : 'Pause hero banners'}</span></button>
</Carousel.Root>

<style>
	.rh-snowfall { position: absolute; z-index: 3; inset: 0; overflow: hidden; pointer-events: none; }
	.rh-snowfall span { position: absolute; top: -12px; left: var(--x); width: var(--size); height: calc(100% + 12px); opacity: 0; animation: rh-snow-fall var(--duration) linear var(--delay) infinite; }
	.rh-snowfall span::before { content: ''; display: block; width: 100%; aspect-ratio: 1; border-radius: 50%; background: #fffef9; box-shadow: 0 0 2px #90774466; }
	@keyframes rh-snow-fall { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 10%, 80% { opacity: .85; } 100% { transform: translate3d(var(--drift), 100%, 0); opacity: 0; } }
	@media (prefers-reduced-motion: reduce) { .rh-snowfall span { top: var(--rest); height: var(--size); animation: none; opacity: .6; } }
	:global(.rh-hero) { position: relative; width: 100%; min-height: 570px; height: clamp(570px, 44vw, 780px); overflow: hidden; background: #fff; color: var(--rj-ink, #404040); }
	:global(.rh-hero > .overflow-hidden) { height: 100%; touch-action: pan-y pinch-zoom; }
	:global(.rh-hero-track) { height: 100%; }
	:global(.rh-hero-slide) { position: relative; height: 100%; }
	.rh-hero-picture, .rh-hero-picture img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
	.rh-hero-picture img { object-fit: cover; object-position: center 43%; }
	.rh-hero-inner { position: relative; display: flex; height: 100%; align-items: center; padding-inline: var(--rj-page-gutter, 80px); }
	.rh-hero-copy { width: min(48%, 660px); padding-block: 48px 76px; }
	.rh-hero-eyebrow { margin: 0 0 25px; color: #795a20; font-size: 13px; font-weight: 500; letter-spacing: .13em; text-transform: uppercase; }
	:global(.rh-hero) .rh-hero-title { margin: 0; color: var(--rj-ink, #404040); font: 400 clamp(45px, 4.25vw, 78px)/1.13 var(--font-heading, Georgia, serif); letter-spacing: -.045em; }
	.rh-hero-title em { color: #987425; font-family: inherit !important; font-weight: 400; }
	.rh-hero-description { max-width: 350px; margin: 26px 0 30px; color: var(--rj-ink-2, #606060); font-size: 16px; line-height: 1.75; }
	.rh-hero-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 20px 24px; }
	.rh-hero-actions a { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; text-decoration: none; }
	.rh-hero-primary { padding: 13px 28px; background: var(--rj-gold, #cca646); border: 1px solid var(--rj-gold, #cca646); color: #252821; transition: background-color 180ms; }
	.rh-hero-primary:hover { background: #bd973b; }
	.rh-hero-secondary { color: var(--rj-ink, #404040); text-decoration: underline !important; text-decoration-color: var(--rj-gold, #cca646); text-underline-offset: 6px; text-decoration-thickness: 1px !important; }
	.rh-hero-caption { position: absolute; right: var(--rj-page-gutter, 80px); bottom: 25px; margin: 0; padding: 6px 10px; border-radius: 4px; background: rgb(255 255 255 / 92%); color: #404040; font-size: 12px; }
	.rh-hero-motion-toggle { position: absolute; z-index: 3; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	.rh-hero-motion-toggle:focus-visible { display: inline-flex; align-items: center; gap: 8px; top: 16px; left: 24px; width: auto; height: auto; padding: 10px 16px; clip-path: none; background: #fff; color: #281b18; outline: 2px solid #8b6b29; }
	@media (max-width: 639px), (pointer: coarse) {
		.rh-hero-motion-toggle, .rh-hero-motion-toggle:focus-visible { display: grid; place-items: center; top: 16px; right: 16px; left: auto; width: 44px; height: 44px; padding: 0; border: 1px solid var(--rj-rule, #e1d6be); border-radius: 50%; clip-path: none; background: rgb(255 255 255 / 96%); color: var(--rj-ink, #404040); }
		.rh-hero-motion-toggle span { display: none; }
	}
	.rh-hero-actions a:focus-visible { outline: 2px solid #8b6b29; outline-offset: 3px; }
	@media (max-width: 1100px) {
		:global(.rh-hero) { min-height: 520px; height: 57vw; }
		.rh-hero-inner { padding-inline: 32px; }
		.rh-hero-copy { width: 51%; }
		:global(.rh-hero) .rh-hero-title { font-size: clamp(36px, 4.8vw, 50px); }
		.rh-hero-description { max-width: 290px; }
		.rh-hero-actions { gap: 12px; align-items: flex-start; flex-direction: column; }
		.rh-hero-caption { right: 32px; }
	}
	@media (max-width: 639px) {
		:global(.rh-hero) { --rh-hero-photo-height: clamp(290px, 84vw, 410px); min-height: 0; height: auto; }
		:global(.rh-hero > .overflow-hidden), :global(.rh-hero-track), :global(.rh-hero-slide) { height: auto; }
		:global(.rh-hero-slide) { display: flex; flex-direction: column; }
		.rh-hero-picture, .rh-hero-picture img { position: relative; height: var(--rh-hero-photo-height); }
		.rh-hero-picture img { object-position: center; }
		.rh-hero-inner { display: block; flex: 1; height: auto; padding: 0 24px; }
		.rh-hero-copy { width: 100%; padding: 32px 0 36px; }
		.rh-hero-eyebrow { margin-bottom: 18px; font-size: 12px; }
		:global(.rh-hero) .rh-hero-title { font-size: clamp(35px, 9vw, 46px); line-height: 1.12; }
		.rh-hero-description { max-width: 360px; margin: 20px 0 22px; line-height: 1.6; }
		.rh-hero-actions { flex-direction: row; align-items: center; gap: 8px 20px; }
		.rh-hero-primary { padding-inline: 23px; }
		.rh-hero-caption { display: none; }
	}
	:global(.is-holiday) { background: #a71622; }
	:global(.is-holiday) .rh-hero-picture img { object-position: center; }
	:global(.is-holiday) .rh-hero-inner { z-index: 2; justify-content: center; }
	:global(.is-holiday) .rh-hero-copy { width: 44%; margin-inline: auto; text-align: center; }
	:global(.is-holiday) .rh-hero-eyebrow { margin-bottom: 22px; color: #fff5ec; font-size: 12px; }
	:global(.is-holiday) .rh-hero-title { color: #fffaf1; font-size: clamp(34px, 3.3vw, 58px); letter-spacing: -.035em; }
	:global(.is-holiday) .rh-hero-title em { color: #fffaf1; font-style: normal; }
	:global(.is-holiday) .rh-hero-description { max-width: 350px; margin: 22px auto 28px; color: #fff5ec; font-size: 15px; }
	:global(.is-holiday) .rh-hero-actions { flex-direction: row; justify-content: center; align-items: center; gap: 12px; }
	:global(.is-holiday) .rh-hero-caption { display: none; }
	.rh-holiday-button { padding: 11px 20px; border: 1px solid #fff; border-radius: 999px; background: #fff; color: #281b18; }
	.rh-holiday-button:hover { background: #f6ede4; }
	:global(.is-holiday) .rh-hero-actions a:focus-visible { outline-color: #fff; outline-offset: 5px; }
	@media (min-width: 640px) and (max-width: 1100px) {
		:global(.is-holiday) .rh-hero-copy { width: 48%; }
		:global(.is-holiday) .rh-hero-title { font-size: clamp(28px, 4vw, 34px); }
	}
	@media (max-width: 639px) {
		:global(.rh-hero.is-holiday-active) { height: 175vw; }
		:global(.rh-hero.is-holiday-active > .overflow-hidden), :global(.rh-hero.is-holiday-active .rh-hero-track), :global(.rh-hero.is-holiday-active .rh-hero-slide) { height: 100%; }
		:global(.is-holiday) { min-height: 0; }
		:global(.is-holiday) .rh-hero-picture, :global(.is-holiday) .rh-hero-picture img { position: absolute; inset: 0; height: 100%; }
		:global(.is-holiday) .rh-hero-inner { display: flex; align-items: center; }
		:global(.is-holiday) .rh-hero-copy { width: 100%; padding: 190px 0 200px; }
		:global(.is-holiday) .rh-hero-title { font-size: clamp(30px, 8vw, 38px); }
		:global(.is-holiday) .rh-hero-eyebrow { margin-bottom: 18px; font-size: 11px; }
		:global(.is-holiday) .rh-hero-description { margin-block: 18px 24px; font-size: 14px; }
		.rh-holiday-button { padding: 10px 17px; }
	}
	@media (min-width: 480px) and (max-width: 639px) {
		:global(.rh-hero.is-holiday-active) { height: 80vw; }
		:global(.is-holiday) .rh-hero-copy { width: 48%; padding: 0; }
		:global(.is-holiday) .rh-hero-title { font-size: clamp(22px, 4.4vw, 28px); }
		:global(.is-holiday) .rh-hero-eyebrow { margin-bottom: 14px; font-size: 10px; }
		:global(.is-holiday) .rh-hero-description { margin-block: 16px 20px; font-size: 13px; }
		:global(.is-holiday) .rh-hero-actions { gap: 8px; }
		:global(.is-holiday) .rh-hero-actions a { min-height: 42px; padding: 8px 12px; font-size: 12px; }
	}
	@media (max-width: 359px) {
		:global(.rh-hero.is-holiday-active) { height: 169vw; }
		:global(.is-holiday) .rh-hero-copy { padding: 0; }
		:global(.is-holiday) .rh-hero-title { font-size: 26px; }
		:global(.is-holiday) .rh-hero-eyebrow { margin-bottom: 14px; font-size: 10px; }
		:global(.is-holiday) .rh-hero-description { margin-block: 14px 18px; font-size: 12px; }
		:global(.is-holiday) .rh-hero-actions { gap: 8px; }
		:global(.is-holiday) .rh-hero-actions a { min-height: 42px; padding: 8px 12px; font-size: 12px; }
	}
	@media (prefers-reduced-motion: reduce) { .rh-hero-primary { transition: none; } }
</style>
