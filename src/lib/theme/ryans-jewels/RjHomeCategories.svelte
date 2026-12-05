<script lang="ts">
	import * as Carousel from '$lib/components/ui/carousel'
	import { TreePine } from '@lucide/svelte'
	let readyPreviews = $state<Record<string, boolean>>({})
	function preparePreview(image: HTMLImageElement, name: string) {
		const update = () => { readyPreviews = { ...readyPreviews, [name]: image.complete && image.naturalWidth > 0 } }
		image.addEventListener('load', update)
		image.addEventListener('error', update)
		update()
		return { destroy() { image.removeEventListener('load', update); image.removeEventListener('error', update) } }
	}
	const categories = [
		{ name: 'Engagement rings', image: 'halo-cover.webp', preview: 'halo-model.webp', href: '/products?categories=engagement' },
		{ name: 'Earrings', image: 'studs-cover.webp', preview: 'studs-model.webp', href: '/products?categories=women' },
		{ name: 'Pendants', image: 'pendant-cover.webp', preview: 'pendant-model.webp', href: '/products?categories=pendants' },
		{ name: 'Bracelets', image: 'bracelet-cover.webp', preview: 'bracelet-model.webp', href: '/products?categories=bracelets' },
		{ name: 'Necklaces', image: 'necklace-cover.webp', preview: 'necklace-model.webp', href: '/products?search=Necklaces' },
		{ name: 'Solitaire rings', image: 'solitaire-cover.webp', preview: 'solitaire-model.webp', href: '/products?categories=engagement-shop-by-style-solitaire-rings' },
		{ name: 'Cluster rings', image: 'cluster-cover.webp', preview: 'cluster-model.webp', href: '/products?categories=engagement&search=Cluster' },
		{ name: 'Halo rings', image: 'halo-cover.webp', preview: 'halo-model.webp', href: '/products?categories=engagement&search=Halo' }
	]
</script>

<section class="rh-categories" aria-labelledby="rh-categories-title">
	<header>
		<p class="holiday-eyebrow"><TreePine size={16} strokeWidth={1.3} aria-hidden="true" /><span>The holiday gift edit</span></p>
		<h2 id="rh-categories-title">A little something for every day.</h2>
		<div class="holiday-ribbon" aria-hidden="true"><span></span><svg viewBox="0 0 36 32" width="30" height="27" fill="none"><path d="M18 13C9-3-4 5 6 12c3 2 8 2 12 1Zm0 0C27-3 40 5 30 12c-3 2-8 2-12 1ZM18 13l-7 16-1-6-6 2 12-13m2 1 7 16 1-6 6 2-12-13" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" /></svg><span></span></div>
	</header>
	<Carousel.Root opts={{ align: 'start', slidesToScroll: 1 }} aria-label="Shop jewelry by category" class="rh-category-carousel">
		<Carousel.Content class="rh-category-track !ml-0">
			{#each categories as category}
				<Carousel.Item class="rh-category-slide !pl-0" aria-label={category.name}>
					<a href={category.href} aria-label={category.name} class:has-preview={readyPreviews[category.name]}>
						<div class="image">
							<img class="primary" src="/ryans-jewels/home/categories/christmas-v1/{category.image}" alt="{category.name} in a Christmas gift setting" width="800" height="800" loading="lazy" decoding="async" />
							<img class="preview" use:preparePreview={category.name} src="/ryans-jewels/home/categories/christmas-v1/{category.preview}" alt="" aria-hidden="true" width="800" height="800" loading="lazy" decoding="async" />
						</div>
						<h3>{category.name}</h3>
					</a>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
		<Carousel.Previous class="rh-category-arrow rh-category-prev" aria-label="Previous categories" />
		<Carousel.Next class="rh-category-arrow rh-category-next" aria-label="Next categories" />
	</Carousel.Root>
</section>

<style>
	.rh-categories { width: calc(100% - var(--rh-gutter) * 2); margin-inline: auto; padding-block: 80px; }
	header { text-align: center; margin-bottom: 34px; }
	.holiday-eyebrow { display: flex; justify-content: center; align-items: center; gap: 9px; margin: 0 0 15px; color: #435c46; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; }
	.rh-categories header h2 { margin: 0; font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; color: #292f29; text-transform: none; }
	.holiday-ribbon { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 18px; color: #863945; }
	.holiday-ribbon span { width: 62px; height: 1px; background: #d7c6a8; }
	:global(.rh-category-track) { gap: 24px; touch-action: pan-y pinch-zoom; }
	:global(.rh-category-slide) { flex-basis: calc((100% - 96px) / 5); }
	a { display: block; color: inherit; text-align: center; text-decoration: none; }
	a:focus-visible { outline: 2px solid #863945; outline-offset: 4px; }
	.image { position: relative; aspect-ratio: 1; background: var(--rh-card-surface, #f5f5f2); overflow: hidden; }
	.image::after { content: ''; position: absolute; inset: 0; border: 1px solid transparent; pointer-events: none; transition: border-color 300ms; }
	img { display: block; width: 100%; height: 100%; object-fit: cover; padding: 0; transition: opacity 350ms ease, transform 450ms ease; }
	.preview { position: absolute; inset: 0; opacity: 0; transform: scale(1.025); }
	a.has-preview:focus-visible .primary { opacity: 0; }
	a.has-preview:focus-visible .preview { opacity: 1; transform: none; }
	a:focus-visible .image::after { border-color: #b89990; }
	h3 { margin: 18px 0 0; font: 400 17px/1.5 var(--font-body, sans-serif); letter-spacing: 0; text-transform: none; }
	:global(.rh-category-arrow) { width: 44px; height: 44px; top: calc((100% - 44px) / 2); border-color: #dedfd8; box-shadow: 0 3px 12px #2933290b; background: #fff; color: #293329; }
	:global(.rh-category-prev) { left: -22px; }
	:global(.rh-category-next) { right: -22px; }
	:global(.rh-category-arrow:disabled) { opacity: 0; pointer-events: none; }
	@media (hover: hover) and (pointer: fine) { a.has-preview:hover .primary { opacity: 0; } a.has-preview:hover .preview { opacity: 1; transform: none; } a:hover .image::after { border-color: #b89990; } a:hover h3 { color: #863945; } }
	@media (max-width: 1100px) { .rh-categories { padding-block: 64px; } :global(.rh-category-slide) { flex-basis: calc((100% - 48px) / 3); } }
	@media (max-width: 639px) { .rh-categories { padding-block: 48px; } header { margin-bottom: 28px; } .rh-categories header h2 { font-size: 29px; } .holiday-ribbon { margin-top: 14px; } :global(.rh-category-track) { gap: 16px; } :global(.rh-category-slide) { flex-basis: calc((100% - 16px) / 2); } h3 { font-size: 14px; margin-top: 14px; } :global(.rh-category-arrow) { width: 40px; height: 40px; } :global(.rh-category-prev) { left: -18px; } :global(.rh-category-next) { right: -18px; } }
	@media (prefers-reduced-motion: reduce) { img, .image::after { transition: none; } }
</style>
