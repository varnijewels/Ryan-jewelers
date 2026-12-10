<script lang="ts">
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte'
	const gifts = [
		{ title: 'A little everyday sparkle.', description: 'For the one who makes ordinary days feel special.', category: 'Earrings', image: 'left', href: '/products?categories=women', position: 'center 45%' },
		{ title: 'Something to keep close.', description: 'A meaningful pendant. A little reminder of you.', category: 'Pendants', image: 'center', href: '/products?categories=pendants', position: 'center 75%' },
		{ title: 'A moment to remember.', description: 'For the question, the promise, and everything after.', category: 'Rings', image: 'right', href: '/products?categories=engagement', position: 'center 60%' }
	]
</script>

<section class="rh-christmas-gifts" id="rh-christmas-gifts" aria-labelledby="rh-christmas-gifts-title">
	<header>
		<div class="gift-heading"><p class="gift-eyebrow"><img src="/ryans-jewels/holiday/button-evergreen-berry-v2.webp" alt="" width="32" height="32" aria-hidden="true" />The Christmas gift guide</p>
		<h2 id="rh-christmas-gifts-title">For every name <em>on your list.</em></h2></div>
		<p class="gift-intro">Little surprises. Big feelings. Find a piece that says, “I thought of you.”</p>
	</header>
	<div class="gift-grid" aria-label="Christmas jewelry gift ideas">
		{#each gifts as gift (gift.category)}
			<article class="gift-card">
				<a href={gift.href} aria-label={`Shop ${gift.category.toLowerCase()} for Christmas`}>
					<div class="gift-photo"><img src={`/ryans-jewels/home/christmas/christmas-triptych-${gift.image}-v1.webp`} alt={`${gift.category} styled for Christmas gifting`} width="640" height="800" style:object-position={gift.position} loading="lazy" decoding="async" /><span class="gift-category">{gift.category}</span></div>
					<div class="gift-copy"><h3>{gift.title}</h3><p>{gift.description}</p><span class="gift-link">Find their gift <ArrowUpRight size={17} strokeWidth={1.3} aria-hidden="true" /></span></div>
				</a>
			</article>
		{/each}
	</div>
	<footer><span class="swipe-hint">Swipe to find their kind of sparkle.</span><a href="#rh-watches">A gift that keeps time. Explore watches <ArrowRight size={17} strokeWidth={1.3} aria-hidden="true" /></a></footer>
</section>

<style>
	.rh-christmas-gifts { width: calc(100% - var(--rh-gutter, 80px) * 2); margin: 0 auto; padding: 0 0 64px; color: #29372e; scroll-margin-top: 150px; }
	header { display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; margin: 0 0 32px; text-align: left; }
	.gift-heading { min-width: 0; }
	.gift-eyebrow { display: flex; align-items: center; justify-content: flex-start; gap: 10px; margin: 0 0 16px; color: var(--rj-season-berry, #813c46); font-size: 11px; font-weight: 500; line-height: 1.6; letter-spacing: .13em; text-transform: uppercase; }
	.gift-eyebrow img { width: 32px; height: 32px; object-fit: contain; }
	.rh-christmas-gifts h2 { margin: 0; font: 400 clamp(30px, 2.65vw, 46px)/1.22 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
	h2 em { display: inline-block; color: #8b6a32; font-family: inherit !important; font-weight: 400; }
	.gift-intro { flex: 0 1 350px; max-width: 350px; margin: 0; color: #64675f; font-size: 14px; line-height: 1.75; }
	.gift-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
	.gift-card { min-width: 0; overflow: hidden; border: 1px solid var(--rj-season-line, #e6dcc9); border-radius: 12px; background: #fff; }
	.gift-card > a { display: flex; flex-direction: column; height: 100%; color: inherit; text-decoration: none; }
	.gift-photo { position: relative; aspect-ratio: 1 / 1.05; overflow: hidden; background: #ece4d6; }
	.gift-photo > img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 350ms ease; }
	.gift-category { position: absolute; bottom: 18px; left: 20px; padding: 7px 13px; border: 1px solid #fff8e7b3; border-radius: 3px; background: #fff8edec; color: #43503c; font-size: 11px; line-height: 1.5; letter-spacing: .06em; }
	.gift-copy { display: flex; flex: 1; flex-direction: column; padding: 24px; }
	.gift-copy h3 { margin: 0; font: 400 clamp(22px, 2vw, 28px)/1.3 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; letter-spacing: -.02em; }
	.gift-copy p { max-width: 290px; min-height: 44px; margin: 12px 0 14px; color: #686a60; font-size: 13px; line-height: 1.7; }
	.gift-link { margin-top: auto; display: inline-flex; min-height: 34px; align-items: center; gap: 18px; color: #6e343d; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
	footer { display: flex; align-items: center; justify-content: flex-end; gap: 20px; margin-top: 16px; }
	footer a { display: inline-flex; min-height: 44px; align-items: center; gap: 16px; color: #43553f; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
	.swipe-hint { display: none; }
	a:focus-visible { outline: 2px solid #813c46; outline-offset: -4px; }
	footer a:focus-visible { outline-offset: 5px; }
	@media (hover: hover) { .gift-card > a:hover .gift-photo > img { transform: scale(1.035); } }
	@media (max-width: 1100px) { .gift-grid { gap: 18px; } .gift-copy { padding: 20px; } }
	@media (max-width: 767px) {
		.rh-christmas-gifts { padding: 0 0 40px; }
		header { display: block; margin-bottom: 26px; }
		.rh-christmas-gifts h2 { font-size: 29px; }
		.gift-intro { max-width: 440px; margin-top: 14px; font-size: 14px; }
		.gift-grid { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 86%; gap: 16px; overflow-x: auto; padding-bottom: 12px; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: #bcaa85 #f5f0e6; }
		.gift-card { scroll-snap-align: start; }
		.gift-photo { aspect-ratio: 1 / .95; }
		.gift-copy { padding: 22px; }
		.gift-copy h3 { font-size: 25px; }
		footer { align-items: flex-start; flex-direction: column; gap: 8px; margin-top: 8px; }
		.swipe-hint { display: block; color: #77796d; font-size: 11px; }
		footer a { gap: 12px; font-size: 12px; line-height: 1.6; }
	}
	@media (prefers-reduced-motion: reduce) { .gift-photo > img { transition: none; } }
</style>
