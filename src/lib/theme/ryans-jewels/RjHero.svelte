<script lang="ts">
	import { browser } from '$app/environment'
	import { Pause, Play } from '@lucide/svelte'
	import * as Carousel from '$lib/components/ui/carousel/index.js'
	import type { CarouselAPI } from '$lib/components/ui/carousel/context.js'
	import { catalogNavigation } from './catalog-navigation.js'

	const assets = '/ryans-jewels/home/christmas'
	const campaigns = [
		{
			id: 'triptych', label: 'Christmas story', eyebrow: 'Christmas at Ryan',
			title: 'A season', accent: 'to shine.',
			body: 'Thoughtful gifts. Golden memories.', cta: 'Explore Christmas gifts', href: '/products',
			alt: '',
		},
		{
			id: 'gifting', label: 'Christmas earrings', eyebrow: 'The art of giving',
			title: 'Wrapped in', accent: 'wonder.',
			body: 'Gifts that make Christmas feel a little more special.', cta: 'Shop diamond earrings',
			href: catalogNavigation.find((category) => category.name === 'Earrings')!.href,
			alt: 'Gold pear-halo diamond earrings in an ivory gift box, with evergreen velvet and burgundy Christmas ribbon',
		},
		{
			id: 'proposal', label: 'Christmas proposal', eyebrow: 'Christmas, together',
			title: 'The start of', accent: 'forever.',
			body: 'A moment to remember. A ring to keep close.', cta: 'Explore engagement rings',
			href: catalogNavigation.find((category) => category.name === 'Rings')!.href,
			alt: 'An emerald-cut three-stone diamond ring in a velvet box, held beside warm Christmas tree lights',
		},
	]
	let carousel = $state<CarouselAPI | undefined>()
	let active = $state(0)
	let snowPaused = $state(false)
	const duration = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 25

	$effect(() => {
		if (!carousel) return
		const api = carousel
		const update = () => { active = api.selectedScrollSnap() }
		update()
		api.on('select', update)
		return () => { api.off('select', update) }
	})
</script>

<svelte:head>
	<link rel="preload" as="image" type="image/avif" href={`${assets}/christmas-triptych-left-v1.avif`} media="(min-width: 768px)" fetchpriority="high" />
	<link rel="preload" as="image" type="image/avif" href={`${assets}/christmas-triptych-left-mobile-v1.avif`} media="(max-width: 767px)" fetchpriority="high" />
</svelte:head>

{#snippet campaignImage(name: string, alt: string, width: number, height: number, priority: boolean)}
	{@const version = name === 'proposal' ? 'v4' : 'v1'}
	<picture class={`rj-campaign-art rj-campaign-art--${name}`}>
		<source media="(max-width: 767px)" type="image/avif" srcset={`${assets}/christmas-${name}-mobile-${version}.avif`} />
		<source media="(max-width: 767px)" type="image/webp" srcset={`${assets}/christmas-${name}-mobile-${version}.webp`} />
		<source type="image/avif" srcset={`${assets}/christmas-${name}-${version}.avif`} />
		<img src={`${assets}/christmas-${name}-${version}.webp`} {alt} {width} {height} loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : 'auto'} />
	</picture>
{/snippet}

