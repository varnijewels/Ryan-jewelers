<script lang="ts">
	import type { Snippet } from 'svelte'
	import RjProductCard from './RjProductCard.svelte'

	let { product, size = 'md', badgeLabel = '', card }: { product: any; size?: 'md' | 'lg'; badgeLabel?: string; card?: Snippet<[any]> } = $props()
</script>

{#if product}
	<div class="rj-tile rj-tile--{size}">{#if card}{@render card(product)}{:else}<RjProductCard {product} {badgeLabel} size="listing" />{/if}</div>
{/if}

<style>
	.rj-tile { width: 285px; min-width: 0; flex-shrink: 0; }
	.rj-tile--lg { width: 315px; }
	@media (max-width: 767px), (min-width: 768px) and (max-width: 1100px) and (orientation: portrait) { .rj-tile--md { width: 261px; } }
	@media (max-width: 639px) {
		.rj-tile--md { width: 235px; }
		.rj-tile--lg { width: 188px; }
	}
</style>
