<script lang="ts">
	import { ArrowUpRight, Pause, Play, Quote, UserRound } from '@lucide/svelte'
	import { onMount } from 'svelte'
	import { visibleCarousel } from '$lib/core/actions/visible-carousel.js'
	import AutoScroll from 'embla-carousel-auto-scroll'
	import type { EmblaCarouselType } from 'embla-carousel'
	import * as Avatar from '$lib/components/ui/avatar/index.js'
	const reviewSource = 'https://www.loc8nearme.com/maryland/salisbury/ryan-jewelers/8214642/'
	// shortcut: public excerpts are a snapshot, use a connected review feed when automatic updates are required.
	const publicReviews = [
		{ text: 'Had a fantastic experience purchasing a necklace for my daughter. … Customer service was great.', date: '', month: '', href: 'https://www.loc8nearme.com/maryland/salisbury/jewelry-stores/' },
		{ text: 'Very professional and friendly.', date: '2025-03', month: 'March 2025', href: reviewSource },
		{ text: 'In and out in 15 minutes.', date: '2025-06', month: 'June 2025', href: reviewSource },
		{ text: 'The experience we had is now a fun memory for my son and I!', date: '2025-03', month: 'March 2025', href: reviewSource }
	]
	type Review = { text: string; name?: string; avatar?: string; date: string; month: string; href: string }
	let { reviews = publicReviews }: { reviews?: Review[] } = $props()
	const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
	// Four visible cards need a second set for Embla's continuous loop.
	const slides = $derived(reviews.length > 1 ? [...reviews, ...reviews] : reviews)
	const autoScroll = AutoScroll({ speed: .65, startDelay: 1500, playOnInit: false, stopOnMouseEnter: true, stopOnInteraction: true })
	const carouselConfig = { options: { loop: true, align: 'start' as const }, plugins: [autoScroll] }
	let carouselApi = $state<EmblaCarouselType>()
	let section: HTMLElement
	let paused = $state(false), hovered = $state(false), focused = $state(false), touching = $state(false), visible = $state(true), scrollable = $state(false)
	let reducedMotion = $state(false)

	onMount(() => {
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
		const updatePreference = () => { reducedMotion = preference.matches; if (reducedMotion) paused = true }
		updatePreference()
		preference.addEventListener('change', updatePreference)
		const observer = globalThis.IntersectionObserver ? new IntersectionObserver(entries => visible = entries.some(entry => entry.isIntersecting), { rootMargin: '120px' }) : null
		observer?.observe(section)
		return () => { preference.removeEventListener('change', updatePreference); observer?.disconnect() }
	})
	$effect(() => {
		const api = carouselApi
		if (!api) return
		const refresh = () => { scrollable = api.canScrollNext() || api.canScrollPrev(); syncPlayback() }
		api.on('reInit', refresh)
		document.addEventListener('visibilitychange', syncPlayback)
		refresh()
		return () => { api.off('reInit', refresh); document.removeEventListener('visibilitychange', syncPlayback) }
	})
	$effect(syncPlayback)
	function syncPlayback() {
		if (!carouselApi) return
		if (paused || hovered || focused || touching || !visible || document.hidden || !scrollable) autoScroll.stop()
		else autoScroll.play()
	}
	function navigate(event: KeyboardEvent) {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
		event.preventDefault()
		if (event.key === 'ArrowLeft') carouselApi?.scrollPrev(reducedMotion)
		else carouselApi?.scrollNext(reducedMotion)
	}
</script>

