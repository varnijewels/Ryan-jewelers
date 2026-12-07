<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation'
	import { page } from '$app/state'
	import { Dialog } from 'bits-ui'
	import { Search, X } from '@lucide/svelte'
	import * as Sheet from '$lib/components/ui/sheet/index.js'
	import { formatPrice } from '$lib/core/utils/index.js'
	import { canonicalProductPath } from './seo.js'

	let { onOpen = () => {} }: { onOpen?: () => void } = $props()
	let open = $state(false), search = $state(''), loading = $state(false), error = $state('')
	let results = $state<any[]>([])
	let trigger = $state<HTMLButtonElement | null>(null), input = $state<HTMLInputElement | null>(null)
	let top = $state(0)
	const query = $derived(search.trim())

	function positionPanel() { top = trigger?.closest('.rj-header')?.getBoundingClientRect().bottom || 0 }
	function reset() { search = ''; error = ''; results = [] }

	$effect(() => {
		const value = query
		if (!open || !value) { loading = false; results = []; error = ''; return }
		let cancelled = false
		loading = true; results = []; error = ''
		const timer = setTimeout(async () => {
			try {
				const response = await fetch(`/api/ms-autocomplete/products?search=${encodeURIComponent(value)}`, { headers: { 'x-litekart-store': page.data?.store?.id || '' } })
				if (!response.ok) throw new Error('Search unavailable')
				const data = await response.json()
				if (!cancelled) results = Array.isArray(data?.data) ? data.data : []
			} catch {
				if (!cancelled) error = 'Search is unavailable right now. Try again or browse all jewelry.'
			} finally { if (!cancelled) loading = false }
		}, 250)
		return () => { cancelled = true; clearTimeout(timer) }
	})

	async function submit(event: SubmitEvent) {
		event.preventDefault()
		if (!query) { input?.focus(); return }
		try { await goto(`/products?search=${encodeURIComponent(query)}`); open = false }
		catch { error = 'Unable to open search results. Please try again.' }
	}
	afterNavigate(() => { open = false })
</script>

<svelte:window onresize={() => { if (open) positionPanel() }} />

