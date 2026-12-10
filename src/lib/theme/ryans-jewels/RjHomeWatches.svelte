<script lang="ts">
	import { ArrowRight, ArrowUpRight, Watch } from '@lucide/svelte'
</script>

<section class="rh-watches" id="rh-watches" aria-labelledby="rh-watches-title">
	<div class="watch-panel">
		<div class="watch-copy">
			<p class="watch-eyebrow"><Watch size={19} strokeWidth={1.2} aria-hidden="true" />The Christmas watch edit</p>
			<h2 id="rh-watches-title">A gift for<br /><em>every second.</em></h2>
			<p class="watch-intro">For milestone moments and the everyday in between. Let’s find a timepiece that feels like them.</p>
			<div class="watch-rule" aria-hidden="true"><span></span><img src="/ryans-jewels/holiday/button-evergreen-berry-v2.webp" alt="" width="56" height="38" /><span></span></div>
			<p class="watch-guidance">Speak with our Salisbury team about watch styles and availability.</p>
			<div class="watch-actions"><a class="rh-button watch-cta" href="/contact-us">Enquire about watches <ArrowRight size={17} strokeWidth={1.4} aria-hidden="true" /></a><a class="watch-visit" href="#rh-store">Visit our showroom <ArrowUpRight size={16} strokeWidth={1.3} aria-hidden="true" /></a></div>
		</div>
		<picture class="watch-media"><source media="(max-width: 639px)" srcset="/ryans-jewels/home/christmas/watch-gift-editorial-v1-mobile.webp" /><img src="/ryans-jewels/home/christmas/watch-gift-editorial-v1.webp" alt="A two-tone watch on an ivory cushion with burgundy ribbon and evergreen Christmas details" width="1200" height="800" loading="lazy" decoding="async" /></picture>
	</div>
</section>

<style>
	.rh-watches { width: calc(100% - var(--rh-gutter, 80px) * 2); margin-inline: auto; padding-bottom: 64px; scroll-margin-top: 150px; }
	.watch-panel { position: relative; display: flex; align-items: center; min-height: 650px; overflow: hidden; border-radius: 12px; background: var(--rj-season-pine, #254638); }
	.watch-copy { position: relative; z-index: 1; width: 45%; min-width: 0; padding: 52px clamp(28px, 3.5vw, 62px); color: #fff6e6; }
	.watch-eyebrow { display: flex; align-items: center; gap: 9px; margin: 0 0 23px; color: #e5d4b0; font-size: 11px; font-weight: 500; line-height: 1.7; letter-spacing: .12em; text-transform: uppercase; }
	.watch-eyebrow :global(svg) { flex-shrink: 0; }
	.rh-watches .watch-copy h2 { margin: 0; color: #fff6e6; font: 400 clamp(36px, 3.4vw, 54px)/1.15 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	h2 em { color: #e6c88d; font-family: inherit !important; font-weight: 400; }
	.watch-intro { max-width: 350px; margin: 24px 0 0; color: #eee6d7; font-size: 15px; line-height: 1.8; }
	.watch-rule { display: flex; align-items: center; gap: 13px; width: 150px; margin: 24px 0 15px; }
	.watch-rule span { height: 1px; flex: 1; background: #d9c28e66; }
	.watch-rule img { display: block; width: 56px; height: 38px; }
	.watch-guidance { max-width: 330px; margin: 0; color: #d4ddcb; font-size: 12px; line-height: 1.75; }
	.watch-actions { display: flex; align-items: flex-start; flex-direction: column; gap: 13px; margin-top: 26px; }
	.watch-cta { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; gap: 20px; padding: 13px 21px; border: 1px solid #957025; border-radius: 5px; background: #957025; color: #fff; font-size: 13px; font-weight: 500; line-height: 1.5; text-decoration: none; }
	.watch-visit { display: inline-flex; min-height: 40px; align-items: center; gap: 12px; color: #f6eedf; font-size: 12px; text-decoration: underline; text-underline-offset: 5px; }
	.watch-media { position: absolute; inset: 0; display: block; overflow: hidden; }
	.watch-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #181818e6 0%, #181818c7 25%, #18181899 33%, #18181800 45%); }
	.watch-media img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; object-position: center; }
	.rh-watches .watch-actions a:focus-visible { outline: 2px solid #f5dca4; outline-offset: 5px; }
	@media (max-width: 1100px) { .watch-panel { min-height: 500px; } .watch-media::after { background: linear-gradient(90deg, #181818e6 0%, #181818c7 30%, #18181899 40%, #18181800 54%); } .watch-copy { padding: 24px var(--rh-gutter, 32px); } .watch-rule { margin-block: 16px 10px; } .watch-actions { gap: 8px; margin-top: 20px; } .rh-watches .watch-copy h2 { font-size: 38px; } .watch-eyebrow { font-size: 10px; letter-spacing: .08em; } .watch-intro { font-size: 14px; } }
	@media (max-width: 767px) { .watch-panel { align-items: flex-end; } .watch-media::after { background: linear-gradient(180deg, #18181800 20%, #18181873 35%, #181818c7 48%, #181818eb 100%); } .watch-copy { width: 100%; padding: 300px var(--rh-gutter, 24px) 40px; } .rh-watches .watch-copy h2 { font-size: 39px; } .watch-intro { max-width: 440px; margin-top: 20px; } .watch-rule { margin-block: 18px 10px; } .watch-actions { gap: 8px; margin-top: 24px; } .watch-cta { width: 100%; } .watch-visit { align-self: center; } .rh-watches { padding-bottom: 40px; } }
	@media (max-width: 390px) { .rh-watches .watch-copy h2 { font-size: 35px; } .watch-cta { gap: 12px; padding-inline: 17px; font-size: 12px; } }
</style>
