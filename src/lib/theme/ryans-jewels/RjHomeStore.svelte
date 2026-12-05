<script lang="ts">
	import { ArrowUpRight, Gem, MapPin, PenLine, Phone, Sparkles } from '@lucide/svelte'
	import { ryanContact } from './contact-content.js'
</script>

<section class="rh-store" id="rh-store" aria-labelledby="rh-store-title">
	<div class="store-card">
	<div class="store-scene">
		<div class="store-hero">
			<img class="store-photo" src="/ryans-jewels/store/salisbury-storefront-wide-v1.webp" alt="The Ryan Jewelers storefront and jewelry counters at The Centre at Salisbury" width="2400" height="1800" loading="lazy" decoding="async" />
			<p class="store-location"><MapPin size={15} strokeWidth={1.3} aria-hidden="true" />Salisbury, Maryland</p>
			<div class="store-story">
				<p class="eyebrow">A little Christmas magic, in person.</p>
				<h2 id="rh-store-title">A little closer.<br /><em>A lot more personal.</em></h2>
				<p class="store-intro">Bring their wish list, take a closer look, and find something that makes this Christmas a little more personal.</p>
			</div>
		</div>
		<aside class="store-address" aria-label="Visit Ryan Jewelers in Salisbury">
			<div class="address-eyebrow"><span>Come on in</span><span class="store-monogram" aria-hidden="true">R</span></div>
			<h3>{ryanContact.location}</h3>
			<address>{ryanContact.address}<br />{ryanContact.city}</address>
			<a class="directions-button" href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">Get directions<ArrowUpRight size={17} strokeWidth={1.4} aria-hidden="true" /></a>
			<div class="store-contact"><a href="/contact-us">Store details &amp; hours</a><a href={ryanContact.phoneHref} aria-label="Call Ryan Jewelers at {ryanContact.phone}"><Phone size={14} strokeWidth={1.4} aria-hidden="true" />{ryanContact.phone}</a></div>
		</aside>
	</div>
	<nav class="store-services" aria-label="Explore the Ryan store experience">
		<a href="/products"><Gem size={23} strokeWidth={1.15} aria-hidden="true" /><span><strong>Find your next favorite</strong><span>Take a closer look. Try something on.</span></span><ArrowUpRight size={18} strokeWidth={1.2} aria-hidden="true" /></a>
		<a href="/#rj-enq"><PenLine size={23} strokeWidth={1.15} aria-hidden="true" /><span><strong>Bring an idea to life</strong><span>A personal piece starts with a conversation.</span></span><ArrowUpRight size={18} strokeWidth={1.2} aria-hidden="true" /></a>
		<a href="/services"><Sparkles size={23} strokeWidth={1.15} aria-hidden="true" /><span><strong>Care for what you love</strong><span>Explore jewelry care and repair services.</span></span><ArrowUpRight size={18} strokeWidth={1.2} aria-hidden="true" /></a>
	</nav>
	</div>
</section>

