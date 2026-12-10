<script lang="ts">
	import type { Snippet } from 'svelte'
	import './auth.css'
	let { children }: { children: Snippet } = $props()
</script>

<div class="rj-auth-popup rj-auth-layout" role="dialog" aria-modal="true" aria-label="Ryan Jewelers account">
	<section class="rj-auth-popup-panel">
		{@render children()}
	</section>
</div>

<style>
	.rj-auth-popup { position: relative; display: flex; width: min(560px, calc(100vw - 48px)); max-height: calc(100dvh - 48px); flex-direction: column; overflow: hidden; border-radius: 12px; background: #fff; }
	.rj-auth-popup-panel { min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; background: #fff; scrollbar-width: thin; scrollbar-color: #bec6b6 transparent; }
	@media (max-width: 639px) { .rj-auth-popup { width: calc(100vw - 24px); max-height: calc(100dvh - 24px); } }
</style>
