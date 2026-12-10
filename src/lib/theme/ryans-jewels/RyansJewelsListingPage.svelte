<script lang="ts">
 import { ChevronDown, ChevronRight, Gem, SlidersHorizontal, X } from '@lucide/svelte'
 import { page, navigating } from '$app/state'
 import { goto } from '$app/navigation'
 import { tick } from 'svelte'
 import { Slider } from 'bits-ui'
 import ListingGrid from '$lib/components/product-catalogue/listing-grid.svelte'
 import { clientFilterKeys, selectedValues, listingFilterOptions } from './product-filters.js'
 import { diamondShapes, metalSwatchFills, metalSwatchKey } from './home-content.js'
 import { catalogNavigation } from './catalog-navigation.js'
 import { mainCategoryForUrl, listingBannerForUrl } from './listing-content.js'
 const data = $derived(page.data)
 const mainCategory = $derived(mainCategoryForUrl(page.url))
 const knownCategory = $derived(catalogNavigation.flatMap(item => item.children).find(item => { const target = new URL(item.href, page.url.origin); return target.searchParams.get('categories') === page.url.searchParams.get('categories') && target.searchParams.get('search') === page.url.searchParams.get('search') }))
 const fallbackCategoryName = $derived(mainCategory?.name || knownCategory?.name || data.products?.categoryHierarchy?.at(-1)?.name || data.products?.category?.name || (page.params.slug ? page.params.slug.replaceAll('-', ' ') : 'All jewelry'))
 const banner = $derived(listingBannerForUrl(page.url, fallbackCategoryName))
 const categoryName = $derived(banner.title)
 const groups = $derived(data.ryanFilterOptions || listingFilterOptions(data.products?.data || [], data.products?.facets?.allFilters))
 const count = $derived(data.products?.count || 0)
 const selectedSort = $derived(page.url.searchParams.get('uiSort') || page.url.searchParams.get('sort') || '')
 const busy = $derived(!!navigating.to)
 let filterOpen = $state(false)
 let filterButton: HTMLButtonElement
 let filterPanel: HTMLElement
 let closeButton: HTMLButtonElement
 let minPrice = $state('')
 let maxPrice = $state('')
 let priceError = $state('')
 const priceBounds = $derived.by(() => {
  const low = Number(data.products?.facets?.priceStat?.min), high = Number(data.products?.facets?.priceStat?.max)
  return Number.isFinite(low) && Number.isFinite(high) && high >= low ? [Math.max(0, Math.floor(low)), Math.max(0, Math.ceil(high))] : [0, 0]
 })
 function sliderPrice(value: string, fallback: number) {
  const amount = Number(value || fallback)
  return Number.isFinite(amount) ? Math.min(priceBounds[1], Math.max(priceBounds[0], amount)) : fallback
 }
 const rangeMinimum = $derived(sliderPrice(minPrice, priceBounds[0]))
 const rangeMaximum = $derived(Math.max(rangeMinimum, sliderPrice(maxPrice, priceBounds[1])))
 $effect(() => { minPrice = page.url.searchParams.get('priceFrom') || ''; maxPrice = page.url.searchParams.get('priceTo') || ''; priceError = '' })
 const applied = $derived(clientFilterKeys.flatMap(key => selectedValues(page.url, key).map(value => ({key, value}))))
 const hasPrice = $derived(page.url.searchParams.has('priceFrom') || page.url.searchParams.has('priceTo'))
 function checked(key: string, value: string) { return selectedValues(page.url, key).includes(value) }
 async function navigate(url: URL) { url.searchParams.delete('page'); await goto(url, { noScroll: true, keepFocus: true }) }
 async function toggle(key: string, value: string) {
  const url = new URL(page.url); const values = selectedValues(url, key); const next = values.includes(value) ? values.filter(item => item !== value) : [...values, value]
  if(next.length) url.searchParams.set(key, next.join(',')); else url.searchParams.delete(key)
  await navigate(url)
 }
 async function clearFilters() {
  const url = new URL(page.url); [...clientFilterKeys, 'priceFrom', 'priceTo'].forEach(key => url.searchParams.delete(key)); await navigate(url)
 }
 async function applyPrice(event?: SubmitEvent) {
  event?.preventDefault(); const low = String(minPrice ?? '').trim(); const high = String(maxPrice ?? '').trim()
  if ((low && (!Number.isFinite(Number(low)) || Number(low) < 0)) || (high && (!Number.isFinite(Number(high)) || Number(high) < 0)) || (low && high && Number(low) > Number(high))) { priceError = 'Enter a valid minimum price below the maximum.'; return }
  priceError = ''; const url = new URL(page.url)
  for(const [key,value,bound] of [['priceFrom',low,priceBounds[0]],['priceTo',high,priceBounds[1]]] as const) { if(value && Number(value) !== bound) url.searchParams.set(key,value); else url.searchParams.delete(key) }
  await navigate(url)
 }
 async function sort(value: string) {
  const url = new URL(page.url); url.searchParams.delete('sort'); url.searchParams.delete('uiSort')
  if(value) url.searchParams.set(value.startsWith('title:') ? 'uiSort' : 'sort', value)
  await navigate(url)
 }
 async function openFilters() { filterOpen = true; await tick(); closeButton?.focus() }
 async function closeFilters() { filterOpen = false; await tick(); filterButton?.focus() }
 function trap(event: KeyboardEvent) {
  if(!filterOpen || event.key !== 'Tab') return
  const controls = Array.from(filterPanel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), summary, a[href], [role="slider"]')).filter(el => el.getClientRects().length)
  const first = controls[0], last = controls.at(-1)
  if(event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
  else if(!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
 }
 $effect(() => {
  if(!filterOpen) return
  const before = document.body.style.overflow; document.body.style.overflow = 'hidden'
  return () => { document.body.style.overflow = before }
 })
</script>
<svelte:window onkeydown={(event) => { if(event.key === 'Escape' && filterOpen) closeFilters() }} />

<div class="rj-listing-page rj-editorial-products">
 <nav class="rj-plp-width listing-breadcrumbs" aria-label="Breadcrumb">
  <a href="/">Home</a><ChevronRight size={13} strokeWidth={1.4} aria-hidden="true" /><span aria-current="page">{categoryName}</span>
 </nav>
 <section class="category-banner rj-plp-width" aria-labelledby="rj-listing-title" data-collection={banner.family} style:--banner-color={banner.color} style:--banner-position={banner.position} style:--banner-mobile-position={banner.mobilePosition || '50% 50%'}>
  <div class="banner-copy"><p class="eyebrow">{banner.eyebrow}</p><h1 id="rj-listing-title">{categoryName}</h1><p>{banner.copy}</p><span class="collection-signoff">{banner.signoff}</span></div>
  <picture class="banner-image">{#if banner.mobileImage}<source media="(max-width: 639px)" srcset={banner.mobileImage} />{/if}<img src={banner.image} alt={banner.alt} width="1672" height="941" fetchpriority="high" /></picture>
 </section>
 <nav class="listing-categories rj-plp-width" aria-label="Browse jewelry collections">
  <a href="/products" aria-current={categoryName === 'All jewelry' ? 'page' : undefined}>All jewelry</a>
  {#each catalogNavigation as category}<a href={category.href} aria-current={banner.family === category.name ? 'page' : undefined}>{category.name}</a>{/each}
 </nav>

<section class="rj-plp-width listing-toolbar" aria-label="Product listing controls">
 <button class="filter-button" bind:this={filterButton} type="button" aria-expanded={filterOpen} aria-controls="listing-filters" onclick={openFilters}><SlidersHorizontal size={18} strokeWidth={1.4} aria-hidden="true" />Filters {applied.length || hasPrice ? `(${applied.length + Number(hasPrice)})` : ''}</button>
 <p aria-live="polite">{count.toLocaleString()} {count === 1 ? 'design' : 'designs'}</p>
 <label>Sort by <span class="sort-select"><select aria-label="Sort products" value={selectedSort} disabled={busy} onchange={event => sort(event.currentTarget.value)}><option value="">Featured</option><option value="createdAt:desc">Newest</option><option value="price:asc">Price: low to high</option><option value="price:desc">Price: high to low</option><option value="title:asc">Name: A to Z</option><option value="title:desc">Name: Z to A</option></select><ChevronDown size={15} strokeWidth={1.4} aria-hidden="true" /></span></label>
</section>
<div class="rj-plp-width listing-layout">
 {#if filterOpen}<button class="filter-backdrop" type="button" aria-label="Close filters" tabindex="-1" onclick={closeFilters}></button>{/if}
 <aside data-lenis-prevent id="listing-filters" class="filter-drawer" class:open={filterOpen} inert={!filterOpen} aria-hidden={!filterOpen} bind:this={filterPanel} aria-label="Product filters" role={filterOpen ? 'dialog' : undefined} aria-modal={filterOpen ? 'true' : undefined} onkeydown={trap}>
  <header><h2>Filters</h2><button class="filter-close" bind:this={closeButton} type="button" aria-label="Close filters" onclick={closeFilters}><X size={21} strokeWidth={1.4} aria-hidden="true" /></button></header>
  <div class="filter-summary"><span aria-live="polite">{count.toLocaleString()} results</span><button class="clear" type="button" disabled={busy || (!applied.length && !hasPrice)} onclick={clearFilters}>Clear filters</button></div>
  <div class="filter-content">
   <details class="category-filter" open><summary>Categories</summary>
    <nav class="mobile-filter-families" aria-label="Choose a jewelry collection"><a href="/products" onclick={closeFilters} aria-current={categoryName === 'All jewelry' ? 'page' : undefined}>All jewelry</a>{#each catalogNavigation as category}<a href={category.href} onclick={closeFilters} aria-current={banner.family === category.name ? 'page' : undefined}>{category.name}</a>{/each}</nav>
    <nav class="filter-category-tree" aria-label="Filter by category">
    <a onclick={closeFilters} class="all-categories" href="/products" aria-current={categoryName === 'All jewelry' ? 'page' : undefined}>All jewelry</a>
    {#each catalogNavigation as category}<details class="category-group" open={banner.family === category.name}><summary><a onclick={closeFilters} href={category.href} aria-current={categoryName === category.name ? 'page' : undefined}>{category.name}</a></summary><div class="category-options">{#each category.children as child}{@const title = listingBannerForUrl(new URL(child.href, page.url.origin)).title}<a onclick={closeFilters} href={child.href} aria-current={title === categoryName ? 'page' : undefined}><img src={child.image} alt="" width="52" height="52" loading="lazy" decoding="async" /><span>{title}</span></a>{/each}</div></details>{/each}
   </nav></details>
   <details open><summary>Price range</summary>
    <form class="price-form" onsubmit={applyPrice}>
     <Slider.Root type="multiple" class="price-slider" min={priceBounds[0]} max={Math.max(priceBounds[0] + 1, priceBounds[1])} step={0.01} value={[rangeMinimum, rangeMaximum]} disabled={busy || priceBounds[0] === priceBounds[1]} onValueChange={(values) => { minPrice = String(values[0]); maxPrice = String(values[1]); priceError = '' }} onValueCommit={() => { void applyPrice() }}>
      <span class="price-slider-track"><Slider.Range class="price-slider-range" /></span>
      <Slider.Thumb index={0} class="price-slider-thumb" aria-label="Minimum price slider" aria-valuetext={`$${rangeMinimum.toLocaleString('en-US')}`} />
      <Slider.Thumb index={1} class="price-slider-thumb" aria-label="Maximum price slider" aria-valuetext={`$${rangeMaximum.toLocaleString('en-US')}`} />
     </Slider.Root>
     <div class="price-fields">
      <label><span aria-hidden="true">$</span><input type="number" min="0" step="0.01" value={minPrice === '' ? priceBounds[0] : minPrice} oninput={event => { minPrice = event.currentTarget.value; priceError = '' }} onchange={() => { void applyPrice() }} onkeydown={event => { if(event.key === 'Enter') { event.preventDefault(); void applyPrice() } }} aria-label="Minimum price" disabled={busy} /></label>
      <label><span aria-hidden="true">$</span><input type="number" min="0" step="0.01" value={maxPrice === '' ? priceBounds[1] : maxPrice} oninput={event => { maxPrice = event.currentTarget.value; priceError = '' }} onchange={() => { void applyPrice() }} onkeydown={event => { if(event.key === 'Enter') { event.preventDefault(); void applyPrice() } }} aria-label="Maximum price" disabled={busy} /></label>
     </div>
     {#if priceError}<p class="price-error" role="alert">{priceError}</p>{/if}
    </form>
   </details>
   {#each groups as group}
    {@const visual = ['uiMaterial', 'uiKarat', 'uiShape'].includes(group.key)}
    <details open={['uiMaterial','uiKarat','uiShape','uiColor'].includes(group.key)}><summary>{group.label}</summary>
     <div class="filter-options" class:filter-options--visual={visual} class:filter-options--karats={group.key === 'uiKarat'} class:filter-options--shapes={group.key === 'uiShape'}>
      {#each [...new Set([...group.values, ...selectedValues(page.url,group.key)])] as value}
       <label><input type="checkbox" checked={checked(group.key,value)} disabled={busy} onchange={() => toggle(group.key,value)} />
        {#if group.key === 'uiMaterial' || group.key === 'uiKarat'}<span class="filter-metal-swatch" style:background={metalSwatchFills[group.key === 'uiKarat' ? 'gold' : metalSwatchKey(value) || 'silver']} aria-hidden="true"></span>
        {:else if group.key === 'uiShape'}
         {@const shape = diamondShapes.find(item => item.label.toLowerCase() === value.toLowerCase())}
         {#if shape}<img class="filter-shape-image" src="/ryans-jewels/shapes/real/{shape.key}.jpg" alt="" width="44" height="44" loading="lazy" />{:else}<Gem size={32} strokeWidth={1.1} aria-hidden="true" />{/if}
        {/if}
        <span class="filter-option-name">{group.key === 'uiKarat' && !/gold/i.test(value) ? value + ' Gold' : value}</span>
       </label>
      {/each}
     </div>
    </details>
   {/each}
   <details><summary>Availability</summary><div class="filter-options">{#each ['In Stock','Out of stock'] as value}<label><input type="checkbox" checked={checked('uiStatus',value)} disabled={busy} onchange={() => toggle('uiStatus',value)} /><span>{value}</span></label>{/each}</div></details>
  </div>
  <footer><button class="filter-done" type="button" onclick={closeFilters}>View results</button></footer>
 </aside>
 <main class="product-results" aria-busy={busy}>
  {#if applied.length || hasPrice}<div class="active-filters" aria-label="Selected filters">{#each applied as item}<button type="button" disabled={busy} onclick={() => toggle(item.key,item.value)} aria-label="Remove {item.value} filter">{item.value}<span aria-hidden="true">&times;</span></button>{/each}{#if hasPrice}<button type="button" disabled={busy} onclick={async () => { const url = new URL(page.url); url.searchParams.delete('priceFrom'); url.searchParams.delete('priceTo'); await navigate(url) }} aria-label="Remove price filter">${page.url.searchParams.get('priceFrom') || '0'} - {page.url.searchParams.has('priceTo') ? '$'+page.url.searchParams.get('priceTo') : 'Any'} <span aria-hidden="true">&times;</span></button>{/if}</div>{/if}
  <ListingGrid />
 </main>
</div>

</div>

<style>
 .rj-listing-page { --plp-gutter: 80px; --plp-ink: #292f29; --plp-muted: #64675f; --plp-rule: #dedfd8; --plp-accent: var(--rj-gold, #cca646); --plp-soft: var(--rj-cream, #faf6ea); --rh-card-surface: #f5f5f2; background: #fff; color: var(--plp-ink); padding-bottom: 24px; }
 .rj-plp-width { width: calc(100% - var(--plp-gutter) * 2); max-width: none; margin-inline: auto; }
 .listing-breadcrumbs { display: flex; min-height: 52px; align-items: center; gap: 10px; color: #767b70; font-size: 12px; }
 .listing-breadcrumbs a { color: inherit; text-decoration: none; }
 .listing-breadcrumbs a:hover { text-decoration: underline; text-underline-offset: 4px; }
 .listing-breadcrumbs span { color: var(--plp-ink); }
 .category-banner { position: relative; isolation: isolate; display: grid; align-items: center; min-height: clamp(360px, 24vw, 520px); overflow: hidden; border-radius: 12px; background: var(--banner-color); color: #fff8ee; }
 .category-banner::after { position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg, color-mix(in srgb, var(--banner-color) 80%, transparent), color-mix(in srgb, var(--banner-color) 68%, transparent) 32%, color-mix(in srgb, var(--banner-color) 18%, transparent) 58%, transparent 78%); content: ''; }
 .banner-copy { position: relative; width: min(55%, 760px); padding: 44px; }
 .eyebrow { margin: 0 0 14px; color: #fff0d9; font-size: 11px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
 .banner-copy h1 { margin: 0 0 15px; color: inherit; font: 400 clamp(36px, 3vw, 54px)/1.15 var(--font-heading, Georgia, serif); letter-spacing: -.035em; }
 .banner-copy > p:not(.eyebrow) { max-width: 43ch; margin: 0; color: #fff2e6; font-size: 15px; line-height: 1.75; }
 .collection-signoff { display: block; margin-top: 23px; color: #f4dfc7; font-size: 11px; letter-spacing: .025em; }
 .banner-image { position: absolute; inset: 0; z-index: -2; display: block; width: 100%; height: 100%; }
 .banner-image img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: var(--banner-position); }
 .listing-categories { display: flex; justify-content: center; gap: 34px; overflow-x: auto; border-bottom: 1px solid var(--plp-rule); scrollbar-width: none; }
 .listing-categories::-webkit-scrollbar { display: none; }
 .listing-categories a { display: flex; flex: 0 0 auto; min-height: 66px; align-items: center; padding: 0 3px; border-bottom: 2px solid transparent; color: var(--plp-muted); font-size: 14px; text-decoration: none; }
 .listing-categories a[aria-current], .listing-categories a:hover { color: var(--plp-ink); border-bottom-color: #293b2d; }
 .listing-toolbar { display: flex; min-height: 82px; align-items: center; gap: 18px; padding-block: 18px; border-bottom: 1px solid var(--plp-rule); font-size: 13px; }
 .listing-toolbar p { margin: 0; color: var(--plp-muted); }
 .listing-toolbar > label { display: flex; align-items: center; gap: 12px; margin-left: auto; color: var(--plp-muted); font-size: 12px; }
 .sort-select { position: relative; display: flex; align-items: center; }
 .sort-select :global(svg) { position: absolute; right: 12px; pointer-events: none; color: var(--plp-ink); }
 select { min-width: 184px; min-height: 44px; appearance: none; border: 1px solid var(--plp-rule); border-radius: 5px; padding: 10px 34px 10px 14px; background: white; color: var(--plp-ink); font-size: 13px; }
 .listing-layout { margin-top: 28px; margin-bottom: 56px; }
 .filter-drawer { position: fixed; inset: 0 auto 0 0; z-index: 120; display: flex; flex-direction: column; width: min(400px, 100vw); height: 100dvh; max-height: none; min-width: 0; padding: 24px; border-right: 1px solid #e1e3d9; background: #fff; box-sizing: border-box; visibility: hidden; transform: translateX(-101%); transition: transform 280ms ease, visibility 0s 280ms; }
 .filter-drawer.open { visibility: visible; transform: none; transition-delay: 0s; }
 .filter-button { display: inline-flex; min-height: 44px; align-items: center; gap: 10px; padding: 10px 18px; border: 1px solid var(--plp-accent); border-radius: 5px; background: var(--plp-accent); color: #fff; font-size: 14px; font-weight: 550; }
 .filter-button:hover, .filter-button[aria-expanded='true'] { background: color-mix(in srgb, var(--plp-accent) 85%, #fff); border-color: var(--plp-accent); }
 .filter-content { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; padding: 0 7px 0 0; scrollbar-width: thin; scrollbar-color: #cbd1c1 transparent; }
 .filter-summary { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 16px; min-height: 48px; margin-right: 7px; border-bottom: 1px solid var(--plp-rule); color: var(--plp-ink); font-size: 13px; }
 .filter-close { display: grid; width: 44px; height: 44px; place-items: center; border: 0; border-radius: 5px; background: transparent; color: var(--plp-ink); }
 .filter-done:hover { background: color-mix(in srgb, var(--plp-accent) 85%, #fff); }
 .filter-done { display: block; width: 100%; min-height: 46px; padding: 12px 22px; border: 0; border-radius: 5px; background: var(--plp-accent); color: #fff; font-size: 13px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
 aside header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-bottom: 8px; background: #fff; }
 aside h2 { margin: 0; color: inherit; font: 500 18px/1.4 var(--font-body, sans-serif); font-family: var(--font-body, sans-serif) !important; letter-spacing: 0; }
 details { margin: 0; padding: 0 0 20px; border: 0; border-bottom: 1px solid var(--plp-rule); border-radius: 0; }
 summary { display: flex; min-height: 54px; align-items: center; justify-content: space-between; gap: 16px; color: var(--plp-ink); cursor: pointer; font-size: 14px; font-weight: 500; list-style: none; }
 summary::after { flex: 0 0 6px; width: 6px; height: 6px; margin-right: 3px; border: solid #57634f; border-width: 0 1px 1px 0; transform: rotate(45deg); content: ''; } details[open] > summary::after { transform: rotate(225deg); }
 summary::-webkit-details-marker { display: none; }
 .mobile-filter-families { display: none; }
 .filter-category-tree { margin-top: 0; }
 .filter-category-tree a { display: block; padding: 10px 0; border-radius: 0; color: var(--plp-muted); font-size: 13px; line-height: 1.5; text-decoration: none; }
 .filter-category-tree a:hover { color: #293b2d; }
 .filter-category-tree a[aria-current] { color: #72561f; font-weight: 600; }
 .filter-category-tree .category-group { margin: 3px 0 0; padding: 0; border: 0; border-radius: 0; }
 .category-group > summary { min-height: 48px; gap: 8px; padding-right: 3px; }
 .category-group > summary a { flex: 1; color: var(--plp-ink); font-size: 14px; }
 .category-options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 8px; margin: 4px 0 20px; }
 .category-options a { display: flex; min-width: 0; flex-direction: column; align-items: center; gap: 8px; padding: 3px 0; text-align: center; font-size: 12px; line-height: 1.4; }
 .category-options img { display: block; width: 52px; height: 52px; padding: 3px; border: 1px solid #e5e8df; border-radius: 50%; background: transparent; object-fit: contain; mix-blend-mode: multiply; }
 .category-options a:hover img { border-color: var(--plp-accent); }
 .category-options a[aria-current] img { border-color: var(--plp-accent); }
 .category-options a[aria-current] { font-weight: 500; }
 .filter-options { display: flex; flex-direction: column; gap: 12px; margin-top: 2px; max-height: 220px; overflow-y: auto; padding: 2px; scrollbar-width: thin; scrollbar-color: #d7dacf transparent; }
 .filter-options label { display: flex; gap: 10px; align-items: center; color: var(--plp-muted); font-size: 13px; line-height: 1.5; cursor: pointer; }
 input[type='checkbox'] { position: relative; appearance: none; width: 17px; height: 17px; flex-shrink: 0; border: 1px solid #b6bcae; border-radius: 5px; background: #fff; cursor: pointer; }
 input[type='checkbox']:checked { border-color: #293b2d; background: #293b2d; }
 input[type='checkbox']:checked::after { position: absolute; top: 2px; left: 5px; width: 5px; height: 9px; border: solid #fff; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); content: ''; }
 .filter-options--visual { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); max-height: none; gap: 18px 8px; margin-top: 0; padding: 5px 3px; }
 .filter-options--visual label { position: relative; justify-content: flex-start; flex-direction: column; gap: 12px; min-height: 60px; padding: 4px 2px; text-align: center; }
 .filter-options--visual label:hover { color: #293b2d; }
 .filter-options--visual label:has(input:checked) { color: #293b2d; font-weight: 500; }
 .filter-options--visual label:has(input:focus-visible) { outline: 2px solid #795f33; outline-offset: 3px; border-radius: 5px; }
 .filter-options--visual input { position: absolute; width: 1px; height: 1px; opacity: 0; }
 .filter-options--visual .filter-option-name { font-size: 12px; line-height: 1.45; }
 .filter-options--shapes { grid-template-columns: repeat(4, minmax(0, 1fr)); }
 .filter-metal-swatch { display: block; width: 28px; height: 28px; margin: 5px; border: 1px solid #a39d8a55; border-radius: 50%; }
 .filter-shape-image { display: block; width: 44px; height: 44px; padding: 5px; border-radius: 50%; background: #f7f7f4; object-fit: contain; mix-blend-mode: multiply; }
 .filter-options--visual label:has(input:checked) :is(.filter-metal-swatch, .filter-shape-image) { outline: 1.5px solid var(--plp-accent); outline-offset: 3px; }
 .filter-options--visual label > :global(svg) { width: 44px; height: 44px; padding: 7px; border-radius: 50%; background: #f7f7f4; }
 .filter-options--visual label:has(input:checked) > :global(svg) { outline: 1.5px solid var(--plp-accent); outline-offset: 3px; }
 .filter-options--karats { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
 .filter-options--karats label { min-height: 76px; }
 .price-form :global(.price-slider) { position: relative; display: flex; width: 100%; height: 32px; align-items: center; touch-action: none; user-select: none; }
 .price-slider-track { position: relative; display: block; width: 100%; height: 4px; border-radius: 2px; background: #e5e5df; overflow: hidden; }
 .price-form :global(.price-slider-range) { position: absolute; display: block; height: 100%; background: var(--plp-accent); }
 .price-form :global(.price-slider-thumb) { top: 50%; width: 16px; height: 16px; margin-top: -8px; border: 0; border-radius: 50%; background: var(--plp-accent); cursor: grab; }
 .price-form :global(.price-slider-thumb)::after { position: absolute; inset: -14px; content: ''; }
 .price-form :global(.price-slider-thumb:active) { cursor: grabbing; }
 .price-form :global(.price-slider-thumb:focus-visible) { outline: 2px solid #795f33; outline-offset: 3px; }
 .price-form :global(.price-slider[data-disabled]) { opacity: .5; }
 .price-form :global(.price-slider[data-disabled] .price-slider-thumb) { cursor: default; }
 .price-fields { display: flex; justify-content: space-between; gap: 24px; margin-top: 1px; }
 .price-fields label { display: flex; width: 104px; min-height: 30px; align-items: center; gap: 2px; padding: 3px 6px; border: 1px solid #dedfd8; border-radius: 5px; color: var(--plp-ink); font-size: 12px; }
 .price-fields input { display: block; width: 100%; min-width: 0; border: 0; outline: 0; padding: 0; background: transparent; color: inherit; font: inherit; appearance: textfield; }
 .price-fields input::-webkit-inner-spin-button, .price-fields input::-webkit-outer-spin-button { margin: 0; appearance: none; }
 .price-fields label:focus-within { outline: 2px solid #795f33; outline-offset: 2px; }
 .price-fields label:last-child input { text-align: right; }
 button { cursor: pointer; }
 button:disabled { opacity: .5; cursor: default; }
 .price-error { color: #9b2424; font-size: 12px; line-height: 1.5; }
 aside footer { flex-shrink: 0; padding-top: 16px; padding-bottom: env(safe-area-inset-bottom, 0px); background: #fff; }
 .clear { min-height: 36px; border: 0; padding: 0; background: transparent; color: var(--plp-muted); font-size: 12px; text-decoration: underline; text-underline-offset: 4px; }
 .active-filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
 .active-filters button { display: inline-flex; min-height: 36px; align-items: center; gap: 12px; padding: 7px 12px; border: 1px solid #dce1d4; border-radius: 5px; background: #f3f5ee; color: #3e4c38; font-size: 12px; }
 .product-results { min-width: 0; }
 .product-results[aria-busy='true'] { opacity: .6; }
 .product-results :global(.rj-listing-grid) { gap: 32px 24px; }
 .product-results :global([data-pagination-root]) { color: var(--plp-ink); }
 .product-results :global([data-pagination-root] button) { border-radius: 5px; }
 .product-results :global([data-pagination-root] [data-selected]) { background: #293b2d; color: #fff; }
 .filter-backdrop { position: fixed; inset: 0; z-index: 110; border: 0; background: rgb(28 40 29 / 38%); animation: backdrop-in 200ms ease; }
 :is(a, button, summary, input, select):focus-visible { outline: 2px solid #795f33; outline-offset: 4px; }
 @media (max-width: 1100px) { .rj-listing-page { --plp-gutter: 32px; }.banner-copy { padding: 28px; }.product-results :global(.rj-listing-grid) { gap: 28px 16px; } }
 @media (max-width: 639px) {
  .rj-listing-page { --plp-gutter: 24px; }
  .listing-breadcrumbs { min-height: 42px; font-size: 11px; }
  .category-banner { min-height: 350px; align-items: end; }
  .category-banner::after { background: linear-gradient(0deg, color-mix(in srgb, var(--banner-color) 94%, transparent), color-mix(in srgb, var(--banner-color) 78%, transparent) 36%, transparent 76%); }
  .category-banner[data-collection="Pendants"], .category-banner[data-collection="Necklaces"] { align-items: start; }
  .category-banner[data-collection="Pendants"]::after, .category-banner[data-collection="Necklaces"]::after { transform: rotate(180deg); }
  .banner-copy { width: 100%; padding: 22px 20px; }
  .banner-copy h1 { margin-bottom: 10px; font-size: 30px; line-height: 1.15; }
  .banner-copy > p:not(.eyebrow) { max-width: 38ch; font-size: 13px; line-height: 1.65; }
  .eyebrow { margin-bottom: 10px; font-size: 10px; }
  .collection-signoff { margin-top: 12px; font-size: 10px; }
  .banner-image img { object-position: var(--banner-mobile-position); }
  .listing-categories { justify-content: flex-start; gap: 25px; }
  .listing-categories a { min-height: 56px; font-size: 13px; }
  .listing-toolbar { flex-wrap: wrap; min-height: 0; padding-block: 16px; gap: 12px; }
  .listing-toolbar > p { margin-left: auto; font-size: 12px; }
  .listing-toolbar > label { width: 100%; justify-content: space-between; padding-top: 2px; }
  .sort-select { flex: 1; max-width: 220px; }select { min-width: 0; width: 100%; font-size: 12px; }
  .filter-button { padding-inline: 13px; }
  .filter-drawer { padding: 16px 20px 20px; }
  .listing-layout { margin-top: 20px; margin-bottom: 32px; }
  .product-results :global(.rj-listing-grid) { gap: 26px 14px; }
 }
 @media (max-width: 767px) {
  .rj-listing-page { padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px)); }
  .listing-toolbar { min-height: 64px; flex-wrap: nowrap; gap: 12px; padding-block: 12px; }
  .listing-toolbar > p { margin: 0 auto 0 0; font-size: 12px; white-space: nowrap; }
  .listing-toolbar > label { width: auto; margin-left: auto; padding-top: 0; gap: 0; font-size: 0; }
  .sort-select { flex: 0 1 auto; width: 160px; max-width: 44vw; }
  select { width: 100%; min-width: 0; font-size: 13px; }
  .filter-button { position: fixed; left: 16px; right: 16px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); z-index: 100; width: calc(100% - 32px); min-height: 52px; justify-content: center; flex-direction: row-reverse; gap: 10px; box-shadow: 0 4px 18px #292f291a; }
  .filter-button[aria-expanded='true'] { visibility: hidden; }
  .filter-drawer { inset: auto 0 0; width: 100%; height: min(80dvh, 760px); max-height: calc(100dvh - 16px); padding: 0; border: 0; border-radius: 18px 18px 0 0; transform: translateY(101%); transition: transform 280ms ease, visibility 0s 280ms; }
  .filter-drawer.open { transform: none; }
  .filter-drawer header { position: relative; flex-shrink: 0; min-height: 54px; justify-content: flex-end; padding: 5px 10px; border-bottom: 1px solid var(--plp-rule); border-radius: 18px 18px 0 0; }
  .rj-listing-page .filter-drawer header h2 { position: absolute; left: 50%; transform: translateX(-50%); font: 550 16px/1.4 var(--font-body, sans-serif); font-family: var(--font-body, sans-serif) !important; }
  .filter-close { width: 36px; height: 40px; }
  .filter-summary { height: 0; min-height: 0; margin: 0; border: 0; }
  .filter-summary > span { display: none; }
  .filter-summary .clear { position: absolute; top: 8px; right: 54px; z-index: 1; min-height: 38px; font-size: 12px; }
  .filter-content { padding: 0 16px 12px; }
  .filter-content > details > summary { min-height: 50px; font-size: 12px; text-transform: uppercase; }
  .mobile-filter-families { display: flex; gap: 18px; overflow-x: auto; padding: 0 0 12px; scrollbar-width: none; }
  .mobile-filter-families a { flex: 0 0 auto; display: flex; min-height: 36px; align-items: center; border-bottom: 1px solid transparent; color: var(--plp-muted); font-size: 12px; text-decoration: none; }
  .mobile-filter-families a[aria-current] { border-color: var(--plp-accent); color: var(--plp-ink); font-weight: 550; }
  .mobile-filter-families::-webkit-scrollbar { display: none; }
  .filter-category-tree > .all-categories, .filter-category-tree .category-group > summary, .filter-category-tree .category-group:not([open]) { display: none; }
  .category-options { display: flex; gap: 12px; overflow-x: auto; margin-bottom: 12px; padding: 4px 3px 8px; scrollbar-width: none; overscroll-behavior-x: contain; }
  .category-options a { flex: 0 0 68px; }
  .category-options::-webkit-scrollbar, .filter-options--visual::-webkit-scrollbar { display: none; }
  .filter-options--visual { display: flex; flex-direction: row; gap: 14px; overflow-x: auto; padding: 5px 3px 9px; scrollbar-width: none; overscroll-behavior-x: contain; }
  .filter-options--visual label { flex: 0 0 64px; min-width: 0; }
  .filter-drawer footer { padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid var(--plp-rule); }
 }
 @keyframes backdrop-in { from { opacity: 0; } to { opacity: 1; } }
 @media (prefers-reduced-motion: reduce) { .filter-drawer { transition: none; } .filter-backdrop { animation: none; } }
</style>
