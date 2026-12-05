<script lang="ts">
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte'
	import { ryanContact } from './contact-content.js'
	const questions = [
		{ question: 'Can I create a custom piece?', answer: 'Yes. Share your idea for a ring, pendant, or another personal piece using our custom-design form. Our Salisbury team will discuss the design, stones, and setting with you.', href: '#rj-enq', link: 'Tell us about your idea' },
		{ question: 'How long does a custom order take?', answer: 'Timing depends on the design, materials, and work involved. Contact our team for the estimated timeline for your piece before placing a custom order.', href: '/contact-us', link: 'Ask our team' },
		{ question: 'Do you offer jewelry repairs and cleaning?', answer: 'Yes. Our store offers jewelry repairs, professional cleaning and inspection, custom jewelry, and appraisal services. Bring your piece in so our team can assess what it needs.', href: '/services', link: 'Explore our services' },
		{ question: 'How do I choose the right diamond?', answer: 'Compare cut, color, clarity, and carat weight alongside your style and budget. Ask our team about the diamond’s origin and any grading report available for your selection.', href: '/faqs#certification', link: 'Learn about diamond reports' },
		{ question: 'What should I know about returns?', answer: 'Return eligibility depends on the piece, including whether it is custom-made or engraved. Review our return policy and contact our team for instructions before sending anything back.', href: '/shipping-policy#returns', link: 'Read the return policy' },
		{ question: 'Where can I visit Ryan Jewelers?', answer: `Find us at ${ryanContact.location}, ${ryanContact.address}, ${ryanContact.city}. Visit our contact page for store hours, directions, and ways to reach the team.`, href: '/contact-us', link: 'Plan your visit' }
	]
</script>