<style>
	.rh-store { width: calc(100% - var(--rh-gutter, 80px) * 2); margin-inline: auto; padding-block: 24px 64px; color: #292f29; scroll-margin-top: 150px; }
	.store-card { overflow: hidden; border-radius: 12px; }
	.store-scene { position: relative; }
	.store-hero { position: relative; isolation: isolate; display: flex; align-items: end; min-height: clamp(540px, 34vw, 660px); overflow: hidden; background: #29352c; }
	.store-photo { position: absolute; inset: 0; z-index: -2; display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; }
	.store-hero::after { position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg, rgb(16 28 21 / 44%), transparent 75%), linear-gradient(0deg, rgb(13 23 18 / 84%), rgb(13 23 18 / 8%) 80%); content: ''; }
	.store-location { position: absolute; top: 30px; left: 40px; display: flex; align-items: center; gap: 8px; margin: 0; color: #fff4e4; font-size: 11px; letter-spacing: .06em; }
	.store-story { width: min(57%, 690px); padding: 48px 40px; color: #fff8eb; }
	.eyebrow { margin: 0 0 15px; color: #e5d7bc; font-size: 11px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
	.rh-store .store-story h2 { margin: 0; color: inherit; font: 400 clamp(40px, 3.15vw, 58px)/1.13 var(--font-heading, Georgia, serif); letter-spacing: -.035em; text-transform: none; }
	h2 em { font-family: inherit !important; font-weight: 400; }
	.store-intro { max-width: 390px; margin: 22px 0 0; color: #eee7d9; font-size: 15px; line-height: 1.75; }
	.store-address { position: absolute; right: 40px; bottom: 40px; width: 330px; padding: 26px; border-radius: 12px; background: #f7f5ed; color: #293b2d; box-sizing: border-box; }
	.address-eyebrow { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; color: #727861; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
	.store-monogram { display: grid; width: 28px; height: 28px; place-items: center; border: 1px solid #b8b89d; border-radius: 50%; font: italic 19px/1 var(--font-heading, Georgia, serif); text-transform: none; }
	h3 { margin: 0 0 12px; color: inherit; font: 400 24px/1.25 var(--font-heading, Georgia, serif); letter-spacing: -.025em; }
	address { color: #666b5d; font-size: 12px; font-style: normal; line-height: 1.8; }
	.directions-button { display: flex; min-height: 46px; justify-content: space-between; align-items: center; gap: 12px; margin-top: 23px; padding: 12px 16px; background: #293b2d; color: #fff8eb; font-size: 13px; text-decoration: none; transition: background 180ms; }
	.directions-button:hover { background: #172a1b; }
	.store-contact { display: flex; flex-direction: column; gap: 15px; margin-top: 17px; }
	.store-contact a { width: fit-content; color: #59634e; font-size: 11px; text-decoration: underline; text-underline-offset: 4px; }
	.store-contact a:last-child { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
	.store-services { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 22px 0; background: #f5f5f1; }
	.store-services > a { display: flex; min-width: 0; align-items: center; gap: 16px; padding: 8px 30px; color: #526047; text-decoration: none; }
	.store-services > a + a { border-left: 1px solid #dfe1d5; }
	.store-services > a > :global(svg:first-child) { flex-shrink: 0; color: #8b805b; }
	.store-services > a > span { min-width: 0; }
	.store-services strong { display: block; margin-bottom: 6px; color: #293b2d; font: 400 20px/1.3 var(--font-heading, Georgia, serif); letter-spacing: -.015em; }
	.store-services span > span { display: block; color: #7b806e; font-size: 11px; line-height: 1.5; }
	.store-services > a > :global(svg:last-child) { flex-shrink: 0; margin-left: auto; transition: transform 180ms; }
	.store-services a:hover > :global(svg:last-child) { transform: translate(2px, -2px); }
	a:focus-visible { outline: 2px solid #917648; outline-offset: 5px; }
	@media (max-width: 1100px) { .store-hero { min-height: 570px; } .store-story { width: 57%; padding: 32px; } .store-location { top: 24px; left: 32px; } .rh-store .store-story h2 { font-size: 43px; } .store-address { right: 24px; bottom: 28px; width: 290px; padding: 23px; } .store-services > a { padding-inline: 20px; gap: 12px; } .store-services strong { font-size: 18px; } }
	@media (max-width: 899px) { .store-hero { min-height: 510px; } .store-story { width: 100%; max-width: 600px; padding: 32px; } .store-intro { max-width: 430px; } .store-address { position: static; display: grid; grid-template-columns: 1fr 1fr; gap: 12px 28px; width: 100%; padding: 26px 32px; } .address-eyebrow { grid-column: 1 / -1; margin-bottom: 0; } h3 { grid-column: 1; margin: 0; } address { grid-column: 1; } .directions-button { grid-column: 2; grid-row: 2; margin: 0; align-self: start; } .store-contact { grid-column: 2; grid-row: 3; margin: 0; } .store-services > a { padding-inline: 18px; } .store-services > a > :global(svg:first-child) { display: none; } }
	@media (max-width: 639px) { .rh-store { padding-block: 12px 40px; } .store-hero { min-height: 480px; } .store-photo { object-position: 65% 45%; } .store-location { top: 23px; left: 24px; font-size: 10px; } .store-story { padding: 28px 24px; } .eyebrow { font-size: 10px; letter-spacing: .1em; } .rh-store .store-story h2 { font-size: 32px; } .store-intro { margin-top: 18px; font-size: 13px; line-height: 1.7; } .store-address { display: block; padding: 24px; } .address-eyebrow { margin-bottom: 16px; } h3 { margin-bottom: 12px; font-size: 25px; } .directions-button { margin-top: 20px; } .store-contact { margin-top: 18px; } .store-services { grid-template-columns: 1fr; padding: 0 24px; } .store-services > a { min-height: 94px; padding: 18px 0; gap: 14px; } .store-services > a + a { border-left: 0; border-top: 1px solid #dfe1d5; } .store-services > a > :global(svg:first-child) { display: block; } .store-services strong { font-size: 20px; } }
	@media (prefers-reduced-motion: reduce) { .directions-button, .store-services > a > :global(svg:last-child) { transition: none; } }
</style>