<Sheet.Root bind:open manageHistory={false}>
	<Sheet.Trigger bind:ref={trigger} class="rj-search-toggle" aria-label="Search products" onclick={() => { positionPanel(); onOpen() }}>
		<Search size={19} strokeWidth={1.25} aria-hidden="true" /><span>Search</span>
	</Sheet.Trigger>
	<Sheet.Portal>
		<Sheet.Overlay class="rj-search-backdrop" style={`top: ${top}px;`} />
		<Dialog.Content class="rj-search-growth" style={`--rj-search-top: ${top}px;`} aria-describedby={undefined}
			onOpenAutoFocus={(event) => { event.preventDefault(); input?.focus({ preventScroll: true }) }} onCloseAutoFocus={reset}>
			<div class="rj-search-growth-inner">
				<div class="rj-search-sheet">
					<Sheet.Title class="sr-only">Search jewelry</Sheet.Title>
					<form class="rj-search-top" action="/products" method="GET" role="search" onsubmit={submit}>
						<button type="submit" aria-label="Submit search"><Search size={19} strokeWidth={1.4} aria-hidden="true" /></button>
						<input bind:this={input} type="search" name="search" bind:value={search} placeholder="Search" aria-label="Search jewelry" autocomplete="off" enterkeyhint="search" />
						<Sheet.Close class="rj-search-close" aria-label="Close search"><X size={19} strokeWidth={1.4} aria-hidden="true" /></Sheet.Close>
					</form>
					{#if query}
						<div class="rj-search-body" aria-live="polite" aria-busy={loading}>
							<div class="rj-search-heading"><h2>Search results</h2><a href={`/products?search=${encodeURIComponent(query)}`} onclick={() => open = false}>View all results</a></div>
							{#if loading}<p class="rj-search-message" role="status">Searching…</p>
							{:else if error}<div role="alert"><p class="rj-search-message">{error}</p><a href="/products" onclick={() => open = false}>Explore all jewelry</a></div>
							{:else if results.length}
								<div class="rj-search-grid">
									{#each results.slice(0, 8) as result}
										<a href={canonicalProductPath(result)} onclick={() => open = false}>
											<img src={result.thumbnail || '/placeholder.svg'} alt="" />
											<span>{result.name || result.title}</span>
											{#if result.price != null}<strong>{formatPrice(Number(result.price), page.data?.store?.currency?.code || 'USD')}</strong>{/if}
										</a>
									{/each}
								</div>
							{:else}<p class="rj-search-message">No products found for “{query}”. Try a shape, metal or jewelry type.</p>{/if}
						</div>
					{/if}
				</div>
			</div>
		</Dialog.Content>
	</Sheet.Portal>
</Sheet.Root>

<style>
	:global(.rj-search-toggle) { display: flex; align-items: center; justify-content: center; width: 40px; min-height: 44px; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
	:global(.rj-search-toggle span) { display: none; }
	:global(.rj-search-backdrop) { z-index: 100; background: #20202024; animation-duration: 300ms; }
	:global(.rj-search-growth) { position: fixed; top: var(--rj-search-top); right: 0; left: 0; z-index: 101; display: grid; grid-template-rows: 1fr; outline: none; animation: rj-search-reveal 420ms cubic-bezier(.16, 1, .3, 1) both; }
	:global(.rj-search-growth[data-state='closed']) { animation: rj-search-collapse 250ms cubic-bezier(.22, .61, .36, 1) both; }
	.rj-search-growth-inner { min-height: 0; overflow: hidden; }
	.rj-search-sheet { width: 100%; max-height: calc(100dvh - var(--rj-search-top)); overflow-y: auto; overscroll-behavior: contain; background: #fff; color: var(--rj-ink, #404040); font-family: var(--font-body, Arial, sans-serif); box-shadow: 0 8px 20px #20202012; }
	.rj-search-top { display: flex; align-items: center; gap: 8px; min-height: 64px; padding-inline: max(20px, var(--rj-page-gutter, 80px)); border-block: 1px solid #e5e5e5; background: #fff; }
	.rj-search-top input { min-width: 0; flex: 1; padding: 16px 0; border: 0; outline: none; background: transparent; color: inherit; font: 400 16px/1.5 var(--font-body, Arial, sans-serif); }
	:global(body:has(.rj-search-growth[data-state])) { background-color: #fff; }
	.rj-search-top:focus-within { box-shadow: inset 0 -1px #777; }
	.rj-search-top input:focus-visible { outline: none; }
	.rj-search-top input::placeholder { color: #737373; opacity: 1; }
	.rj-search-top input::-webkit-search-cancel-button { appearance: none; }
	.rj-search-top button, :global(.rj-search-close) { display: grid; place-items: center; width: 44px; height: 44px; flex: 0 0 auto; padding: 0; border: 0; background: transparent; color: inherit; cursor: pointer; }
	.rj-search-top button:hover, :global(.rj-search-close:hover) { color: #987425; }
	.rj-search-body { padding: 28px max(20px, var(--rj-page-gutter, 80px)) 36px; }
	.rj-search-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 24px; }
	.rj-search-heading h2 { margin: 0; font: 400 26px/1.3 var(--font-heading, Georgia, serif); }
	.rj-search-body a { color: inherit; text-underline-offset: 5px; font-size: 13px; }
	.rj-search-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px 24px; }
	.rj-search-grid a { display: grid; min-width: 0; gap: 8px; text-decoration: none; }
	.rj-search-grid img { display: block; width: 100%; height: clamp(100px, 11vw, 170px); padding: 12px; object-fit: contain; background: var(--rj-surface, #f4f4f4); }
	.rj-search-grid span { font-size: 14px; line-height: 1.5; }
	.rj-search-grid strong { font-size: 14px; font-weight: 500; }
	.rj-search-grid a:hover span { text-decoration: underline; text-underline-offset: 4px; }
	.rj-search-message { margin: 0 0 16px; color: var(--rj-ink-2, #606060); font-size: 14px; line-height: 1.7; }
	.rj-search-sheet :is(button, a):focus-visible, :global(.rj-search-toggle:focus-visible), :global(.rj-search-close:focus-visible) { outline: 2px solid #606060; outline-offset: 3px; }
	@keyframes -global-rj-search-reveal { from { grid-template-rows: 0fr; clip-path: inset(0 0 100% 0); transform: translateY(-10px); opacity: 0; } to { grid-template-rows: 1fr; clip-path: inset(0); transform: translateY(0); opacity: 1; } }
	@keyframes -global-rj-search-collapse { from { grid-template-rows: 1fr; clip-path: inset(0); opacity: 1; } to { grid-template-rows: 0fr; clip-path: inset(0 0 100% 0); opacity: 0; } }
	@media (max-width: 1199px) { :global(.rj-search-toggle) { justify-content: flex-start; gap: 10px; width: auto; font-size: 13px; } :global(.rj-search-toggle span) { display: inline; } .rj-search-top { padding-inline: 24px; } .rj-search-body { padding-inline: 32px; } }
	@media (max-width: 639px) { .rj-search-top { min-height: 60px; padding-inline: 12px; } .rj-search-body { padding: 24px; } .rj-search-heading h2 { font-size: 22px; } .rj-search-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; } }
	@media (prefers-reduced-motion: reduce) { :global(.rj-search-growth), :global(.rj-search-growth[data-state='closed']), :global(.rj-search-backdrop) { animation-duration: 1ms; } }
</style>
