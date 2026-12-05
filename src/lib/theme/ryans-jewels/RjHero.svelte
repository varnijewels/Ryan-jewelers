<script lang="ts">
	import { onMount } from 'svelte'
	import { ChevronLeft, ChevronRight, Pause, Play } from '@lucide/svelte'
	import * as Carousel from '$lib/components/ui/carousel'
	import type { CarouselAPI } from '$lib/components/ui/carousel/context.js'

	const slides = [
		{ label: 'Christmas gifts', image: 'christmas-gifting-white-gold-v2.webp', mobile: 'christmas-gifting-white-gold-mobile-v2.webp', alt: 'Diamond earrings in a white gift box with gold Christmas ribbons and evergreen branches', eyebrow: 'The Christmas gift edit', title: 'Make their Christmas.', accent: 'Make it personal.', description: 'A little sparkle. A whole lot of meaning. Find a gift they’ll love this Christmas, and for all the years after.', primary: 'Shop Christmas gifts', href: '/products', secondary: 'Explore engagement rings', secondaryHref: '/products?categories=engagement', caption: 'Little treasures. Beautifully given.' },
		{ label: 'Rings', image: 'christmas-ring-white-gold-v1.webp', mobile: 'christmas-ring-white-gold-mobile-v1.webp', alt: 'An emerald-cut three-stone gold diamond ring in a white Christmas ring box with gold ribbon', eyebrow: 'For your Christmas yes', title: 'A season for yes.', accent: 'A lifetime of love.', description: 'Make this Christmas the start of your forever. Discover diamond rings with the little details that make your story yours.', primary: 'Shop engagement rings', href: '/products?categories=engagement', secondary: 'Create your ring', secondaryHref: '/ring-builder', caption: 'A promise worth keeping.' },
		{ label: 'Pendants', image: 'christmas-pendant-white-gold-v1.webp', mobile: 'christmas-pendant-white-gold-mobile-v1.webp', alt: 'A gold leaf diamond pendant on a white gift envelope with gold Christmas ribbon', eyebrow: 'Something meaningful, beautifully given', title: 'A little gold.', accent: 'A lot of meaning.', description: 'For your favorite person, and the little moments you share. Find a pendant they’ll reach for long after the holidays.', primary: 'Shop pendants', href: '/products?categories=pendants', secondary: 'Explore all gifts', secondaryHref: '/products', caption: 'Small gift. Lasting feeling.' }
	]
	const imageRoot = '/ryans-jewels/home/christmas/'
	let api = $state<CarouselAPI>()
	let activeIndex = $state(0), paused = $state(true), hovered = $state(false), focused = $state(false), hidden = $state(false), reducedMotion = $state(false)

	onMount(() => {
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
		const updatePreference = () => { reducedMotion = preference.matches; if (preference.matches) paused = true }
		const updateVisibility = () => hidden = document.hidden
		updatePreference(); updateVisibility(); paused = preference.matches
		preference.addEventListener('change', updatePreference)
		document.addEventListener('visibilitychange', updateVisibility)
		return () => { preference.removeEventListener('change', updatePreference); document.removeEventListener('visibilitychange', updateVisibility) }
	})
	$effect(() => {
		const carousel = api
		if (!carousel) return
		const select = () => activeIndex = carousel.selectedScrollSnap()
		select(); carousel.on('select', select); carousel.on('reInit', select)
		return () => { carousel.off('select', select); carousel.off('reInit', select) }
	})
	$effect(() => {
		if (!api || paused || hovered || focused || hidden) return
		const timer = window.setInterval(() => api?.scrollNext(reducedMotion), 6500)
		return () => window.clearInterval(timer)
	})
	function move(direction: -1 | 1) {
		paused = true
		if (direction < 0) api?.scrollPrev(reducedMotion)
		else api?.scrollNext(reducedMotion)
	}
	function show(index: number) { paused = true; api?.scrollTo(index, reducedMotion) }
</script>

<svelte:head>
	<link rel="preload" as="image" type="image/webp" media="(min-width: 640px)" href={imageRoot + slides[0].image} fetchpriority="high" />
	<link rel="preload" as="image" type="image/webp" media="(max-width: 639px)" href={imageRoot + slides[0].mobile} fetchpriority="high" />
</svelte:head>

<Carousel.Root
	class="rj-hero rh-hero" opts={{ loop: true, align: 'start' }} setApi={(value) => api = value}
	data-testid="hero-section" aria-label="Featured Christmas jewelry"
	onmouseenter={() => hovered = true} onmouseleave={() => hovered = false}
	onfocusin={() => focused = true} onfocusout={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focused = false }}
	ontouchstart={() => paused = true}