<section class="rj-hero" data-testid="hero-section" aria-label="Christmas gifts at Ryan Jewelers">
	<Carousel.Root opts={{ loop: true, duration }} setApi={(api) => { carousel = api }} aria-label="Christmas banners">
		<Carousel.Content class="!ml-0">
			{#each campaigns as campaign, index}
				<Carousel.Item class="!pl-0" aria-label={`${index + 1} of ${campaigns.length}`} aria-hidden={active !== index} inert={active !== index ? true : undefined}>
					<article class={`rj-hero-slide rj-hero-slide--${campaign.id}`}>
						{#if campaign.id === 'triptych'}
							<div class="rj-triptych">
								{@render campaignImage('triptych-left', 'Gold pear-halo diamond earring worn with an ivory knit beside Christmas lights', 640, 800, true)}
								{@render campaignImage('triptych-center', 'Gold diamond pendant on ivory linen with burgundy ribbon and a fir sprig', 640, 800, true)}
								{@render campaignImage('triptych-right', 'Hands with a three-stone diamond ring holding a burgundy-ribbon Christmas gift', 640, 800, true)}
							</div>
						{:else}
							{@render campaignImage(campaign.id, campaign.alt, 1920, 800, false)}
						{/if}
						<div class="rj-hero-copy">
							<p class="rj-hero-eyebrow">{campaign.eyebrow}</p>
							{#if index === 0}
								<h1><span>{campaign.title}</span> <em>{campaign.accent}</em></h1>
							{:else}
								<h2><span>{campaign.title}</span> <em>{campaign.accent}</em></h2>
							{/if}
							<p class="rj-hero-description">{campaign.body}</p>
							<a class="rj-hero-cta" href={campaign.href}>{campaign.cta}</a>
						</div>
					</article>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
		<Carousel.Previous class="rj-hero-arrow rj-hero-arrow--previous" aria-label="Previous Christmas banner" />
		<Carousel.Next class="rj-hero-arrow rj-hero-arrow--next" aria-label="Next Christmas banner" />
		<div class="rj-hero-pagination" aria-label="Choose a Christmas banner">
			{#each campaigns as campaign, index}
				<button type="button" aria-label={`Show ${campaign.label}`} aria-current={active === index ? 'true' : undefined} onclick={() => carousel?.scrollTo(index)}><span></span></button>
			{/each}
		</div>
		<p class="sr-only" aria-live="polite" aria-atomic="true">{campaigns[active].title} {campaigns[active].accent}</p>
	</Carousel.Root>
	<div class="rj-hero-snow" class:snow-paused={snowPaused} aria-hidden="true">
		{#each Array(36) as _, index}
			<span class="rj-snowflake" style={`left: ${(index * 37) % 100}%; --size: ${2 + index % 4}px; --speed: ${10 + index % 7}s; --delay: -${(index * 7) % 17}s; --drift: ${index % 2 ? -28 : 28}px; opacity: ${0.35 + index % 4 * 0.15};`}></span>
		{/each}
	</div>
	<button class="rj-snow-toggle" type="button" aria-label={snowPaused ? 'Resume snowfall' : 'Pause snowfall'} onclick={() => { snowPaused = !snowPaused }}>
		{#if snowPaused}<Play size={16} aria-hidden="true" />{:else}<Pause size={16} aria-hidden="true" />{/if}
	</button>
</section>

<style>
	.rj-hero { position: relative; isolation: isolate; width: 100%; background: #f9f1e3; color: #302c25; }
	.rj-hero-snow { position: absolute; inset: 0; z-index: 1; overflow: hidden; pointer-events: none; }
	.rj-snowflake { position: absolute; top: 0; width: var(--size); height: 100%; animation: rj-snow-fall var(--speed) var(--delay) linear infinite; }
	.rj-snowflake::after { content: ''; position: absolute; bottom: 0; width: 100%; height: var(--size); border-radius: 50%; background: #fff; box-shadow: 0 0 3px #fff8; }
	.snow-paused .rj-snowflake { animation-play-state: paused; }
	@keyframes rj-snow-fall { from { transform: translate3d(0, -100%, 0); } to { transform: translate3d(var(--drift), 0, 0); } }
	.rj-snow-toggle { position: absolute; left: 24px; bottom: 16px; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 1px solid #e3d8c5; border-radius: 50%; background: #fffaf1ed; color: #795924; cursor: pointer; }
	.rj-snow-toggle:hover { background: #fff; }
	.rj-snow-toggle:focus-visible { outline: 2px solid #ac8735; outline-offset: 4px; }
	.rj-hero-slide { --rj-hero-heading-size: clamp(42px, 4.5vw, 78px); position: relative; height: clamp(480px, 40vw, 760px); overflow: hidden; background: #f8efe0; }
	.rj-campaign-art { display: block; width: 100%; height: 100%; }
	.rj-campaign-art img { display: block; width: 100%; height: 100%; object-fit: cover; }
	.rj-triptych { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: #eee3d1; }
	.rj-campaign-art--triptych-left img { object-position: 55% 50%; }
	.rj-campaign-art--triptych-center img { object-position: 50% 70%; }
	.rj-hero-copy { position: absolute; top: 50%; left: 10%; width: 35%; max-width: 490px; transform: translateY(-50%); }
	.rj-hero-eyebrow { margin: 0 0 18px; color: #86632c; font-size: 14px; font-weight: 500; letter-spacing: .15em; text-transform: uppercase; }
	.rj-hero .rj-hero-copy h1, .rj-hero .rj-hero-copy h2 { margin: 0; font: 400 var(--rj-hero-heading-size)/1.04 var(--font-heading, 'Inria Serif', Georgia, serif); letter-spacing: -.025em; }
	h1 span, h2 span, h1 em, h2 em { display: block; }
	h1 em, h2 em { font-weight: 400; }
	.rj-hero-description { max-width: 340px; margin: 24px 0 26px; font-size: 16px; line-height: 1.65; }
	.rj-hero-cta { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 13px 24px; background: #702b37; color: #fff; font-size: 14px; font-weight: 500; text-decoration: none; transition: background .18s ease; }
	.rj-hero-cta:hover { background: #4e1e29; }
	.rj-hero-cta:focus-visible, .rj-hero-pagination button:focus-visible { outline: 2px solid #ac8735; outline-offset: 4px; }
	.rj-hero-slide--triptych .rj-hero-copy { top: 10%; left: 33.333%; width: 33.333%; max-width: none; padding: 0 26px; transform: none; text-align: center; }
	.rj-hero-slide--triptych { --rj-hero-heading-size: clamp(38px, 3.6vw, 66px); }
	.rj-hero-slide--triptych .rj-hero-description { max-width: 280px; margin: 18px auto 22px; }
	.rj-hero-slide--gifting { background: #102b20; color: #fff8e9; }
	.rj-hero-slide--gifting .rj-hero-eyebrow { color: #e2c58a; }
	.rj-hero-slide--gifting .rj-hero-cta { background: #e4c98f; color: #182d22; }
	.rj-hero-slide--gifting .rj-hero-cta:hover { background: #f0dbaf; }
	.rj-hero-slide--proposal .rj-hero-cta { background: #213d2d; }
	.rj-hero-slide--proposal .rj-hero-cta:hover { background: #14281d; }
	.rj-hero :global(.rj-hero-arrow) { top: 50%; width: 44px; height: 44px; transform: translateY(-50%); border: 1px solid #e1d6c4; background: #fffaf1ed; color: #302c25; box-shadow: none; }
	.rj-hero :global(.rj-hero-arrow:hover) { background: #fff; }
	.rj-hero :global(.rj-hero-arrow--previous) { left: 24px; }
	.rj-hero :global(.rj-hero-arrow--next) { right: 24px; }
	.rj-hero-pagination { position: absolute; bottom: 16px; left: 50%; display: flex; align-items: center; padding: 0 6px; transform: translateX(-50%); border: 1px solid #e3d8c5; border-radius: 28px; background: #fffaf1ed; }
	.rj-hero-pagination button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; background: transparent; cursor: pointer; }
	.rj-hero-pagination span { width: 5px; height: 5px; border-radius: 4px; background: #978773; }
	.rj-hero-pagination [aria-current='true'] span { width: 22px; height: 4px; background: #795924; }
	@media (max-width: 767px) {
		.rj-hero-snow { bottom: auto; height: 300px; }
		.rj-hero-slide { display: flex; flex-direction: column; height: 670px; }
		.rj-campaign-art, .rj-triptych { position: relative; flex: 0 0 300px; width: 100%; height: 300px; }
		.rj-triptych .rj-campaign-art { min-width: 0; height: 100%; }
		.rj-campaign-art--triptych-center img { object-position: 50% 65%; }
		.rj-hero-copy, .rj-hero-slide--triptych .rj-hero-copy { position: relative; top: auto; left: auto; flex: 1; width: 100%; max-width: none; padding: 28px 26px 76px; transform: none; }
		.rj-hero-eyebrow { margin-bottom: 13px; font-size: 14px; }
		.rj-hero-slide, .rj-hero-slide--triptych { --rj-hero-heading-size: clamp(38px, 10vw, 48px); }
		.rj-hero-description, .rj-hero-slide--triptych .rj-hero-description { margin-top: 17px; margin-bottom: 21px; line-height: 1.55; }
		.rj-hero :global(.rj-hero-arrow) { top: 150px; }
		.rj-hero :global(.rj-hero-arrow--previous) { left: 12px; }
		.rj-hero :global(.rj-hero-arrow--next) { right: 12px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.rj-hero-cta { transition: none; }
		.rj-hero-snow, .rj-snow-toggle { display: none; }
		.rj-snowflake { animation: none; }
	}
</style>
