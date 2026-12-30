<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte'
	import { diamondShapes } from './home-content.js'
	const shapes = diamondShapes
	const descriptions: Record<string, string> = { round: 'A forever classic', oval: 'Softly distinctive', radiant: 'Made to stand out', pear: 'A little unexpected', cushion: 'Romance, reimagined', emerald: 'Quiet confidence', princess: 'A modern love story', asscher: 'Custom design', marquise: 'Grace in every angle', heart: 'Unmistakably romantic' }
	let ready = $state<Record<string, boolean>>({})
	function preparePreview(image: HTMLImageElement, key: string) {
		const update = () => { ready = { ...ready, [key]: image.complete && image.naturalWidth > 0 } }
		image.addEventListener('load', update)
		image.addEventListener('error', update)
		update()
		return { destroy() { image.removeEventListener('load', update); image.removeEventListener('error', update) } }
	}
</script>

<section class="rh-shapes" aria-labelledby="rh-shapes-title">
	<header>
		<div><p class="eyebrow">The shape of your story</p><h2 id="rh-shapes-title">A shape that speaks <em>for you.</em></h2></div>
		<p class="intro">Start with the diamond. Find your kind of ring.<span>Hover to see it come together.</span></p>
	</header>
	<div class="shape-list">
		{#each shapes as shape, index}
			<a class="shape-card" class:ready={ready[shape.key]} href={shape.key === 'asscher' ? '/#rj-enq' : shape.href + '&categories=engagement'} aria-label={shape.key === 'asscher' ? 'Create an Asscher diamond ring' : `Shop ${shape.label.toLowerCase()} diamond rings`}>
				<span class="shape-number" aria-hidden="true">0{index + 1}</span>
				<div class="shape-media">
					<picture><source type="image/avif" srcset="/ryans-jewels/shapes/real/{shape.key}-160.avif 160w, /ryans-jewels/shapes/real/{shape.key}-320.avif 320w" sizes="(hover: none) 32px, 104px" /><img class="shape-diamond" src="/ryans-jewels/shapes/real/{shape.key}.jpg" alt="" width="88" height="88" loading="lazy" decoding="async" /></picture>
					<img class="shape-ring" use:preparePreview={shape.key} src="/ryans-jewels/home/shapes/{shape.key}-ring.webp" alt="{shape.label} diamond ring preview" width="600" height="600" loading="lazy" decoding="async" />
				</div>
				<div class="shape-caption"><h3>{shape.label}</h3><ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></div>
				<p class="shape-description">{descriptions[shape.key]}</p>
			</a>
		{/each}
	</div>
	<footer><span>A single shape. So many ways to make it yours.</span><a href="/ring-builder">Create your ring <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></footer>
</section>

<style>
	.rh-shapes { width: calc(100% - var(--rh-gutter, 80px) * 2); margin-inline: auto; padding-block: 12px 64px; color: #292f29; }
	header { display: flex; justify-content: space-between; align-items: end; gap: 28px; margin-bottom: 28px; }
	.eyebrow { margin: 0 0 12px; color: #65695e; font-size: 11px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
	h2 { margin: 0; font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
	h2 em { font-family: inherit; font-weight: 400; }
	.intro { max-width: 300px; margin: 0 0 3px; color: #64675f; font-size: 14px; line-height: 1.7; }
	.intro span { display: block; color: #7c8175; font-size: 12px; }
	.shape-list { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }
	.shape-card { position: relative; min-width: 0; padding: 18px 18px 20px; border: 1px solid #eeeee7; border-radius: 12px; background: #f5f5f1; color: inherit; text-decoration: none; transition: background 240ms, border-color 240ms; }
	.shape-number { position: absolute; top: 15px; left: 17px; color: #929587; font-size: 10px; letter-spacing: .08em; }
	.shape-media { position: relative; height: clamp(124px, 11vw, 188px); margin: 4px 0 14px; }
	.shape-media picture { display: contents; }
	.shape-media img { position: absolute; display: block; object-fit: contain; mix-blend-mode: multiply; transition: opacity 300ms ease, transform 400ms ease; }
	.shape-diamond { width: 104px; height: 116px; max-width: 64%; top: 50%; left: 50%; transform: translate(-50%, -50%); }
	.shape-ring { inset: 0; width: 100%; height: 100%; opacity: 0; transform: scale(.92); }
	.shape-caption { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
	h3 { margin: 0; font: 400 22px/1.3 var(--font-heading, Georgia, serif); letter-spacing: -.025em; }
	.shape-caption :global(svg) { color: #737b67; flex-shrink: 0; transition: transform 240ms; }
	.shape-description { margin: 7px 0 0; color: #777d6d; font-size: 11px; line-height: 1.5; }
	.shape-card.ready:focus-visible .shape-diamond { opacity: 0; transform: translate(-50%, -50%) scale(.8); }
	.shape-card.ready:focus-visible .shape-ring { opacity: 1; transform: none; }
	.shape-card:focus-visible, footer a:focus-visible { outline: 2px solid #795f33; outline-offset: 4px; }
	footer { display: flex; justify-content: space-between; gap: 20px; align-items: center; margin-top: 22px; color: #747b6a; font-size: 12px; }
	footer a { display: inline-flex; align-items: center; gap: 20px; min-height: 44px; color: #293b2d; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
	@media (hover: hover) { .shape-card:hover { border-color: #b9b9a4; background: #eeefe8; } .shape-card.ready:hover .shape-diamond { opacity: 0; transform: translate(-50%, -50%) scale(.8); } .shape-card.ready:hover .shape-ring { opacity: 1; transform: none; } .shape-card:hover .shape-caption :global(svg) { transform: translate(2px, -2px); } }
	@media (max-width: 1100px) { .shape-list { grid-template-columns: repeat(3, minmax(0, 1fr)); } .rh-shapes { padding-bottom: 48px; } header { align-items: start; } }
	@media (max-width: 639px) { header { display: block; margin-bottom: 22px; } h2 { font-size: 29px; } .intro { margin-top: 14px; font-size: 13px; } .intro span { display: none; } .shape-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .shape-card { padding: 16px 14px; } .shape-media { margin-bottom: 12px; } h3 { font-size: 22px; } footer { align-items: start; margin-top: 16px; } footer > span { max-width: 160px; line-height: 1.6; } footer a { flex-shrink: 0; gap: 8px; min-height: 32px; } }
	@media (hover: none) { .ready .shape-ring { opacity: 1; transform: none; } .ready .shape-diamond { top: 0; right: 0; left: auto; width: 32px; height: 36px; transform: none; } }
	@media (prefers-reduced-motion: reduce) { .shape-card, .shape-media img, .shape-caption :global(svg) { transition: none; } }
</style>
