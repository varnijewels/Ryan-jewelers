<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation'
	import { page } from '$app/state'
	import { Dialog } from 'bits-ui'
	import { Search, X } from '@lucide/svelte'
	import * as Sheet from '$lib/components/ui/sheet/index.js'
	import { formatPrice } from '$lib/core/utils/index.js'
	import { canonicalProductPath } from './seo.js'
	import { catalogNavigation } from './catalog-navigation.js'

	let { onOpen = () => {} }: { onOpen?: () => void } = $props()
	let open = $state(false), search = $state(''), loading = $state(false), error = $state('')
	let results = $state<any[]>([])
	let trigger = $state<HTMLButtonElement | null>(null), input = $state<HTMLInputElement | null>(null)
	let top = $state(0)
	const query = $derived(search.trim())
	const catalogLinks = catalogNavigation.flatMap(category => [category, ...category.children])
	const suggestions = $derived.by(() => {
		const terms = (query.toLowerCase().match(/[a-z0-9]+/g) || []).map(term => term.replace(/s$/, ''))
		return terms.length ? catalogLinks.filter(item => item.name.toLowerCase() !== query.toLowerCase() && terms.every(term => item.name.toLowerCase().split(/\W+/).some(word => word.replace(/s$/, '').startsWith(term)))).slice(0, 5) : []
	})

	function positionPanel() { top = Math.max(0, trigger?.closest('.rj-header')?.getBoundingClientRect().bottom || 0) }
	function reset() { search = ''; error = ''; results = [] }

	$effect(() => {
		const value = query
		if (open) positionPanel()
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

<svelte:window onresize={() => { if (open) positionPanel() }} onscroll={() => { if (open) positionPanel() }} />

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
						<button type="button" class="rj-search-clear" aria-label="Clear search" onclick={() => { reset(); input?.focus() }} hidden={!search}>Clear</button>
						<Sheet.Close class="rj-search-close" aria-label="Close search"><X size={19} strokeWidth={1.4} aria-hidden="true" /></Sheet.Close>
					</form>
					{#if query}
						<div class="rj-search-body">
							<nav class="rj-search-suggestions" aria-label="Search suggestions">
								<h2>Search suggestions</h2>
								<a class="rj-search-query" href={`/products?search=${encodeURIComponent(query)}`} onclick={() => open = false}>{query}</a>
								{#each suggestions as suggestion}<a href={suggestion.href} onclick={() => open = false}>{suggestion.name}</a>{/each}
							</nav>
							<section class="rj-search-products" aria-label="Relevant products" aria-live="polite" aria-busy={loading}>
								<div class="rj-search-heading"><h2>Relevant products</h2><a href={`/products?search=${encodeURIComponent(query)}`} onclick={() => open = false}>View all results</a></div>
								{#if loading}<p class="rj-search-message" role="status">Searching…</p>
								{:else if error}<div role="alert"><p class="rj-search-message">{error}</p><a href="/products" onclick={() => open = false}>Explore all jewelry</a></div>
								{:else if results.length}
									<div class="rj-search-grid">
										{#each results.slice(0, 5) as result}
											<a href={canonicalProductPath(result)} onclick={() => open = false}>
												<div class="rj-search-image"><img src={result.thumbnail || '/placeholder.svg'} alt="" /></div>
												<span class="rj-search-product-title">{result.name || result.title}</span>
												{#if result.price != null}<div class="rj-search-price"><strong class:sale={Number(result.mrp) > Number(result.price)}>{formatPrice(Number(result.price), page.data?.store?.currency?.code || 'USD')}</strong>{#if Number(result.mrp) > Number(result.price)}<s>{formatPrice(Number(result.mrp), page.data?.store?.currency?.code || 'USD')}</s>{/if}</div>{/if}
											</a>
										{/each}
									</div>
								{:else}<p class="rj-search-message">No products found for “{query}”. Try a shape, metal or jewelry type.</p>{/if}
							</section>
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
	.rj-search-body { display: grid; grid-template-columns: minmax(170px, 16%) minmax(0, 1fr); gap: 36px; padding: 24px clamp(20px, 2vw, 40px) 36px; }
	.rj-search-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
	.rj-search-heading h2, .rj-search-suggestions h2 { margin: 0; color: #706d68; font: 400 10px/1.5 var(--font-body, Arial, sans-serif); letter-spacing: .04em; text-transform: uppercase; }
	.rj-search-suggestions h2 { margin-bottom: 16px; }
	.rj-search-suggestions { display: flex; flex-direction: column; align-items: flex-start; gap: 0; }
	.rj-search-body a { color: inherit; text-underline-offset: 5px; font-size: 13px; }
	.rj-search-suggestions a { display: block; padding: 9px 0; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 1.45; }
	.rj-search-suggestions .rj-search-query { padding-top: 0; font-weight: 400; text-transform: capitalize; }
	.rj-search-suggestions a:hover { text-decoration: underline; }
	.rj-search-heading>a { font-size: 11px; white-space: nowrap; }
	.rj-search-products { min-width: 0; }
	.rj-search-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }
	.rj-search-grid a { display: flex; flex-direction: column; min-width: 0; gap: 10px; text-decoration: none; }
	.rj-search-image { aspect-ratio: 1; overflow: hidden; background: #f6f5f2; }
	.rj-search-image img { display: block; width: 100%; height: 100%; padding: 12px; object-fit: contain; mix-blend-mode: multiply; }
	.rj-search-product-title { font-size: 13px; line-height: 1.55; }
	.rj-search-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: 7px; margin-top: auto; font-size: 13px; line-height: 1.5; }
	.rj-search-price strong { font-weight: 500; }
	.rj-search-price .sale { color: #906b27; }
	.rj-search-price s { color: #817d75; font-size: 12px; }
	.rj-search-grid a:hover .rj-search-product-title { text-decoration: underline; text-underline-offset: 4px; }
	.rj-search-message { margin: 0 0 16px; color: var(--rj-ink-2, #606060); font-size: 14px; line-height: 1.7; }
	.rj-search-top .rj-search-clear { width: auto; min-width: 40px; font-size: 12px; text-decoration: underline; text-underline-offset: 5px; }
	.rj-search-top .rj-search-clear[hidden] { display: none; }
	.rj-search-sheet :is(button, a):focus-visible, :global(.rj-search-toggle:focus-visible), :global(.rj-search-close:focus-visible) { outline: 2px solid #606060; outline-offset: 3px; }
	@keyframes -global-rj-search-reveal { from { grid-template-rows: 0fr; clip-path: inset(0 0 100% 0); transform: translateY(-10px); opacity: 0; } to { grid-template-rows: 1fr; clip-path: inset(0); transform: translateY(0); opacity: 1; } }
	@keyframes -global-rj-search-collapse { from { grid-template-rows: 1fr; clip-path: inset(0); opacity: 1; } to { grid-template-rows: 0fr; clip-path: inset(0 0 100% 0); opacity: 0; } }
	@media (max-width: 1199px) { :global(.rj-search-toggle) { justify-content: flex-start; gap: 10px; width: auto; font-size: 13px; } :global(.rj-search-toggle span) { display: inline; } .rj-search-top { padding-inline: 24px; } .rj-search-body { grid-template-columns: 170px minmax(0, 1fr); gap: 24px; padding-inline: 24px; } .rj-search-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
	@media (max-width: 639px) { .rj-search-top { min-height: 60px; padding-inline: 12px; } .rj-search-body { display: block; padding: 20px 16px 28px; } .rj-search-suggestions { margin-bottom: 24px; } .rj-search-suggestions a { padding-block: 6px; } .rj-search-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; } }
	@media (prefers-reduced-motion: reduce) { :global(.rj-search-growth), :global(.rj-search-growth[data-state='closed']), :global(.rj-search-backdrop) { animation-duration: 1ms; } }
</style>