<section id="ryan-questions" class="rj-home-faq" aria-labelledby="rj-home-faq-heading">
	<div class="home-faq-inner">
		<header>
			<p class="faq-eyebrow">Frequently asked questions</p>
			<h2 id="rj-home-faq-heading">Good questions.<br /><em>Clear answers.</em></h2>
			<p class="faq-intro">A few answers for thoughtful holiday shopping, from our Salisbury team.</p>
			<a class="faq-all" href="/faqs">Explore all FAQs <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" /></a>
			<div class="faq-conversation">
				<span class="faq-monogram" aria-hidden="true">R</span>
				<div><p>Prefer talking it through?</p><a href="/contact-us">Talk to your jeweler <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" /></a></div>
			</div>
		</header>
		<div class="home-faq-list">
			{#each questions as item, index}
				<details name="ryan-home-faq" open={index === 0}>
					<summary><span class="faq-number" aria-hidden="true">0{index + 1}</span><span class="faq-question">{item.question}</span><span class="faq-toggle" aria-hidden="true"></span></summary>
					<div class="faq-answer"><p>{item.answer}</p><a href={item.href}>{item.link} <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" /></a></div>
				</details>
			{/each}
		</div>
	</div>
</section>

<style>
	.rj-home-faq { padding: 24px var(--rh-gutter, 80px) 56px; background: #fff; color: var(--rh-ink, #292f29); scroll-margin-top: 160px; }
	.home-faq-inner { display: grid; grid-template-columns: minmax(0, .78fr) minmax(0, 1.22fr); align-items: start; gap: clamp(32px, 4vw, 72px); margin: auto; padding: 40px; border: 1px solid #e4e5dd; background: #f5f5f1; }
	header { min-width: 0; padding-top: 8px; }
	.faq-eyebrow { margin: 0 0 16px; color: #65695e; font-size: 11px; font-weight: 500; line-height: 1.5; letter-spacing: .12em; text-transform: uppercase; }
	h2 { margin: 0; color: inherit; font: 400 clamp(32px, 2.7vw, 46px)/1.2 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
	h2 em { font-family: inherit !important; font-weight: 400; }
	.faq-intro { max-width: 32ch; margin: 20px 0 16px; color: var(--rh-muted, #64675f); font-size: 15px; line-height: 1.75; }
	.faq-all { display: inline-flex; min-height: 44px; align-items: center; gap: 18px; color: inherit; font-size: 13px; text-decoration: underline; text-underline-offset: 5px; }
	.faq-conversation { display: flex; align-items: center; gap: 16px; width: fit-content; max-width: 100%; margin-top: 32px; padding-top: 24px; border-top: 1px solid #d7dacf; }
	.faq-monogram { display: grid; width: 44px; height: 44px; flex: 0 0 44px; place-items: center; border: 1px solid #b9bda9; border-radius: 50%; color: #566247; font-family: var(--font-heading, Georgia, serif) !important; font-size: 25px; }
	.faq-conversation p { margin: 0 0 4px; color: var(--rh-muted, #64675f); font-size: 13px; line-height: 1.5; }
	.faq-conversation a { display: inline-flex; min-height: 36px; align-items: center; gap: 16px; color: inherit; font-size: 14px; text-decoration: none; }
	.faq-conversation a:hover { text-decoration: underline; text-underline-offset: 5px; }
	.home-faq-list { min-width: 0; }
	details { border-bottom: 1px solid #d7dacf; transition: background-color 180ms; }
	details:first-child { border-top: 1px solid #d7dacf; }
	details[open] { background: #fff; }
	summary { display: grid; grid-template-columns: 24px minmax(0, 1fr) 30px; min-height: 64px; align-items: center; gap: 16px; padding: 14px 18px; color: inherit; list-style: none; cursor: pointer; }
	summary::-webkit-details-marker { display: none; }
	.faq-number { color: #8c907f; font-family: var(--font-heading, Georgia, serif) !important; font-size: 14px; line-height: 1.5; }
	.faq-question { font-size: 15px; line-height: 1.6; }
	.faq-toggle { position: relative; width: 30px; height: 30px; border: 1px solid #cdd2c3; border-radius: 50%; }
	.faq-toggle::before, .faq-toggle::after { position: absolute; top: 13px; left: 8px; width: 12px; height: 1px; background: #536049; content: ''; }
	.faq-toggle::after { transform: rotate(90deg); transition: transform 180ms ease; }
	details[open] .faq-toggle { border-color: #293b2d; background: #293b2d; }
	details[open] .faq-toggle::before, details[open] .faq-toggle::after { background: #fff; }
	details[open] .faq-toggle::after { transform: rotate(0); }
	summary:hover .faq-question { color: #566247; }
	.faq-answer { padding: 0 64px 18px 58px; }
	.faq-answer p { max-width: 65ch; margin: 0 0 8px; color: var(--rh-muted, #64675f); font-size: 14px; line-height: 1.8; }
	.faq-answer a { display: inline-flex; min-height: 36px; align-items: center; gap: 8px; color: #3e503b; font-size: 13px; text-underline-offset: 4px; }
	:is(a, summary):focus-visible { outline: 2px solid #795f33; outline-offset: 4px; }
	@media (max-width: 1100px) { .rj-home-faq { padding-bottom: 40px; }.home-faq-inner { padding: 28px; gap: 32px; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); }summary { padding-inline: 12px; gap: 12px; }.faq-answer { padding-left: 48px; padding-right: 24px; } }
	@media (max-width: 900px) { .home-faq-inner { grid-template-columns: minmax(0, 1fr); gap: 28px; }.faq-intro { max-width: 48ch; }.faq-conversation { margin-top: 20px; padding-top: 18px; }.faq-conversation div { min-width: 0; } }
	@media (max-width: 639px) { .rj-home-faq { padding-top: 16px; padding-bottom: 32px; }.home-faq-inner { padding: 24px 16px; }header { padding: 0 4px; }h2 { font-size: 32px; }.faq-intro { margin-top: 16px; font-size: 14px; }summary { grid-template-columns: 19px minmax(0, 1fr) 28px; gap: 10px; padding: 14px 6px; }.faq-question { font-size: 14px; }.faq-toggle { width: 28px; height: 28px; }.faq-toggle::before, .faq-toggle::after { top: 12px; left: 7px; }.faq-answer { padding: 0 10px 16px 35px; }.faq-answer p { font-size: 13px; } }
	@media (prefers-reduced-motion: reduce) { details, .faq-toggle::after { transition: none; } }
</style>
