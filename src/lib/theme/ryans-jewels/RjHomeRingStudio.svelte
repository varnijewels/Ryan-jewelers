<script lang="ts">
	import { ArrowRight } from '@lucide/svelte'
</script>

<section class="rh-bridal" aria-labelledby="rh-bridal-title">
	<picture class="studio-image">
		<source media="(max-width: 639px)" srcset="/ryans-jewels/home/campaign/custom-ring-catalog-plinths-v1-mobile.webp" />
		<source media="(max-width: 1100px)" srcset="/ryans-jewels/home/campaign/custom-ring-catalog-plinths-v1-portrait.webp" />
		<source type="image/avif" srcset="/ryans-jewels/home/campaign/custom-ring-catalog-plinths-v1.avif" />
		<img src="/ryans-jewels/home/campaign/custom-ring-catalog-plinths-v1.webp" alt="A yellow-gold emerald-cut three-stone ring and men’s channel-set diamond band on tiered fluted ivory plinths" width="1983" height="793" loading="lazy" decoding="async" draggable="false" />
	</picture>
	<div class="studio-copy">
		<p class="studio-eyebrow">The Ryan Ring Studio</p>
		<h2 id="rh-bridal-title">Design your<br /><em>own ring.</em></h2>
		<p class="studio-intro">Choose your diamond, find your setting, and make the details yours. A ring created around you, from the first idea to the final engraving.</p>
		<p class="studio-details">Your diamond <span aria-hidden="true">·</span> Your setting <span aria-hidden="true">·</span> Your gold</p>
		<div class="studio-actions">
			<a class="rh-button studio-cta" href="/ring-builder">Create your ring <ArrowRight size={18} strokeWidth={1.4} aria-hidden="true" /></a>
			<a class="studio-shop" href="/products?categories=engagement">Shop engagement rings</a>
		</div>
		<p class="studio-help">A little guidance? <a href="#rj-enq">Let’s talk about your ring.</a></p>
	</div>
</section>

<style>
	.rh-bridal { position: relative; isolation: isolate; display: flex; align-items: center; width: calc(100% - var(--rh-gutter, 80px) * 2); min-height: clamp(520px, 42vw, 660px); margin: 0 auto 56px; overflow: hidden; border: 1px solid #e2d4b8; border-radius: 12px; background: #fff; color: var(--rj-ink, #404040); }
	p, h2 { margin: 0; }
	.studio-image { position: absolute; inset: 0; z-index: -1; }
	.studio-image img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center; }
	.studio-copy { min-width: 0; width: 44%; margin-left: 56%; padding: 52px clamp(28px, 3.4vw, 64px) 52px 0; }
	.studio-eyebrow { display: flex; align-items: center; gap: 12px; color: #795a20; font-size: 11px; font-weight: 500; line-height: 1.5; letter-spacing: .14em; text-transform: uppercase; }
	.studio-eyebrow::before { content: ''; width: 28px; height: 1px; flex-shrink: 0; background: #b6924c; }
	.rh-bridal .studio-copy h2 { margin-top: 20px; color: #38382f; font: 400 clamp(40px, 3.8vw, 62px)/1.12 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	h2 em { color: #987425; font-family: inherit !important; font-weight: 400; }
	.studio-intro { max-width: 365px; margin-top: 24px; color: var(--rj-ink-2, #606060); font-size: 15px; line-height: 1.8; }
	.studio-details { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; color: #75603a; font-size: 11px; line-height: 1.6; }
	.studio-details span { color: #9a7b3a; }
	.studio-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; margin-top: 28px; }
	.studio-cta { display: inline-flex; min-height: 50px; align-items: center; justify-content: center; gap: 28px; padding: 14px 24px; border: 1px solid #957025; border-radius: 5px; background: #957025; color: #fff; font-size: 14px; font-weight: 500; text-decoration: none; }
	.studio-cta:hover { background: #805e1e; }
	.studio-shop { display: inline-flex; min-height: 44px; align-items: center; color: #45443b; font-size: 12px; text-underline-offset: 6px; text-decoration-color: #987425; }
	.studio-help { margin-top: 18px; color: #756e61; font-size: 11px; line-height: 1.6; }
	.studio-help a { display: inline-flex; min-height: 24px; align-items: center; color: #575145; text-underline-offset: 4px; }
	a:focus-visible { outline: 2px solid #957025; outline-offset: 5px; }
	@media (max-width: 1100px) {
		.rh-bridal { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: 0; margin-bottom: 48px; background: #fff; }
		.studio-image { position: relative; z-index: 0; height: 100%; min-height: 540px; overflow: hidden; }
		.studio-image img { position: absolute; inset: 0; object-position: center; }
		.studio-copy { width: auto; margin: 0; padding: 36px 28px; }
		.rh-bridal .studio-copy h2 { font-size: 38px; }
		.studio-eyebrow { gap: 8px; font-size: 10px; letter-spacing: .1em; }
		.studio-eyebrow::before { width: 18px; }
		.studio-intro { font-size: 14px; }
		.studio-actions { gap: 8px 20px; }
	}
	@media (max-width: 639px) {
		.rh-bridal { display: block; margin-bottom: 40px; }
		.studio-image { display: block; height: clamp(220px, 64vw, 320px); min-height: 0; }
		.studio-image img { object-position: center; }
		.studio-copy { padding: 28px 24px 32px; }
		.rh-bridal .studio-copy h2 { margin-top: 18px; font-size: clamp(34px, 9.5vw, 42px); }
		.studio-intro { margin-top: 18px; font-size: 14px; line-height: 1.75; }
		.studio-details { margin-top: 18px; gap: 6px; font-size: 10px; }
		.studio-actions { align-items: flex-start; flex-direction: column; gap: 8px; margin-top: 24px; }
		.studio-cta { width: 100%; }
		.studio-help { margin-top: 12px; }
	}
</style>
