<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation'
	import { page } from '$app/state'
	import { Dialog } from 'bits-ui'
	import { Search, X } from '@lucide/svelte'
	import * as Sheet from '$lib/components/ui/sheet/index.js'
	import { MsSearchRenderer } from '$lib/core/composables/index.js'
	import { priceRoundUp } from '@misiki/kitcommerce-core/utils'
	import { canonicalProductPath } from './seo.js'
	import { ryansJewelsNavContent as nav } from './nav-content.js'

	let { onOpen = () => {} }: { onOpen?: () => void } = $props()
	let open = $state(false)
	let search = $state('')
	let trigger = $state<HTMLButtonElement | null>(null)
	let input = $state<HTMLInputElement | null>(null)
	let top = $state(0)
	const recommendations = $derived((page.data as any)?.navigation?.collectionProducts || [])

	function positionPanel() {
		top = trigger?.closest('.rj-header')?.getBoundingClientRect().bottom || 0
	}

	function submit(event: SubmitEvent) {
		event.preventDefault()
		const query = search.trim()
		open = false
		goto(`/products?search=${encodeURIComponent(query)}`)
	}

	afterNavigate(() => { open = false })
</script>

<svelte:window onresize={() => { if (open) positionPanel() }} />

<MsSearchRenderer bind:search>
	{#snippet content({ searchResults, loading, searchPlugin, closeSearch })}
		<Sheet.Root bind:open manageHistory={false}>
			<Sheet.Trigger
				bind:ref={trigger}
				class="rj-search-toggle"
				aria-label="Search products"
				onclick={() => { positionPanel(); onOpen() }}
			>
				<Search size={19} strokeWidth={1.25} aria-hidden="true" /><span>{nav.searchLabel}</span>
			</Sheet.Trigger>
			<Sheet.Portal>
				<Sheet.Overlay class="rj-search-backdrop" style={`top: ${top}px;`} />
				<Dialog.Content
					class="rj-search-growth"
					style={`--rj-search-top: ${top}px;`}
					aria-describedby={undefined}
					onOpenAutoFocus={(event) => { event.preventDefault(); input?.focus({ preventScroll: true }) }}
					onCloseAutoFocus={closeSearch}
				>
					<div class="rj-search-growth-inner">
						<div class="rj-search-sheet">
							<Sheet.Title class="sr-only">Search jewelry</Sheet.Title>
							<form class="rj-search-top" action="/products" method="GET" onsubmit={submit}>
								<button type="submit" aria-label="Submit search"><Search size={22} strokeWidth={1.5} aria-hidden="true" /></button>
								<input
									bind:this={input}
									type="search"
									name="search"
									bind:value={search}
									placeholder={searchPlugin?.placeholder || nav.searchPlaceholder}
									aria-label="Search jewelry"
									autocomplete="off"
									enterkeyhint="search"
								/>
								<Sheet.Close class="rj-search-close" aria-label="Close search"><X size={23} strokeWidth={1.4} aria-hidden="true" /></Sheet.Close>
							</form>
							<div class="rj-search-body" aria-live="polite" aria-busy={loading}>
								<h2>{search.trim() ? 'Search results' : 'Most looked at'}</h2>
								{#if loading}
									<p class="rj-search-message">Searching…</p>
								{:else if (search.trim() ? searchResults?.length : recommendations.length)}
									<div class="rj-search-grid">
										{#each (search.trim() ? searchResults : recommendations).slice(0, 8) as result}
											<a href={result.href || canonicalProductPath(result)} onclick={() => { open = false }}>
												<img src={result.thumbnail || '/placeholder.svg'} alt="" />
												<span>{result.name || result.title}</span>
												{#if result.price}<span class="rj-search-price">{priceRoundUp(result.price, page.data?.store?.currency?.code)}</span>{/if}
											</a>
										{/each}
									</div>
								{:else if search.trim()}
									<p class="rj-search-message">No products found for “{search}”.</p>
								{:else}
									<a class="rj-search-browse" href="/products" onclick={() => { open = false }}>Explore all jewelry</a>
								{/if}
							</div>
						</div>
					</div>
				</Dialog.Content>
			</Sheet.Portal>
		</Sheet.Root>
	{/snippet}
</MsSearchRenderer>

<style>
	:global(.rj-search-toggle) {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	:global(.rj-search-toggle span) { display: none; }
	:global(.rj-search-backdrop) {
		z-index: 100;
		background: #4a302052;
		animation-duration: 300ms;
	}
	:global(.rj-search-growth) {
		position: fixed;
		top: var(--rj-search-top);
		right: 0;
		left: 0;
		z-index: 101;
		display: grid;
		grid-template-rows: 1fr;
		outline: none;
		animation: rj-search-reveal 560ms cubic-bezier(.76, 0, .24, 1) both;
	}
	:global(.rj-search-growth[data-state='closed']) { animation: rj-search-collapse 560ms cubic-bezier(.76, 0, .24, 1) both; }
	.rj-search-growth-inner { min-height: 0; overflow: hidden; }
	.rj-search-sheet {
		width: min(1330px, calc(100% - 48px));
		max-height: min(calc(100dvh - var(--rj-search-top)), 720px);
		margin: 0 auto;
		padding: 0 38px 38px;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: #fff;
		color: var(--rj-ink, #404040);
		font-family: var(--font-body, 'Sarala', sans-serif);
		box-shadow: 0 22px 60px #432c1b2e;
	}
	.rj-search-top { display: flex; align-items: center; gap: 20px; min-height: 145px; border-bottom: 1px solid #e9e2d6; }
	.rj-search-top input {
		min-width: 0;
		flex: 1;
		padding: 16px 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: 400 16px/1.5 var(--font-body, 'Sarala', sans-serif);
	}
	.rj-search-top input::placeholder { color: #737373; opacity: 1; }
	.rj-search-top input::-webkit-search-cancel-button { appearance: none; }
	.rj-search-top button, :global(.rj-search-close) {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		flex: 0 0 auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.rj-search-top button { color: #997329; }
	.rj-search-top button:hover, :global(.rj-search-close:hover) { color: #ac8735; }
	.rj-search-body { min-height: 280px; padding-top: 22px; }
	.rj-search-body h2 { margin: 0 0 18px; font: 400 28px/1.2 'Inria Serif', Georgia, serif; letter-spacing: .05em; text-transform: uppercase; }
	.rj-search-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px 18px; max-width: 860px; }
	.rj-search-grid a { display: block; min-width: 0; color: inherit; text-decoration: none; }
	.rj-search-grid img { display: block; width: 100%; aspect-ratio: 1; object-fit: contain; background: #faf8f4; transition: opacity 200ms ease; }
	.rj-search-grid a:hover img { opacity: .78; }
	.rj-search-grid a:hover span { color: #997329; }
	.rj-search-grid span { display: block; margin-top: 14px; font-size: 14px; line-height: 1.45; letter-spacing: .04em; text-transform: uppercase; }
	.rj-search-grid .rj-search-price { margin-top: 6px; color: #806321; }
	.rj-search-message { margin: 25px 0 80px; color: #737373; font-size: 16px; }
	.rj-search-browse { color: #806321; font-size: 16px; text-underline-offset: 4px; }
	.rj-search-sheet :is(input, button, a):focus-visible, :global(.rj-search-toggle:focus-visible), :global(.rj-search-close:focus-visible) { outline: 2px solid #997329; outline-offset: 4px; }
	@keyframes -global-rj-search-reveal { from { grid-template-rows: 0fr; } to { grid-template-rows: 1fr; } }
	@keyframes -global-rj-search-collapse { from { grid-template-rows: 1fr; } to { grid-template-rows: 0fr; } }
	@media (max-width: 1199px) {
		:global(.rj-search-toggle) { justify-content: flex-start; gap: 10px; width: auto; font-size: 13px; }
		:global(.rj-search-toggle span) { display: inline; }
	}
	@media (max-width: 639px) {
		.rj-search-sheet { width: 100%; padding: 0 20px 28px; }
		.rj-search-top { min-height: 88px; gap: 10px; }
		.rj-search-body h2 { font-size: 22px; }
		.rj-search-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.rj-search-growth), :global(.rj-search-growth[data-state='closed']), :global(.rj-search-backdrop) { animation-duration: 1ms; }
		.rj-search-grid img { transition: none; }
	}
</style>
