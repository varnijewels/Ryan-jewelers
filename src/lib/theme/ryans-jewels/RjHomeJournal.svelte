<script lang="ts">
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte'
	import { ryansBlogPosts } from './blog-content.js'

	const previews: Record<string, { src: string; alt: string; width: number; height: number; position: string }> = {
		'lab-grown-vs-natural-diamonds': {
			src: '/ryans-jewels/home/campaign/classic-round-solitaire-v4.webp',
			alt: 'A diamond solitaire and wedding band on an ivory velvet display',
			width: 1991, height: 790, position: 'left center'
		},
		'how-to-find-your-ring-size-at-home': {
			src: '/ryans-jewels/home/campaign/oval-halo-hand-v1.webp',
			alt: 'An oval halo diamond ring worn on the hand',
			width: 1100, height: 1375, position: 'center 40%'
		},
		'diamond-shapes-guide': {
			src: '/ryans-jewels/home/spotlights/studio-engagement-rings-natural-v2.webp',
			alt: 'A round diamond solitaire showing its cut and setting on natural stone',
			width: 1122, height: 1402, position: 'center 35%'
		}
	}
</script>

<section id="ryan-journal" class="rj-home-journal" aria-labelledby="rj-journal-title">
	<header class="rj-journal-header">
		<div>
			<p class="rj-journal-eyebrow">From the jeweler’s desk</p>
			<h2 id="rj-journal-title">The Ryan journal.</h2>
			<p class="rj-journal-intro">A little inspiration for thoughtful holiday giving.</p>
		</div>
		<a class="rj-journal-all" href="/blog">Explore all stories <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" /></a>
	</header>

	<div class="rj-journal-grid">
		{#each ryansBlogPosts.slice(0, 3) as post, index (post.slug)}
			{@const preview = previews[post.slug]}
			<article class="rj-journal-story">
				<a class="rj-journal-story-link" href={`/blog/${post.slug}`}>
					<div class="rj-journal-image">
						<img src={preview?.src || post.imageUrl} alt={preview?.alt || post.title} width={preview?.width} height={preview?.height} style:object-position={preview?.position || 'center'} loading="lazy" decoding="async" />
					</div>
					<div class="rj-journal-copy">
						<p class="rj-journal-category"><span>{post.tags[0]}</span><span class="rj-journal-number" aria-hidden="true">0{index + 1}</span></p>
						<h3>{post.title}</h3>
						<p class="rj-journal-excerpt">{post.excerpt}</p>
						<span class="rj-journal-read">Read the guide <ArrowRight size={18} strokeWidth={1.4} aria-hidden="true" /></span>
					</div>
				</a>
			</article>
		{/each}
	</div>
</section>

<style>
	.rj-home-journal { padding: 56px var(--rh-gutter, 80px) 40px; background: #fff; color: var(--rh-ink, #292f29); scroll-margin-top: 160px; }
	.rj-home-journal :is(h2, h3, p) { margin: 0; }
	.rj-journal-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 28px; padding-top: 20px; border-top: 1px solid var(--rh-rule, #dedfd8); }
	.rj-journal-eyebrow, .rj-journal-category { color: #65695e; font-size: 11px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	.rj-journal-category { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
	.rj-journal-number { color: #8c877b; font-family: var(--font-heading, Georgia, serif) !important; font-size: 14px; letter-spacing: 0; }
	.rj-journal-eyebrow { margin-bottom: 10px !important; font-size: 11px; }
	.rj-home-journal h2 { color: inherit; font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	.rj-journal-intro { margin-top: 10px !important; color: var(--rh-muted, #64675f); font-size: 15px; line-height: 1.75; }
	.rj-journal-all { display: inline-flex; flex-shrink: 0; min-height: 44px; align-items: center; gap: 18px; color: inherit; font-size: 14px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px; }
	.rj-journal-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px clamp(32px, 3vw, 56px); }
	.rj-journal-story { min-width: 0; }
	.rj-journal-story:first-child { grid-row: span 2; }
	.rj-journal-story:nth-child(3) { padding-top: 24px; border-top: 1px solid var(--rh-rule, #dedfd8); }
	.rj-journal-story-link { display: grid; grid-template-columns: minmax(0, .5fr) minmax(0, 1fr); align-items: center; gap: 24px; height: 100%; color: inherit; text-decoration: none; }
	.rj-journal-story:first-child .rj-journal-story-link { display: block; }
	.rj-journal-image { overflow: hidden; aspect-ratio: 1; background: var(--rh-card-surface, #f5f5f2); }
	.rj-journal-image img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 450ms ease; }
	.rj-journal-story:first-child .rj-journal-image { aspect-ratio: 2.3; }
	.rj-journal-story:first-child .rj-journal-copy { padding-top: 18px; }
	.rj-home-journal h3 { margin-top: 12px; color: inherit; font: 400 clamp(23px, 1.8vw, 30px)/1.3 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; letter-spacing: -.025em; text-wrap: balance; }
	.rj-journal-story:first-child h3 { max-width: 32ch; font-size: clamp(27px, 2vw, 33px); }
	.rj-journal-excerpt { max-width: 62ch; margin-top: 10px !important; color: var(--rh-muted, #64675f); font-size: 14px; line-height: 1.75; }
	.rj-journal-read { display: inline-flex; min-height: 44px; align-items: center; gap: 24px; margin-top: 6px; font-size: 13px; }
	.rj-journal-read :global(svg) { transition: transform 220ms ease; }
	.rj-journal-story-link:hover .rj-journal-image img { transform: scale(1.025); }
	.rj-journal-story-link:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
	.rj-journal-story-link:hover .rj-journal-read :global(svg) { transform: translateX(4px); }
	.rj-home-journal a:focus-visible { outline: 2px solid #795f33; outline-offset: 6px; }
	@media (max-width: 1100px) {
		.rj-home-journal { padding-block: 48px 32px; }
		.rj-journal-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
		.rj-journal-story:first-child { grid-column: 1 / -1; grid-row: auto; }
		.rj-journal-story:first-child .rj-journal-story-link { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
		.rj-journal-story:first-child .rj-journal-image { aspect-ratio: 1.3; }
		.rj-journal-story:first-child .rj-journal-copy { padding: 0; }
		.rj-journal-story:not(:first-child) .rj-journal-story-link { display: block; }
		.rj-journal-story:not(:first-child) .rj-journal-copy { padding-top: 22px; }
		.rj-journal-story:nth-child(3) { padding-top: 0; border: 0; }
		.rj-journal-story:not(:first-child) .rj-journal-image { aspect-ratio: 1.5; }
	}
	@media (max-width: 639px) {
		.rj-home-journal { padding-block: 36px 28px; }
		.rj-journal-header { align-items: flex-start; flex-direction: column; gap: 16px; margin-bottom: 24px; }
		.rj-journal-eyebrow { font-size: 11px; margin-bottom: 12px !important; }
		.rj-home-journal h2 { font-size: 29px; }
		.rj-journal-intro { font-size: 14px; }
		.rj-journal-grid { grid-template-columns: minmax(0, 1fr); gap: 36px; }
		.rj-journal-story:first-child .rj-journal-story-link { display: block; }
		.rj-journal-story:first-child .rj-journal-image { aspect-ratio: 1.5; }
		.rj-journal-story:first-child .rj-journal-copy { padding-top: 22px; }
		.rj-home-journal h3, .rj-journal-story:first-child h3 { font-size: 25px; }
	}
	@media (prefers-reduced-motion: reduce) { .rj-journal-image img, .rj-journal-read :global(svg) { transition: none; } }
</style>
