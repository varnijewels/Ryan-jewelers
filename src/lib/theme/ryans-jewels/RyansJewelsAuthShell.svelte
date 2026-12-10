<script lang="ts">
	import type { Snippet } from 'svelte'
	import { ArrowLeft, ArrowUpRight } from '@lucide/svelte'
	import RjBrandName from './RjBrandName.svelte'
	import './auth.css'

	let { eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: Snippet } = $props()
</script>

<main class="rj-auth-page rj-auth-layout">
	<div class="rj-auth-frame">
		<section class="rj-auth-panel">
			<div class="auth-page-topbar">
				<a class="auth-wordmark" href="/" aria-label="Ryan Jewelers home"><RjBrandName /></a>
				<a class="auth-back-link" href="/" aria-label="Back to Ryan Jewelers home"><ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" /><span>Back to store</span></a>
			</div>
			<div class="rj-auth-card">
				<header class="rj-auth-header">
					<span class="auth-heading-label">{eyebrow}</span>
					<h1>{title}</h1>
					<p>{description}</p>
				</header>
				{@render children()}
			</div>
			<p class="auth-help">A question before you continue? <a href="/contact-us">We're here to help <ArrowUpRight size={13} aria-hidden="true" /></a></p>
		</section>
	</div>
</main>

<style>
	.rj-auth-page { padding: 32px var(--rj-page-gutter, 80px) 40px; background: #fff; }
	.rj-auth-frame { display: block; width: min(540px, 100%); margin-inline: auto; overflow: hidden; border: 1px solid #e0e4db; border-radius: 12px; background: #fff; }
	.rj-auth-panel { display: flex; min-width: 0; flex-direction: column; padding: 24px 32px; }
	.auth-page-topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: min(430px, 100%); margin: 0 auto 20px; }
	.auth-page-topbar .auth-wordmark { margin: 0; }
	.auth-back-link { display: inline-flex; width: fit-content; min-height: 32px; align-items: center; gap: 7px; color: #747a70; font-size: 11px; text-decoration: none; }
	.auth-back-link:hover { color: #254638; }
	.rj-auth-card { width: min(430px, 100%); margin: 0 auto; }
	.auth-help { margin: 14px 0 0; color: #757b71; font-size: 11px; line-height: 1.8; text-align: center; }
	.auth-help a { display: inline-flex; align-items: center; gap: 4px; color: #254638; text-underline-offset: 4px; }
	@media (max-width: 1100px) { .rj-auth-page { padding: 32px; } .rj-auth-panel { padding-inline: 32px; } }
	@media (max-width: 639px) { .rj-auth-page { padding: 20px 16px 32px; } .rj-auth-panel { padding: 20px 16px; } .auth-help { margin-top: 4px; } }
	@media (max-width: 399px) { .auth-back-link span { display: none; } .auth-back-link { justify-content: center; min-width: 32px; } }
</style>