>
	<Carousel.Content class="rh-hero-track !ml-0" aria-live={paused || hovered || focused ? 'polite' : 'off'}>
		{#each slides as slide, index}
			<Carousel.Item class="rh-hero-slide !pl-0" aria-label={`${index + 1} of ${slides.length}: ${slide.label}`} aria-hidden={index !== activeIndex} inert={index !== activeIndex ? true : undefined}>
				<picture class="rh-hero-picture">
					<source media="(max-width: 639px)" srcset={imageRoot + slide.mobile} />
					<img src={imageRoot + slide.image} alt={slide.alt} width="1920" height="800" fetchpriority={index === 0 ? 'high' : 'low'} loading={index === 0 ? undefined : 'lazy'} decoding="async" draggable="false" />
				</picture>
				<div class="rh-hero-inner">
					<div class="rh-hero-copy">
						<p class="rh-hero-eyebrow">{slide.eyebrow}</p>
						<svelte:element this={index === activeIndex ? 'h1' : 'h2'} class="rh-hero-title">{slide.title}<br /><em>{slide.accent}</em></svelte:element>
						<p class="rh-hero-description">{slide.description}</p>
						<div class="rh-hero-actions"><a class="rh-hero-primary" href={slide.href}>{slide.primary}</a><a class="rh-hero-secondary" href={slide.secondaryHref}>{slide.secondary}</a></div>
					</div>
					<p class="rh-hero-caption">{slide.caption}</p>
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Content>
	<div class="rh-hero-controls" role="group" aria-label="Hero banner controls">
		<button type="button" aria-label="Previous hero banner" onclick={() => move(-1)}><ChevronLeft size={18} strokeWidth={1.4} aria-hidden="true" /></button>
		{#each slides as slide, index}<button class="rh-hero-dot" type="button" aria-label={`Show ${slide.label} banner`} aria-current={index === activeIndex ? 'true' : undefined} onclick={() => show(index)}><span aria-hidden="true"></span></button>{/each}
		<button type="button" aria-label="Next hero banner" onclick={() => move(1)}><ChevronRight size={18} strokeWidth={1.4} aria-hidden="true" /></button>
		<button class="rh-hero-playback" type="button" aria-label={paused ? 'Play hero banners' : 'Pause hero banners'} onclick={() => { paused = !paused; focused = false }}>{#if paused}<Play size={14} strokeWidth={1.5} aria-hidden="true" />{:else}<Pause size={14} strokeWidth={1.5} aria-hidden="true" />{/if}</button>
	</div>
</Carousel.Root>

<style>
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
	.rh-hero-controls { position: absolute; bottom: 20px; left: var(--rj-page-gutter, 80px); display: flex; align-items: center; gap: 2px; padding: 3px; border: 1px solid #e1d7c1; border-radius: 5px; background: rgb(255 255 255 / 96%); }
	.rh-hero-controls button { display: grid; flex-shrink: 0; width: 40px; height: 40px; place-items: center; padding: 0; border: 0; border-radius: 3px; background: transparent; color: #4e493e; cursor: pointer; }
	.rh-hero-controls button:hover { background: #f5f5f2; }
	.rh-hero-controls .rh-hero-dot { width: 24px; }
	.rh-hero-dot span { width: 16px; height: 3px; border-radius: 2px; background: #dad7ce; }
	.rh-hero-dot[aria-current='true'] span { background: #967126; }
	.rh-hero-controls .rh-hero-playback { margin-left: 4px; border-left: 1px solid #e9e3d6; border-radius: 0; }
	.rh-hero-actions a:focus-visible, .rh-hero-controls button:focus-visible { outline: 2px solid #8b6b29; outline-offset: 3px; }
	@media (max-width: 1100px) {
		:global(.rh-hero) { min-height: 520px; height: 57vw; }
		.rh-hero-inner { padding-inline: 32px; }
		.rh-hero-copy { width: 51%; }
		:global(.rh-hero) .rh-hero-title { font-size: clamp(36px, 4.8vw, 50px); }
		.rh-hero-description { max-width: 290px; }
		.rh-hero-actions { gap: 12px; align-items: flex-start; flex-direction: column; }
		.rh-hero-controls { left: 32px; }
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
		.rh-hero-controls { top: calc(var(--rh-hero-photo-height) - 56px); bottom: auto; left: 24px; }
	}
	@media (prefers-reduced-motion: reduce) { .rh-hero-primary { transition: none; } }
</style>
