<script lang="ts">
	import { ArrowUpRight, LoaderCircle } from '@lucide/svelte'
	import { Button } from '$lib/components/ui/button'
	import { Input } from '$lib/components/ui/input'
	import { NewsletterRenderer } from '$lib/core/composables/index.js'
	import { ryansJewelsFooter } from './footer-content.js'
	import { ryanContact } from './contact-content.js'

	let {
		description = ryansJewelsFooter.description,
		brandName = ryansJewelsFooter.brandName
	}: { description?: string; brandName?: string } = $props()

	let email = $state('')
	let agreed = $state(false)
	const { columns, newsletter, legal } = ryansJewelsFooter
</script>

<footer class="rj-foot" aria-label={`${brandName} footer`}>
	<div class="rj-foot-content">
		<div class="rj-foot-main">
			<div class="rj-foot-intro">
				<div class="rj-foot-brand-block">
					<p class="rj-foot-season">With love, this Christmas.</p>
					<a class="rj-foot-brand rj-foot-brand-name" href="/" aria-label={`${brandName} home`}>{brandName}</a>
					<address class="rj-foot-contact">
						<a href={ryanContact.directionsHref} target="_blank" rel="noopener noreferrer">
							<span>{ryanContact.address}</span>
							<span>{ryanContact.city}</span>
						</a>
						<a class="rj-foot-phone" href={ryanContact.phoneHref}>{ryanContact.phone}</a>
					</address>
					<p class="rj-foot-description">{description}</p>
					<Button href="/contact-us" variant="plain" class="rj-foot-visit">
						Visit our showroom <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" />
					</Button>
				</div>

				<div class="rj-foot-news">
					<NewsletterRenderer bind:email>
						{#snippet content({ loadingForSubmitting, subscribeToNewsletter })}
							<form
								class="rj-foot-newsletter"
								aria-label="Newsletter"
								onsubmit={(event) => {
									event.preventDefault()
									if (agreed && !loadingForSubmitting) subscribeToNewsletter()
								}}
							>
								<label class="rj-foot-email-label" for="rj-foot-email">{newsletter.title}</label>
								<div class="rj-foot-email-row">
									<Input
										class="rj-foot-email"
										id="rj-foot-email"
										name="email"
										type="email"
										autocomplete="email"
										required
										placeholder={newsletter.placeholder}
										bind:value={email}
									/>
									<Button
										class="rj-foot-submit"
										variant="plain"
										type="submit"
										aria-label="Subscribe"
										disabled={loadingForSubmitting || !agreed}
										aria-busy={loadingForSubmitting}
									>
										{#if loadingForSubmitting}
											<LoaderCircle class="rj-foot-spinner" size={20} aria-hidden="true" />
										{:else}
											<ArrowUpRight size={20} strokeWidth={1.4} aria-hidden="true" />
										{/if}
									</Button>
								</div>
								<label class="rj-foot-consent">
									<input type="checkbox" required bind:checked={agreed} />
									<span>I agree to the <a href="/terms-and-conditions">Terms &amp; Conditions</a>.</span>
								</label>
								<p class="rj-foot-note">{newsletter.note}<a href={newsletter.noteHref}>{newsletter.noteLink}</a></p>
							</form>
						{/snippet}
					</NewsletterRenderer>
				</div>
			</div>

			<div class="rj-foot-navigation">
				{#each columns as column (column.title)}
					<nav class="rj-foot-column" aria-label={column.title}>
						<h2>{column.title}</h2>
						<ul>
							{#each column.links as link (link.href + link.label)}
								<li><a href={link.href}>{link.label}</a></li>
							{/each}
						</ul>
					</nav>
				{/each}
			</div>
		</div>

		<div class="rj-foot-meta">
			<nav class="rj-foot-policies" aria-label="Legal">
				{#each legal.links as link (link.label)}<a href={link.href}>{link.label}</a>{/each}
			</nav>
			<p>© {legal.year} {brandName}. {legal.rights}</p>
		</div>

		<div class="rj-foot-wordmark-frame" aria-hidden="true">
			<div
				class="rj-foot-wordmark"
				role="presentation"
				onpointermove={(event) => {
					const bounds = event.currentTarget.getBoundingClientRect()
					event.currentTarget.style.setProperty('--light-x', `${event.clientX - bounds.left}px`)
					event.currentTarget.style.setProperty('--light-y', `${event.clientY - bounds.top}px`)
				}}
			>
				<svg viewBox="0 0 1200 190" focusable="false">
					<text x="0" y="145" textLength="1200" lengthAdjust="spacingAndGlyphs">{brandName}</text>
				</svg>
				<svg class="rj-foot-wordmark-light" viewBox="0 0 1200 190" focusable="false">
					<text x="0" y="145" textLength="1200" lengthAdjust="spacingAndGlyphs">{brandName}</text>
				</svg>
			</div>
		</div>
	</div>
</footer>

<style>
	.rj-foot {
		color: var(--rj-ink, #404040);
		background: var(--rj-cream, #faf6ea);
		border-top: 1px solid var(--rj-rule, #e1d6be);
		font-family: var(--font-body, 'Figtree', sans-serif);
	}
	.rj-foot a { text-decoration: none; }
	.rj-foot-content { max-width: 1880px; margin-inline: auto; padding-inline: 60px; }
	.rj-foot-main { display: grid; grid-template-columns: 1fr 1fr; }
	.rj-foot-intro { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 32px; min-width: 0; padding: 64px 48px 48px 0; }
	.rj-foot-brand-block { min-width: 0; }
	.rj-foot-brand {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-bottom: 24px;
		color: #987425;
		font: 400 30px/1.2 'Inria Serif', var(--font-heading, serif);
		font-size: clamp(24px, 1.6vw, 30px);
		letter-spacing: .06em;
		text-transform: uppercase;
	}
	.rj-foot-contact { color: var(--rj-ink-2, #606060); font-size: 14px; font-style: normal; line-height: 1.8; }
	.rj-foot-contact span { display: block; }
	.rj-foot-contact .rj-foot-phone { display: inline-flex; align-items: center; min-height: 44px; margin-top: 4px; color: var(--rj-heading, #202020); }
	.rj-foot-description { max-width: 400px; margin: 20px 0 24px; font: 400 18px/1.5 var(--font-heading, serif); }
	.rj-foot-description, .rj-foot-wordmark text { font-family: var(--font-heading, serif) !important; }
	.rj-foot :global(.rj-foot-visit) {
		justify-content: space-between;
		gap: 36px;
		min-height: 48px;
		padding: 12px 24px;
		border: 1px solid #896b2c;
		border-radius: 3px;
		background: #896b2c;
		color: #fff;
		font-size: 14px;
		font-weight: 400;
	}
	.rj-foot :global(.rj-foot-visit:hover) { background: #71551f; }
	.rj-foot-news { min-width: 0; padding-top: 8px; }
	.rj-foot-newsletter { max-width: 400px; margin: 0; }
	.rj-foot-email-label { display: block; margin-bottom: 10px; color: #896b2c; font-size: 18px; font-weight: 700; }
	.rj-foot-email-row { display: flex; align-items: center; border-bottom: 1px solid #ac8735; }
	.rj-foot :global(.rj-foot-email) {
		flex: 1;
		min-width: 0;
		height: 52px;
		padding: 10px 4px;
		border: 0;
		border-radius: 0;
		box-shadow: none;
		background: transparent;
		color: var(--rj-heading, #202020);
		font: inherit;
		font-size: 16px;
	}
	.rj-foot :global(.rj-foot-email::placeholder) { color: var(--rj-ink-2, #606060); opacity: 1; }
	.rj-foot :global(.rj-foot-submit) { flex: 0 0 48px; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 0; background: transparent; color: #8b6b29; box-shadow: none; }
	.rj-foot :global(.rj-foot-submit:hover:not(:disabled)) { background: #eadcb8; }
	.rj-foot :global(.rj-foot-submit:disabled) { opacity: .45; }
	.rj-foot-consent { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 8px; color: var(--rj-ink-2, #606060); font-size: 12px; cursor: pointer; }
	.rj-foot-consent input { flex-shrink: 0; width: 16px; height: 16px; margin: 0; accent-color: #987425; }
	.rj-foot-consent a, .rj-foot-note a { text-decoration: underline; text-underline-offset: 3px; }
	.rj-foot-note { margin: 0; color: var(--rj-ink-2, #606060); font-size: 12px; line-height: 1.7; }
	.rj-foot-navigation { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-content: center; justify-items: center; gap: 28px; padding: 64px 48px; border-left: 1px solid var(--rj-rule, #e1d6be); }
	.rj-foot-column { min-width: 0; text-align: left; }
	.rj-foot-column h2 { margin: 0 0 8px; color: #896b2c; font: 500 16px/1.6 var(--font-body, sans-serif); letter-spacing: .14em; text-transform: uppercase; }
	.rj-foot-column ul { margin: 0; padding: 0; list-style: none; }
	.rj-foot-column a { display: inline-flex; align-items: center; min-height: 37px; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
	.rj-foot-contact a, .rj-foot-column a, .rj-foot-policies a, .rj-foot-note a, .rj-foot-consent a { color: inherit; }
	.rj-foot a:not(.rj-foot-brand):hover { text-decoration: underline; text-underline-offset: 4px; }
	.rj-foot :global(:focus-visible) { outline: 2px solid #8b6b29; outline-offset: 4px; box-shadow: none; }
	.rj-foot-meta { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding-block: 24px; border-top: 1px solid var(--rj-rule, #e1d6be); color: var(--rj-ink-2, #606060); font-size: 14px; }
	.rj-foot-policies { display: flex; flex-wrap: wrap; gap: 0 24px; }
	.rj-foot-policies a { display: inline-flex; align-items: center; min-height: 44px; }
	.rj-foot-meta p { margin: 0; }
	.rj-foot-wordmark-frame { padding-block: 16px 24px; border-top: 1px solid var(--rj-rule, #e1d6be); overflow: hidden; container-type: inline-size; }
	.rj-foot-wordmark { position: relative; color: #dfcfa8; font: 400 160px/1 var(--font-heading, serif); letter-spacing: -.06em; text-transform: uppercase; user-select: none; }
	.rj-foot-wordmark svg { width: 100%; height: auto; }
	.rj-foot-wordmark > svg:first-child { display: block; }
	.rj-foot-wordmark text { fill: currentColor; }
	.rj-foot-wordmark-light { display: none; position: absolute; inset: 0; color: #987425; opacity: 0; mask-image: radial-gradient(ellipse 180px 150px at var(--light-x, 50%) var(--light-y, 50%), #000 12%, transparent 100%); transition: opacity .25s ease; pointer-events: none; }
	.rj-foot :global(.rj-foot-spinner) { animation: rj-foot-spin .8s linear infinite; }
	@keyframes rj-foot-spin { to { transform: rotate(360deg); } }
	@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
		.rj-foot-wordmark-light { display: block; }
		.rj-foot-wordmark:hover .rj-foot-wordmark-light { opacity: 1; }
	}
	@media (max-width: 1199px) {
		.rj-foot-content { padding-inline: 40px; }
		.rj-foot-main { grid-template-columns: 1fr; }
		.rj-foot-intro { gap: 48px; padding: 48px 0 40px; }
		.rj-foot-navigation { padding: 36px 0; border-left: 0; border-top: 1px solid var(--rj-rule, #e1d6be); }
		.rj-foot-meta { align-items: start; flex-direction: column; gap: 8px; }
	}
	@media (pointer: coarse) {
		.rj-foot-column a { min-height: 44px; }
	}
	@media (max-width: 639px) {
		.rj-foot-content { padding-inline: 24px; }
		.rj-foot-intro { display: block; padding: 40px 0 24px; }
		.rj-foot-brand { margin-bottom: 20px; font-size: 26px; }
		.rj-foot-news { padding-top: 32px; }
		.rj-foot-newsletter { max-width: none; }
		.rj-foot-navigation { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 24px; padding-block: 32px; }
		.rj-foot-column:last-child { grid-column: 1 / -1; }
		.rj-foot-column:last-child ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 24px; }
		.rj-foot-policies { gap: 0 20px; }
		.rj-foot-meta { padding-block: 20px; }
		.rj-foot-wordmark-frame { padding-block: 16px 20px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.rj-foot :global(.rj-foot-spinner) { animation: none; }
	}
</style>