<section bind:this={section} class="rj-customer-reviews" id="rh-reviews" aria-labelledby="rj-reviews-heading">
	<div class="reviews-inner">
		<header>
			<p class="rh-eyebrow reviews-eyebrow">Customer reviews</p>
			<h2 id="rj-reviews-heading">A word from our customers</h2>
		</header>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex a11y_no_noninteractive_element_interactions (The focusable review carousel supports arrow-key navigation.) -->
		<div class="reviews-viewport" id="rh-review-carousel" role="group" aria-label="Customer reviews" aria-roledescription="carousel" tabindex="0"
			use:visibleCarousel={carouselConfig} onemblaInit={event => carouselApi = event.detail} onkeydown={navigate}
			onmouseenter={() => hovered = true} onmouseleave={() => hovered = false}
			onfocusin={() => focused = true} onfocusout={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focused = false }}
			ontouchstart={() => touching = true} ontouchend={() => touching = false} ontouchcancel={() => touching = false}
		>
			<div class="reviews-track">
				{#each slides as review, index}
					<div class="review-slide" aria-hidden={index >= reviews.length ? true : undefined}>
						<figure class="review-card">
							<figcaption class="review-profile">
								<Avatar.Root class="size-12 ring-1 ring-[#e8ddc6]" aria-hidden="true">
									{#if review.avatar}<Avatar.Image src={review.avatar} alt="" />{/if}
									<Avatar.Fallback class="bg-[#f4eedf] text-[#84662e] text-sm font-medium">
										{#if review.name}{initials(review.name)}{:else}<UserRound size={21} strokeWidth={1.3} aria-hidden="true" />{/if}
									</Avatar.Fallback>
								</Avatar.Root>
								<div class="reviewer-details">
									<strong>{review.name || 'Customer review'}</strong>
									{#if review.month}<time datetime={review.date}>{review.month}</time>{:else}<span>Ryan Jewelers</span>{/if}
								</div>
								<Quote class="review-quote" size={24} strokeWidth={1.2} aria-hidden="true" />
							</figcaption>
							<blockquote>“{review.text}”</blockquote>
							<div class="review-source">
								<span>Customer feedback</span>
								<a href={review.href} target="_blank" rel="noopener noreferrer" aria-label="Read this review on Loc8NearMe" tabindex={index >= reviews.length ? -1 : undefined}>View on Loc8NearMe <ArrowUpRight size={13} aria-hidden="true" /></a>
							</div>
						</figure>
					</div>
				{/each}
			</div>
		</div>
		<div class="review-actions">
			<a class="reviews-link" href={reviewSource} target="_blank" rel="noopener noreferrer">Read more customer reviews <ArrowUpRight size={15} aria-hidden="true" /></a>
			<button class="review-playback" type="button" aria-controls="rh-review-carousel" aria-label={paused ? 'Resume review scrolling' : 'Pause review scrolling'} disabled={!scrollable} onclick={() => paused = !paused}>
				{#if paused}<Play size={14} aria-hidden="true" />Play{:else}<Pause size={14} aria-hidden="true" />Pause{/if}
			</button>
		</div>
	</div>
</section>

<style>
	.rj-customer-reviews { padding-inline: var(--rh-gutter, var(--rj-page-gutter, 24px)); color: var(--rh-ink, #292f29); background: #fff; }
	.reviews-inner { width: 100%; margin-inline: auto; }
	header { margin-bottom: 24px; text-align: center; }
	.reviews-eyebrow { margin: 0 0 15px; color: var(--rj-season-berry, #813c46); font-size: 12px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	h2 { margin: 0; color: inherit; font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
	.reviews-viewport { position: relative; width: 100%; overflow: hidden; }
	.reviews-viewport:focus-visible { outline: 2px solid #795f33; outline-offset: 4px; }
	.reviews-track { --review-gap: 24px; display: flex; align-items: stretch; touch-action: pan-y pinch-zoom; }
	.review-slide { display: flex; box-sizing: border-box; flex: 0 0 calc((100% + var(--review-gap)) / 4); min-width: 0; padding-right: var(--review-gap); }
	.review-card { display: flex; width: 100%; min-width: 0; min-height: 220px; flex-direction: column; gap: 14px; margin: 0; padding: 20px; border: 1px solid var(--rj-season-line, #e6dcc9); border-radius: 14px; background: #fffdfa; box-shadow: 0 3px 16px #292f2905; }
	.review-profile { display: flex; align-items: center; gap: 12px; }
	.reviewer-details { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 4px; }
	.reviewer-details strong { overflow-wrap: anywhere; color: #313b32; font-size: 14px; font-weight: 600; line-height: 1.4; }
	.reviewer-details span, time { color: #77796f; font-size: 11px; line-height: 1.5; }
	.review-profile :global(.review-quote) { flex-shrink: 0; align-self: flex-start; margin-top: 3px; color: #c3aa76; }
	blockquote { margin: 0; color: #42473e; font: 400 clamp(17px, 1.25vw, 19px)/1.5 var(--font-heading, Georgia, serif); }
	.review-source { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: auto; padding-top: 12px; border-top: 1px solid #ece6da; color: #7b7d72; font-size: 10px; line-height: 1.6; }
	.review-source a, .reviews-link { display: inline-flex; align-items: center; gap: 6px; color: #795a20; text-decoration: underline; text-underline-offset: 4px; }
	.review-source a { flex-shrink: 0; min-height: 32px; }
	.reviews-link { display: flex; width: fit-content; min-height: 44px; margin: 0; font-size: 13px; }
	.review-actions { display: flex; align-items: center; justify-content: center; gap: 20px; margin-top: 18px; }
	.review-playback { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 10px; border: 0; background: transparent; color: #795a20; font-size: 12px; cursor: pointer; }
	.review-playback:disabled { opacity: .4; cursor: default; }
	a:focus-visible, .review-playback:focus-visible { outline: 2px solid #795f33; outline-offset: 5px; }
	@media (max-width: 1279px) { .reviews-track { --review-gap: 16px; } .review-slide { flex-basis: calc((100% + var(--review-gap)) / 2); } .review-card { padding: 20px; } }
	@media (max-width: 767px) { header { margin-bottom: 24px; } .review-slide { flex-basis: calc(100% + var(--review-gap)); } .review-card { min-height: 190px; gap: 12px; } blockquote { font-size: 18px; } .review-source { flex-direction: row; align-items: center; } }

</style>
