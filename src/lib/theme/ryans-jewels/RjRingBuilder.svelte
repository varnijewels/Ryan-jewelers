<script lang="ts">
	import { ArrowLeft, ArrowRight, Check, Copy, Download, Link, Minus, Plus, RotateCcw, Ruler, Save, SlidersHorizontal, X } from '@lucide/svelte'
	import { onMount, tick, untrack } from 'svelte'
	import { page } from '$app/state'
	import { Button } from '$lib/components/ui/button/index.js'
	import Input from '$lib/components/ui/input/input.svelte'
	import * as Dialog from '$lib/components/ui/dialog/index.js'
	import * as Select from '$lib/components/ui/select/index.js'
	import { enquiryService } from '$lib/core/services/index.js'
	import RjRingPreview from './RjRingPreview.svelte'
	import RjBuilderDiamonds from './RjBuilderDiamonds.svelte'
	import { catalogueRingFromProduct } from './ring-builder-catalog.js'
	import { crowns, defaults, designFromUrl, designSummary, designText, draftKey, draftSchema, diamondCarat, metals, readDesign, shapeImage, shapes, sides, sizes, styleImage, styles } from './ring-builder-model.js'
	import type { RingView } from './ring-3d.js'
	let { catalogue: catalogueProp = null }: { catalogue?: any } = $props()
	const catalogue = untrack(() => catalogueProp)
	const params = page.url.searchParams
	const initial = designFromUrl(params)
	if (catalogue?.selectedRing) {
		initial.catalogueRing = catalogue.selectedRing
		if (!params.has('design') && !params.has('shape')) initial.shape = shapes.find(shape => shape.toLowerCase() === catalogue.selectedRing.shape.toLowerCase()) || initial.shape
		if (!params.has('design') && sizes.includes(catalogue.selectedRing.size)) initial.size = catalogue.selectedRing.size
	} else if (catalogue?.selectionError) delete initial.catalogueRing
	let shared = false
	try { shared = !!params.get('design') && params.get('design')!.length <= 6000 && !!readDesign(JSON.parse(params.get('design')!)) } catch { /* Invalid links use the normal entry point. */ }
	let selection = $state({ ...initial })
	let stage = $state(catalogue?.selectionError ? 0 : shared ? 2 : params.get('step') === 'diamond' || initial.catalogueRing ? 1 : 0)
	let settingChosen = $state(!catalogue?.selectionError && (shared || !!initial.catalogueRing))
	let diamondChosen = $state(shared && !catalogue?.selectionError)
	let settingDetail = $state(false)
	let galleryMode = $state(catalogue ? 'catalogue' : 'studio')
	let catalogueItems = $state<any[]>(catalogue?.rings || [])
	let catalogueCount = $state(catalogue?.count || 0)
	let cataloguePage = $state(catalogue?.page || 1)
	let cataloguePages = $state(catalogue?.totalPages || 0)
	let catalogueSearch = $state(params.get('ringSearch') || '')
	let catalogueLoading = $state(false)
	let catalogueError = $state(catalogue?.error || '')
	let styleFilter = $state('all')
	let sort = $state('featured')
	let search = $state('')
	let livePreview = $state(true)
	let view = $state<RingView>('perspective')
	let zoom = $state(1)
	let previewReset = $state(0)
	let status = $state(catalogue?.selectionError || '')
	let resetOpen = $state(false)
	let sizeGuideOpen = $state(false)
	let shareOpen = $state(false)
	let shareUrl = $state('')
	let copyStatus = $state('')
	let quoteOpen = $state(false)
	let quoteLoading = $state(false)
	let quoteSent = $state(false)
	let quoteError = $state('')
	let name = $state('')
	let email = $state('')
	let phone = $state('')
	const summary = $derived(designSummary(selection))
	const steps = ['Setting', 'Diamond', 'Complete ring']
	const stepDetails = $derived([settingChosen ? selection.catalogueRing?.sku || `${styles[selection.style].name} · ${selection.purity} ${selection.metal.toLowerCase()}` : 'Choose your starting style', diamondChosen ? `${selection.shape} · ${diamondCarat(selection)} ct` : 'Find your centre stone', 'Personalise & review'])
	const gallery = $derived.by(() => {
		const results = styles.map((style, index) => ({ ...style, index })).filter(style =>
			(styleFilter === 'all' || style.group === styleFilter) &&
			`${style.name} ${style.detail}`.toLowerCase().includes(search.trim().toLowerCase()))
		return sort === 'featured' ? results : results.sort((a, b) => a.name.localeCompare(b.name))
	})
	onMount(() => {
		if (['design', 'shape', 'origin', 'step', 'product', 'variant', 'ringSearch', 'ringPage'].some(key => params.has(key))) return
		try {
			const saved = localStorage.getItem(draftKey)
			if (!saved) return
			const parsed = draftSchema.safeParse(JSON.parse(saved))
			if (!parsed.success) return
			selection = parsed.data.design
			stage = parsed.data.stage
			settingChosen = parsed.data.settingChosen
			diamondChosen = parsed.data.diamondChosen
			settingDetail = settingChosen && stage === 0 && !selection.catalogueRing
			if (selection.catalogueRing) galleryMode = 'catalogue'
			status = 'Your saved design has been restored.'
		} catch { /* A blocked or invalid local draft must not prevent designing. */ }
	})
	async function focusStep() {
		await tick()
		const heading = document.getElementById('rb-step-heading')
		heading?.focus({ preventScroll: true })
		heading?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
	}
	function goToStage(index: number) {
		if (index === 2 && (!settingChosen || !diamondChosen)) return
		if (index === 2 && !readDesign(selection)) { status = 'Check the minimum and maximum values in your diamond preferences.'; stage = 1; focusStep(); return }
		stage = index
		if (index === 0) { settingDetail = settingChosen && !selection.catalogueRing; if (selection.catalogueRing) galleryMode = 'catalogue' }
		status = ''
		focusStep()
	}
	function showSetting(index: number) {
		selection.style = index
		settingDetail = true
		status = ''
		focusStep()
	}
	function createFromScratch() { delete selection.catalogueRing; settingChosen = false; galleryMode = 'studio'; settingDetail = false; stage = 0; focusStep() }
	function chooseCatalogueRing(product: any, variant?: any) {
		const ring = catalogueRingFromProduct(product, variant)
		if (!ring) return
		const parsed = readDesign({ ...selection, catalogueRing: ring })
		if (!parsed) { status = 'This ring could not be opened. Please try its product page.'; return }
		selection = parsed
		if (!diamondChosen && !params.has('shape')) selection.shape = shapes.find(shape => shape.toLowerCase() === ring.shape.toLowerCase()) || selection.shape
		if (sizes.includes(ring.size)) selection.size = ring.size
		settingChosen = true
		goToStage(diamondChosen ? 2 : 1)
	}
	async function loadCatalogue(nextPage = 1, event?: SubmitEvent) {
		event?.preventDefault()
		if (catalogueLoading) return
		catalogueLoading = true; catalogueError = ''
		try {
			const query = new URLSearchParams({ categories: 'rings', page: String(nextPage), search: catalogueSearch.trim().slice(0, 120) })
			const response = await fetch(`/api/ms/products?${query}`, { headers: { 'x-litekart-store': page.data?.store?.id || '' } })
			if (!response.ok) throw new Error('Catalogue unavailable')
			const result = await response.json()
			if (!Array.isArray(result.hits)) throw new Error('Invalid catalogue response')
			catalogueItems = result.hits; catalogueCount = result.totalHits || result.estimatedTotalHits || 0
			cataloguePages = result.totalPages || 0; cataloguePage = nextPage
		} catch { catalogueError = 'We could not load the ring catalogue. Please try again.' }
		finally { catalogueLoading = false }
	}
	function removeChoice(kind: 'setting' | 'diamond') {
		if (kind === 'setting') { settingChosen = false; delete selection.catalogueRing; settingDetail = false; galleryMode = catalogue ? 'catalogue' : 'studio' }
		else diamondChosen = false
		goToStage(kind === 'setting' ? 0 : 1)
	}
	function chooseSetting() { settingChosen = true; goToStage(diamondChosen ? 2 : 1) }
	function chooseDiamond() { diamondChosen = true; goToStage(settingChosen ? 2 : 0) }
	function saveDesign() {
		if (!readDesign(selection)) { status = 'Check your diamond preference ranges before saving.'; return }
		try {
			localStorage.setItem(draftKey, JSON.stringify({ design: selection, stage, settingChosen, diamondChosen }))
			status = 'Design saved on this device. You can return to it later.'
		} catch { status = 'This browser could not save your design. Download a copy instead.' }
	}
	function reset() {
		try { localStorage.removeItem(draftKey) } catch { /* Reset the current design even if storage is unavailable. */ }
		selection = { ...defaults }
		settingChosen = false
		diamondChosen = false
		settingDetail = false
		galleryMode = catalogue ? 'catalogue' : 'studio'
		styleFilter = 'all'; sort = 'featured'; search = ''
		zoom = 1; view = 'perspective'; previewReset += 1
		resetOpen = false
		goToStage(0)
	}
	function downloadDesign() {
		try {
			const url = URL.createObjectURL(new Blob([designText(selection)], { type: 'text/plain;charset=utf-8' }))
			const link = document.createElement('a')
			link.href = url; link.download = 'ryan-jewelers-ring-design.txt'; link.click()
			URL.revokeObjectURL(url)
			status = 'Your design summary has been downloaded.'
		} catch { status = 'Your design could not be downloaded. Please try again.' }
	}
	function shareDesign() {
		const url = new URL('/ring-builder', window.location.origin)
		url.searchParams.set('design', JSON.stringify(selection))
		shareUrl = url.toString(); copyStatus = ''; shareOpen = true
	}
	async function copyLink() {
		try { await navigator.clipboard.writeText(shareUrl); copyStatus = 'Link copied.' }
		catch { copyStatus = 'Select and copy the link above to share your design.' }
	}
	function openQuote() { quoteError = ''; quoteSent = false; quoteOpen = true }
	async function requestQuote(event: SubmitEvent) {
		event.preventDefault()
		if (quoteLoading || quoteSent) return
		if (!settingChosen || !diamondChosen || !readDesign(selection)) { quoteError = 'Complete your ring and diamond preferences first.'; return }
		if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { quoteError = 'Enter your name and a valid email address.'; return }
		quoteLoading = true; quoteError = ''
		try {
			await enquiryService.create({ name: name.trim(), email: email.trim(), phone: phone.trim(), productId: selection.catalogueRing?.id || '', message: designText(selection) + (selection.catalogueRing?.variantId ? `\nSelected catalogue variant: ${selection.catalogueRing.variantId}` : '') })
			quoteSent = true
		} catch { quoteError = 'We could not send your design. Please try again. Your selections are still here.' }
		finally { quoteLoading = false }
	}
</script>
<section class="rb-studio" aria-labelledby="rb-title">
	<header class="rb-header">
		<div><a class="rb-return" href="/products"><ArrowLeft size={14} /> Back to jewellery</a><p class="rb-eyebrow">The Ryan Ring Studio</p><h1 id="rb-title">Create your ring</h1><p class="rb-intro">Choose a ring, find your diamond, and make it personal.</p></div>
		<div class="rb-header-actions"><button type="button" onclick={saveDesign}><Save size={15} /> Save design</button><button type="button" onclick={() => resetOpen = true}><RotateCcw size={14} /> Start over</button></div>
	</header>
	<nav class="rb-progress" aria-label="Ring design steps"><ol>{#each steps as label, index}
		<li class:current={stage === index} class:complete={index === 0 ? settingChosen : index === 1 ? diamondChosen : false}><button type="button" aria-label={`Step ${index + 1}: ${label}`} aria-current={stage === index ? 'step' : undefined} disabled={index === 2 && (!settingChosen || !diamondChosen)} onclick={() => goToStage(index)}><span class="rb-step-number" aria-hidden="true">{#if index === 0 && settingChosen || index === 1 && diamondChosen}<Check size={17} />{:else}0{index + 1}{/if}</span><span class="rb-step-copy"><b>{label}</b><small>{stepDetails[index]}</small></span>{#if index < 2}<ArrowRight class="rb-step-arrow" size={16} aria-hidden="true" />{/if}</button></li>
	{/each}</ol></nav>
	{#if settingChosen || diamondChosen}<div class="rb-selections" aria-label="Your selected design">{#if settingChosen}<article><img src={selection.catalogueRing?.image || styleImage(selection.style)} alt="" width="64" height="64" /><div><small><Check size={13} aria-hidden="true" />Your setting</small><strong>{selection.catalogueRing?.title || `${styles[selection.style].name} · ${selection.purity} ${selection.metal.toLowerCase()}`}</strong><span><button type="button" onclick={() => goToStage(0)}>Change setting</button><button type="button" onclick={() => removeChoice('setting')}>Remove setting</button></span></div></article>{/if}{#if diamondChosen}<article><img src={shapeImage(selection.shape)} alt="" width="64" height="64" /><div><small><Check size={13} aria-hidden="true" />Your diamond request</small><strong>{diamondCarat(selection)} ct {selection.shape} · {selection.origin}</strong><span><button type="button" onclick={() => goToStage(1)}>Change diamond</button><button type="button" onclick={() => removeChoice('diamond')}>Remove diamond</button></span></div></article>{/if}</div>{/if}
	<p class="rb-status" role="status">{status}</p>
	{#if stage === 1}
		<RjBuilderDiamonds bind:selection onChoose={chooseDiamond} />
	{:else if stage === 0 && !settingDetail && galleryMode === 'catalogue'}
		<div class="rb-catalogue-heading"><div><h2 id="rb-step-heading" tabindex="-1">Choose a ring from our catalogue</h2><p>Select a ring to customise its diamond.</p></div><button type="button" class="rb-text-link" onclick={createFromScratch}>Create from scratch <ArrowRight size={15} /></button></div>
		<div class="rb-catalogue-toolbar"><span>{catalogueCount} rings</span><form onsubmit={event => loadCatalogue(1, event)}><Input class="rb-catalogue-search" aria-label="Search ring catalogue" bind:value={catalogueSearch} placeholder="Search rings, style or SKU" /><Button class="rb-catalogue-search-button" type="submit" disabled={catalogueLoading}>{catalogueLoading ? 'Searching…' : 'Search'}</Button></form><button type="button" class="rb-text-link" onclick={() => goToStage(1)}>Start with a diamond <ArrowRight size={15} /></button></div>
		{#if catalogueError}<div class="rb-catalogue-error" role="alert"><p>{catalogueError}</p><Button variant="outline" disabled={catalogueLoading} onclick={() => loadCatalogue(cataloguePage)}>Try again</Button></div>{/if}
		<div class="rb-real-catalogue" aria-busy={catalogueLoading}>{#each catalogueItems as product (product.id)}{@const ring = catalogueRingFromProduct(product)}{#if ring}<button type="button" class="rb-catalogue-item" aria-label={`Customise ${ring.title}`} onclick={() => chooseCatalogueRing(product)}><img src={ring.image} alt={ring.title} width="480" height="480" loading="lazy" /><span class="rb-catalogue-title">{ring.title}</span><span class="rb-catalogue-meta">{[ring.purity, ring.metal].filter(Boolean).join(' ')} · {ring.sku}</span><span class="rb-catalogue-choose">Use this ring <ArrowRight size={14} /></span></button>{/if}{/each}</div>
		{#if !catalogueItems.length && !catalogueError}<p class="rb-catalogue-empty">No rings matched this search. Try a different style or SKU.</p>{/if}
		{#if cataloguePages > 1}<nav class="rb-catalogue-pagination" aria-label="Ring catalogue pages"><Button variant="outline" disabled={catalogueLoading || cataloguePage <= 1} onclick={() => loadCatalogue(cataloguePage - 1)}><ArrowLeft size={14} /> Previous</Button><span>Page {cataloguePage} of {cataloguePages}</span><Button variant="outline" disabled={catalogueLoading || cataloguePage >= cataloguePages} onclick={() => loadCatalogue(cataloguePage + 1)}>Next <ArrowRight size={14} /></Button></nav>{/if}
	{:else if stage === 0 && !settingDetail}
		<div class="rb-gallery-heading"><div><p class="rb-eyebrow">01 / The setting</p><h2 id="rb-step-heading" tabindex="-1">Choose a setting</h2><p>Choose a band style, then personalise the details.</p></div><button class="rb-text-link" type="button" onclick={() => goToStage(1)}>Start with a diamond <ArrowRight size={15} /></button></div>
		<div class="rb-filters" aria-label="Filter settings"><div class="rb-filter-label"><SlidersHorizontal size={15} /><span>Refine by</span></div>
			<Select.Root type="single" bind:value={styleFilter}><Select.Trigger class="rb-filter" aria-label="Setting style">{styleFilter === 'all' ? 'All styles' : styleFilter === 'simple' ? 'Simple bands' : 'Statement bands'}</Select.Trigger><Select.Content class="rb-popover"><Select.Item value="all">All styles</Select.Item><Select.Item value="simple">Simple bands</Select.Item><Select.Item value="statement">Statement bands</Select.Item></Select.Content></Select.Root>
			<Input class="rb-search" bind:value={search} aria-label="Search settings" placeholder="Search styles" />
			<Select.Root type="single" bind:value={sort}><Select.Trigger class="rb-sort" aria-label="Sort settings">{sort === 'featured' ? 'Featured' : 'Name: A to Z'}</Select.Trigger><Select.Content class="rb-popover"><Select.Item value="featured">Featured</Select.Item><Select.Item value="name">Name: A to Z</Select.Item></Select.Content></Select.Root>
		</div>
		<div class="rb-gallery-count"><span>{gallery.length} {gallery.length === 1 ? 'style' : 'styles'}</span><span>Made to order. Price confirmed with your quote.</span>{#if styleFilter !== 'all' || search}<button type="button" onclick={() => { styleFilter = 'all'; search = '' }}>Clear filters <X size={12} /></button>{/if}</div>
		<div class="rb-setting-gallery">{#each gallery as style}<button type="button" class="rb-setting-card" aria-label={`Customise ${style.name} setting`} onclick={() => showSetting(style.index)}><span class="rb-setting-photo"><img src={styleImage(style.index)} alt={`${style.name} ring band`} width="480" height="480" loading="lazy" />{#if settingChosen && selection.style === style.index}<span class="rb-selected-label"><Check size={12} /> Your setting</span>{/if}<span class="rb-card-action">Customise this setting <ArrowRight size={16} /></span></span><span class="rb-card-title">{style.name}</span><span class="rb-card-detail">{style.detail}</span><span class="rb-card-price">Made to order</span></button>{/each}</div>
		{#if !gallery.length}<div class="rb-empty"><h3>No settings match those filters.</h3><button class="rb-text-link" type="button" onclick={() => { styleFilter = 'all'; search = '' }}>Show all settings <ArrowRight size={15} /></button></div>{/if}
		<p class="rb-gallery-note">Explore design styles here. Our team confirms your final design, diamond availability and quote before making your ring.</p>
	{:else}
		<div class="rb-workspace">
			<div class="rb-preview-column">
				{#if selection.catalogueRing}<div class="rb-original-ring"><p class="rb-eyebrow">Your selected ring</p><a class="rb-original-photo" href={`/products/${selection.catalogueRing.slug}`}><img src={selection.catalogueRing.image} alt={selection.catalogueRing.title} width="640" height="640" /></a><h2>{selection.catalogueRing.title}</h2><p>{selection.catalogueRing.sku}</p><span>{[selection.catalogueRing.purity, selection.catalogueRing.metal].filter(Boolean).join(' ')}</span><p class="rb-original-note">Original catalogue photo. Your requested diamond is listed in the design details.</p><button type="button" class="rb-text-link" onclick={() => goToStage(1)}>Change diamond <ArrowRight size={15} /></button></div>{:else}
				<div class="rb-preview-top"><div><p class="rb-eyebrow">Your ring, taking shape</p><h2>{selection.shape} {crowns[selection.crown].name.toLowerCase()}</h2></div><span class="rb-view-label">{livePreview ? '360° preview' : 'Style reference'}</span></div>
				<div class="rb-canvas">{#if livePreview}<RjRingPreview options={{ style: selection.style, side: selection.side, crown: selection.crown, shape: selection.shape, carat: Number(diamondCarat(selection)), metal: selection.metal }} {zoom} {view} onzoom={value => zoom = value} resetKey={previewReset} poster={styleImage(selection.style)} />{:else}<img class="rb-style-reference" src={styleImage(selection.style)} alt={`${styles[selection.style].name} band style reference`} width="480" height="480" />{/if}</div>
				<div class="rb-viewer-tools"><div class="rb-preview-mode"><button type="button" aria-pressed={livePreview} onclick={() => livePreview = true}>360° preview</button><button type="button" aria-pressed={!livePreview} onclick={() => livePreview = false}>Style reference</button></div>{#if livePreview}<div class="rb-zoom"><button type="button" aria-label="Zoom out" disabled={zoom <= .7} onclick={() => zoom = Math.max(.7, zoom - .2)}><Minus size={15} /></button><button type="button" aria-label="Reset 3D view" onclick={() => { view = 'perspective'; zoom = 1; previewReset += 1 }}><RotateCcw size={14} /></button><button type="button" aria-label="Zoom in" disabled={zoom >= 1.8} onclick={() => zoom = Math.min(1.8, zoom + .2)}><Plus size={15} /></button></div>{/if}</div>
				{#if livePreview}<div class="rb-angles" aria-label="Ring viewing angle">{#each [{ value: 'perspective', label: 'Perspective' }, { value: 'front', label: 'Front' }, { value: 'side', label: 'Side' }, { value: 'top', label: 'Top' }] as angle}<button type="button" aria-pressed={view === angle.value} onclick={() => view = angle.value as RingView}>{angle.label}</button>{/each}</div>{/if}
				<div class="rb-preview-caption"><span>{styles[selection.style].name} band</span><span>{diamondCarat(selection)} ct <i aria-hidden="true"></i>{selection.purity} {selection.metal.toLowerCase()}</span></div><p class="rb-reference-note">{livePreview ? 'Design visualisation. Final proportions are confirmed with your quote.' : 'Band style reference. View your selected diamond and metal in the 360° preview.'}</p>{/if}
			</div>
			<div class="rb-panel">
				<div class="rb-panel-body" role="region" aria-labelledby="rb-step-heading">
					{#if stage === 0}
						<button type="button" class="rb-text-link rb-back-gallery" onclick={() => { settingDetail = false; focusStep() }}><ArrowLeft size={14} /> Back to all settings</button>
						<div class="rb-panel-heading"><p class="rb-eyebrow">01 / The setting</p><h2 id="rb-step-heading" tabindex="-1">Make it {styles[selection.style].name.toLowerCase()}.</h2><p>{styles[selection.style].detail}. Choose the finishing details below.</p></div>
						<fieldset><legend>Band style <span>{styles[selection.style].name}</span></legend><div class="rb-style-grid">{#each styles as style, index}<button type="button" class="rb-style-option" class:selected={selection.style === index} aria-label={style.name} aria-pressed={selection.style === index} onclick={() => selection.style = index}><img src={styleImage(index)} alt="" width="480" height="480" /><span>{style.name}</span>{#if selection.style === index}<Check class="rb-option-check" size={13} />{/if}</button>{/each}</div></fieldset>
						<fieldset><legend>Band detail <span>{sides[selection.side].name}</span></legend><div class="rb-segments">{#each sides as side, index}<button type="button" class:selected={selection.side === index} aria-pressed={selection.side === index} onclick={() => selection.side = index}>{side.name}</button>{/each}</div></fieldset>
						<fieldset><legend>Centre setting <span>{crowns[selection.crown].name}</span></legend><div class="rb-crown-grid">{#each crowns as crown, index}<button type="button" class="rb-crown-option" class:selected={selection.crown === index} aria-label={crown.name} aria-pressed={selection.crown === index} onclick={() => selection.crown = index}><img src={`/ryans-jewels/ring-builder/options/crown-${crown.name.toLowerCase().replaceAll(' ', '-')}.webp`} alt="" width="300" height="180" /><span>{crown.name}</span></button>{/each}</div></fieldset>
						<fieldset><legend>Metal colour <span>{selection.metal}</span></legend><div class="rb-metal-grid">{#each metals as metal, index}<button type="button" class="rb-metal-option" class:selected={selection.metal === metal} aria-pressed={selection.metal === metal} onclick={() => selection.metal = metal}><img src={`/ryans-jewels/product/customizer/metal-${['white', 'yellow', 'rose'][index]}.webp`} alt="" /><span>{metal}</span></button>{/each}</div></fieldset>
						<fieldset><legend>Gold purity <span>{selection.purity}</span></legend><div class="rb-purity-grid">{#each ['14K', '18K'] as purity}<button type="button" class:selected={selection.purity === purity} aria-pressed={selection.purity === purity} onclick={() => selection.purity = purity as '14K' | '18K'}><strong>{purity} gold</strong><small>{purity === '14K' ? '58.5% pure gold' : '75% pure gold'}</small></button>{/each}</div></fieldset>
					{:else}
						<div class="rb-panel-heading"><p class="rb-eyebrow">03 / Complete your ring</p><h2 id="rb-step-heading" tabindex="-1">Complete your ring</h2><p>A final touch, then one last look at every detail.</p></div>
						<div class="rb-field-header"><label for="rb-size">Your ring size</label><button type="button" class="rb-text-link" onclick={() => sizeGuideOpen = true}><Ruler size={14} /> Size help</button></div>
						<Select.Root type="single" bind:value={selection.size}><Select.Trigger id="rb-size" class="rb-size-select" aria-label="US ring size">US {selection.size}</Select.Trigger><Select.Content class="rb-popover">{#each sizes as size}<Select.Item value={size}>US {size}</Select.Item>{/each}</Select.Content></Select.Root><p class="rb-field-note">US sizing. Our team can help confirm your fit.</p>
						<div class="rb-engraving-field"><label for="rb-engraving">A word, a date, a little meaning. <span>Optional</span></label><div class="rb-input-wrap"><Input id="rb-engraving" class="rb-engraving-input" placeholder="e.g. Always, 24.06.26" maxlength={18} bind:value={selection.engraving} /><span>{selection.engraving.length}/18</span></div><p class="rb-field-note">Up to 18 characters, including spaces.</p></div>
						{#if selection.engraving}<div class="rb-inscription"><span>Your engraving</span><p>{selection.engraving}</p><small>A personal touch, tucked inside the band.</small></div>{/if}
						<h3 class="rb-review-title">Your design, in detail</h3><dl class="rb-review">{#each summary as item}<div><dt>{item.label}</dt><dd>{item.value}</dd><button type="button" aria-label={`Edit ${item.label.toLowerCase()}`} onclick={() => item.stage === 2 ? document.getElementById(item.label === 'Ring size' ? 'rb-size' : 'rb-engraving')?.focus() : goToStage(item.stage)}>Edit</button></div>{/each}</dl>
						<div class="rb-design-tools"><button type="button" onclick={saveDesign}><Save size={15} /> Save design</button><button type="button" onclick={shareDesign}><Link size={15} /> Share design</button><button type="button" onclick={downloadDesign}><Download size={15} /> Download</button></div>
					{/if}
				</div>
				<div class="rb-panel-footer"><div class="rb-estimate"><span>Made for you</span><strong data-testid="ring-estimate">Quote required</strong></div><span class="rb-catalogue-quote-note">Design, diamond availability and price confirmed by our jeweller</span><div class="rb-step-actions">{#if stage > 0}<Button variant="outline" class="rb-back" aria-label="Previous step" onclick={() => goToStage(stage - 1)}><ArrowLeft size={17} /></Button>{/if}<Button class="rb-continue" onclick={stage === 0 ? chooseSetting : stage === 1 ? chooseDiamond : openQuote}>{stage === 0 ? 'Choose this setting' : stage === 1 ? 'Choose this diamond' : 'Request a quote'}<ArrowRight size={16} /></Button></div><p class="rb-footer-note">{stage === 2 ? 'Send your design to our team. We’ll confirm the details with you.' : 'Your choices stay with you as you build.'}</p></div>
			</div>
		</div>
	{/if}
</section>
<Dialog.Root bind:open={resetOpen}><Dialog.Content class="rb-dialog"><Dialog.Title>Start a new ring?</Dialog.Title><Dialog.Description>Your current selections, engraving and saved draft on this device will be cleared.</Dialog.Description><div class="rb-dialog-actions"><Button variant="outline" onclick={() => resetOpen = false}>Keep my design</Button><Button onclick={reset}>Start over</Button></div></Dialog.Content></Dialog.Root>
<Dialog.Root bind:open={sizeGuideOpen}><Dialog.Content class="rb-dialog"><Dialog.Title>A comfortable fit starts here.</Dialog.Title><Dialog.Description>Use a ring that fits the finger you have in mind.</Dialog.Description><ol class="rb-size-tips"><li>Choose a ring that feels comfortable throughout the day.</li><li>Measure straight across its inside edges in millimetres.</li><li>Share the measurement with our team to confirm your US size.</li></ol><p class="rb-dialog-note">Not sure? You can refine the size when your design is confirmed.</p><Button onclick={() => sizeGuideOpen = false}>Back to my ring</Button></Dialog.Content></Dialog.Root>
<Dialog.Root bind:open={shareOpen}><Dialog.Content class="rb-dialog"><Dialog.Title>Share your ring design</Dialog.Title><Dialog.Description>This link includes your selections and engraving. Anyone with it can open this design.</Dialog.Description><label class="rb-label" for="rb-share-link">Design link</label><Input id="rb-share-link" value={shareUrl} readonly onclick={event => event.currentTarget.select()} /><Button onclick={copyLink}><Copy size={15} /> Copy link</Button><p class="rb-copy-status" role="status">{copyStatus}</p></Dialog.Content></Dialog.Root>
<Dialog.Root bind:open={quoteOpen}><Dialog.Content class="rb-dialog rb-quote-dialog"><Dialog.Title>{quoteSent ? 'Your design is with our team.' : 'Let’s bring your ring to life.'}</Dialog.Title><Dialog.Description>{quoteSent ? 'Ryan Jewelers will contact you to discuss your design, diamond options and final quote.' : 'Send your design to Ryan Jewelers. We’ll get in touch to confirm the details and a quote.'}</Dialog.Description>{#if quoteSent}<div class="rb-quote-success"><Check size={26} /><p>{selection.catalogueRing?.title || styles[selection.style].name} · {selection.shape}</p><p>Sent for {name.trim()} at {email.trim()}.</p></div><Button onclick={() => quoteOpen = false}>Back to my design</Button>{:else}<form class="rb-quote-form" onsubmit={requestQuote}><label class="rb-label" for="rb-name">Your name</label><Input id="rb-name" autocomplete="name" required minlength={2} maxlength={80} bind:value={name} /><label class="rb-label" for="rb-email">Email address</label><Input id="rb-email" type="email" autocomplete="email" required maxlength={254} bind:value={email} /><label class="rb-label" for="rb-phone">Phone number <span>Optional</span></label><Input id="rb-phone" type="tel" autocomplete="tel" maxlength={30} bind:value={phone} /><div class="rb-quote-recap"><span>Your design</span><strong>{selection.catalogueRing?.title || styles[selection.style].name} · {selection.shape} · {diamondCarat(selection)} ct</strong><small>US {selection.size}{selection.engraving ? ` · Engraving: ${selection.engraving}` : ''}</small></div>{#if quoteError}<p class="rb-form-error" role="alert">{quoteError}</p>{/if}<Button type="submit" disabled={quoteLoading} aria-busy={quoteLoading}>{quoteLoading ? 'Sending your design…' : 'Send design for a quote'}<ArrowRight size={16} /></Button></form>{/if}</Dialog.Content></Dialog.Root>
<style>
	.rb-studio { --ring: 0 0% 25%; --rb-ink: var(--rj-ink, #404040); --rb-muted: #707070; --rb-line: var(--rj-line, #e5e5e5); --rb-site-header: 150px; width: 100%; padding: 28px var(--rj-page-gutter, 80px) 64px; color: var(--rb-ink); background: #fff; font: 400 14px/1.6 var(--font-body, 'Figtree', sans-serif); }
	.rb-studio :is(h1, h2, h3, p) { margin: 0; }
	.rb-studio :is(h1, h2) { letter-spacing: -.025em; font-weight: 400; }
	.rb-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; margin-bottom: 30px; }
	.rb-return { display: inline-flex; min-height: 32px; align-items: center; gap: 8px; margin-bottom: 16px; color: var(--rb-muted); font-size: 11px; }
	.rb-eyebrow { color: var(--rb-muted); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
	.rb-header h1 { margin-top: 8px; font: 400 30px/1.25 var(--font-heading, Georgia, serif); }
	.rb-header .rb-intro { margin-top: 12px; color: var(--rb-muted); font-size: 13px; }
	.rb-header-actions { display: flex; gap: 22px; }
	.rb-header-actions button, .rb-design-tools button { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: 8px; padding: 0; border: 0; background: none; color: var(--rb-ink); font-size: 12px; cursor: pointer; }
	.rb-progress { border-block: 1px solid var(--rb-line); }
	.rb-progress ol { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
	.rb-progress li { min-width: 0; }
	.rb-progress button { display: flex; width: 100%; min-height: 80px; align-items: center; gap: 15px; padding: 16px 24px; border: 0; background: none; color: var(--rb-muted); text-align: left; cursor: pointer; }
	.rb-progress button:disabled { cursor: default; }
	.rb-progress button:not(:disabled):hover { background: #fafafa; }
	.rb-progress .current button { color: var(--rb-ink); box-shadow: inset 0 -2px var(--rj-gold, #cca646); }
	.rb-step-number { display: grid; width: 28px; flex-shrink: 0; place-items: center; font-size: 12px; font-variant-numeric: tabular-nums; }
	.rb-step-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 4px; }
	.rb-step-copy b { font-size: 13px; font-weight: 500; }
	.rb-step-copy small { font-size: 10px; overflow-wrap: anywhere; }
	.rb-progress :global(.rb-step-arrow) { flex-shrink: 0; color: #888; }
	.rb-status { color: var(--rb-ink); font-size: 12px; }
	.rb-status:not(:empty) { padding: 16px 0 0; }
	.rb-gallery-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: 36px 0 28px; }
	.rb-gallery-heading h2, .rb-panel-heading h2 { margin-top: 9px; font: 400 clamp(26px, 2.3vw, 32px)/1.25 var(--font-heading, Georgia, serif); scroll-margin-top: 170px; }
	#rb-step-heading:focus { outline: none; }
	.rb-gallery-heading p:last-child, .rb-panel-heading p:last-child { margin-top: 10px; color: var(--rb-muted); font-size: 13px; }
	.rb-text-link { display: inline-flex; min-height: 44px; align-items: center; gap: 9px; padding: 0; border: 0; background: none; color: var(--rb-ink); font-size: 12px; text-decoration: underline; text-underline-offset: 5px; cursor: pointer; }
	.rb-filters { display: flex; align-items: center; gap: 12px; padding: 18px 0; border-block: 1px solid var(--rb-line); }
	.rb-filter-label { display: flex; align-items: center; gap: 8px; margin-right: 12px; font-size: 12px; white-space: nowrap; }
	:global(.rb-filter), :global(.rb-sort), :global(.rb-search) { width: 180px; min-width: 0; height: 42px; border-color: #ddd; border-radius: 2px; background: #fff; box-shadow: none; color: #404040; font-size: 12px; }
	:global(.rb-sort) { width: 190px; margin-left: auto; }
	:global(.rb-search) { flex: 1; max-width: 240px; }
	.rb-gallery-count { display: flex; flex-wrap: wrap; gap: 8px 20px; padding: 18px 0; color: var(--rb-muted); font-size: 11px; }
	.rb-gallery-count > span:first-child { color: var(--rb-ink); }
	.rb-gallery-count > button { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; border: 0; background: none; color: var(--rb-ink); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
	.rb-setting-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px 24px; }
	.rb-setting-card { display: flex; min-width: 0; flex-direction: column; padding: 0 0 20px; border: 0; border-bottom: 1px solid var(--rb-line); background: #fff; color: var(--rb-ink); text-align: left; cursor: pointer; }
	.rb-setting-photo { position: relative; display: block; width: 100%; aspect-ratio: 1.2; overflow: hidden; background: #f5f5f5; }
	.rb-setting-photo > img { display: block; width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; transition: transform 250ms; }
	.rb-setting-card:hover img { transform: scale(1.04); }
	.rb-card-action { position: absolute; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; background: #ffffffed; color: #404040; font-size: 11px; }
	.rb-selected-label { position: absolute; top: 12px; left: 12px; display: flex; align-items: center; gap: 5px; padding: 4px 8px; background: #fff; font-size: 10px; }
	.rb-card-title { margin-top: 17px; font: 400 23px/1.3 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; }
	.rb-card-detail { margin-top: 5px; color: var(--rb-muted); font-size: 12px; }
	.rb-card-price { margin-top: 12px; font-size: 14px; }
	.rb-gallery-note { margin-top: 28px !important; color: var(--rb-muted); font-size: 11px; }
	.rb-empty { display: flex; min-height: 220px; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center; }
	.rb-empty h3 { font-size: 18px; font-weight: 400; }
	.rb-workspace { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: start; gap: 56px; padding-top: 36px; }
	.rb-preview-column { position: sticky; top: var(--rb-site-header); display: flex; min-width: 0; flex-direction: column; overflow: hidden; border: 1px solid var(--rb-line); border-radius: 12px; background: #fff; }
	.rb-preview-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 26px 28px 12px; }
	.rb-preview-top h2 { margin-top: 7px; font: 400 27px/1.25 var(--font-heading, Georgia, serif); text-transform: capitalize; }
	.rb-view-label { color: var(--rb-muted); font-size: 8px; letter-spacing: .06em; text-transform: uppercase; }
	.rb-canvas { position: relative; height: clamp(330px, 31vw, 440px); overflow: hidden; }
	.rb-style-reference { position: absolute; inset: 0; width: 100%; height: 100%; padding: 16px 30px; object-fit: contain; mix-blend-mode: multiply; }
	.rb-canvas :global(.ring-preview img) { mix-blend-mode: multiply; }
	.rb-canvas :global(.ring-preview-hint), .rb-canvas :global(.ring-preview-message), .rb-canvas :global(.ring-preview-hint > span) { color: var(--rb-muted); }
	.rb-canvas :global(canvas:focus-visible) { outline-color: var(--rb-ink); }
	.rb-viewer-tools { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 28px; }
	.rb-preview-mode { display: flex; gap: 18px; }
	.rb-preview-mode > button { min-height: 38px; padding: 5px 0; border: 0; border-bottom: 1px solid transparent; background: none; color: var(--rb-muted); font-size: 11px; cursor: pointer; }
	.rb-preview-mode > button[aria-pressed='true'] { border-bottom-color: var(--rb-ink); color: var(--rb-ink); }
	.rb-zoom { display: flex; gap: 4px; }
	.rb-zoom button { display: grid; width: 32px; height: 34px; place-items: center; border: 1px solid var(--rb-line); border-radius: 2px; background: #fff; color: var(--rb-ink); cursor: pointer; }
	.rb-zoom button:disabled { opacity: .35; cursor: default; }
	.rb-angles { display: flex; justify-content: center; gap: 18px; padding: 0 20px 12px; }
	.rb-angles button { min-height: 32px; padding: 2px 0; border: 0; border-bottom: 1px solid transparent; background: none; color: var(--rb-muted); font-size: 10px; cursor: pointer; }
	.rb-angles button[aria-pressed='true'] { border-bottom-color: var(--rb-ink); color: var(--rb-ink); }
	.rb-preview-caption { display: flex; justify-content: space-between; gap: 10px; margin: 0 28px; padding: 16px 0 10px; border-top: 1px solid #ddd; font-size: 12px; }
	.rb-preview-caption > span:last-child { display: flex; align-items: center; gap: 8px; color: var(--rb-muted); font-size: 10px; }
	.rb-preview-caption i { width: 1px; height: 10px; background: #ccc; }
	.rb-reference-note { padding: 0 28px 22px; color: var(--rb-muted); font-size: 10px; line-height: 1.65; }
	.rb-panel { min-width: 0; background: #fff; }
	.rb-panel-body { padding-bottom: 28px; }
	.rb-back-gallery { min-height: 32px; margin-bottom: 20px; font-size: 11px; }
	.rb-panel-heading { margin-bottom: 28px; padding-bottom: 24px; border-bottom: 1px solid var(--rb-line); }
	.rb-panel fieldset { min-width: 0; margin: 0 0 28px; padding: 0; border: 0; }
	.rb-panel fieldset:last-child { margin-bottom: 0; }
	.rb-panel legend { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; padding: 0; font-size: 14px; font-weight: 500; }
	.rb-panel legend > span { color: var(--rb-muted); font-size: 11px; font-weight: 400; }
	.rb-style-grid, .rb-crown-grid, .rb-metal-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
	.rb-segments { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
	.rb-purity-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
	.rb-panel fieldset button { position: relative; display: flex; min-width: 0; min-height: 46px; align-items: center; justify-content: center; gap: 8px; padding: 12px 7px; border: 1px solid var(--rb-line); border-radius: 2px; background: #fff; color: var(--rb-ink); font-size: 12px; cursor: pointer; }
	.rb-panel fieldset button.selected { border-color: var(--rb-ink); box-shadow: inset 0 0 0 1px var(--rb-ink); }
	.rb-panel fieldset button:not(.selected):hover { border-color: #999; background: #fafafa; }
	.rb-panel fieldset :is(.rb-style-option, .rb-crown-option, .rb-metal-option), .rb-purity-grid button { flex-direction: column; }
	.rb-panel fieldset .rb-style-option { gap: 0; padding: 0 0 10px; overflow: hidden; border: 0; border-bottom: 1px solid var(--rb-line); border-radius: 0; }
	.rb-panel fieldset .rb-style-option.selected { box-shadow: 0 1px 0 var(--rb-ink); }
	.rb-style-option img { width: 100%; height: 100px; object-fit: contain; background: #f5f5f5; }
	.rb-style-option > span { padding-top: 9px; font-size: 11px; }
	.rb-panel :global(.rb-option-check) { position: absolute; top: 7px; right: 7px; padding: 3px; width: 18px; height: 18px; border-radius: 50%; background: #404040; color: #fff; }
	.rb-crown-option img { width: 100%; height: 65px; object-fit: contain; mix-blend-mode: multiply; }
	.rb-metal-option img { width: 60px; height: 45px; margin: 7px 0; object-fit: contain; }
	.rb-purity-grid button { align-items: flex-start !important; padding: 16px !important; }
	.rb-purity-grid strong { font-size: 16px; font-weight: 500; }
	.rb-panel fieldset small { color: var(--rb-muted); font-size: 10px; font-weight: 400; }
	.rb-field-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
	.rb-field-header label, .rb-engraving-field label { font-size: 14px; font-weight: 500; }
	:global(.rb-size-select), :global(.rb-engraving-input) { height: 50px; border-color: #ccc; border-radius: 2px; background: #fff; color: #404040; font-size: 16px; box-shadow: none; }
	.rb-field-note { margin-top: 8px !important; color: var(--rb-muted); font-size: 11px; }
	.rb-engraving-field { margin-top: 28px; }
	.rb-engraving-field label { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
	.rb-engraving-field label span { color: var(--rb-muted); font-size: 11px; font-weight: 400; }
	.rb-input-wrap { position: relative; }
	:global(.rb-engraving-input) { padding-right: 58px; }
	.rb-input-wrap > span { position: absolute; top: 16px; right: 14px; color: var(--rb-muted); font-size: 11px; }
	.rb-inscription { margin-top: 24px; padding: 24px 16px; background: #f7f7f7; text-align: center; }
	.rb-inscription > span { color: var(--rb-muted); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
	.rb-inscription p { margin: 14px 0; font: italic 400 28px/1.4 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; overflow-wrap: anywhere; }
	.rb-inscription small { color: var(--rb-muted); font-size: 10px; }
	.rb-review-title { margin: 32px 0 8px !important; font: 400 22px/1.3 var(--font-heading, Georgia, serif); }
	.rb-review { margin: 0; }
	.rb-review > div { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px 14px; padding: 15px 0; border-bottom: 1px solid var(--rb-line); }
	.rb-review dt { color: var(--rb-muted); font-size: 11px; }
	.rb-review dd { grid-column: 1; margin: 0; font-size: 13px; overflow-wrap: anywhere; }
	.rb-review button { grid-column: 2; grid-row: 1 / 3; align-self: center; min-height: 44px; padding: 5px; border: 0; background: none; color: var(--rb-ink); font-size: 11px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
	.rb-design-tools { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-top: 18px; }
	.rb-design-tools button { font-size: 11px; }
	.rb-panel-footer { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 14px 16px; padding: 20px 0 12px; border-top: 1px solid var(--rb-line); background: #fff; }
	.rb-estimate > span { display: block; margin-bottom: 5px; color: var(--rb-muted); font-size: 10px; }
	.rb-estimate strong { font: 400 28px/1.2 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; }
	.rb-step-actions { display: flex; grid-column: 1 / -1; gap: 10px; }
	:global(.rb-continue) { flex: 1; min-width: 0; height: 50px; justify-content: space-between; gap: 12px; padding: 0 20px; border: 1px solid #957025; border-radius: 5px; background: #957025; color: #fff; font-size: 13px; box-shadow: none; }
	:global(.rb-continue:hover) { border-color: #805e1e; background: #805e1e; }
	:global(.rb-back) { width: 50px; height: 50px; flex-shrink: 0; padding: 0; border-color: #ccc; border-radius: 2px; background: #fff; color: #404040; box-shadow: none; }
	.rb-footer-note { grid-column: 1 / -1; color: var(--rb-muted); font-size: 10px; }
	.rb-studio :is(button, a):focus-visible { outline: 2px solid #404040; outline-offset: 4px; }
	:global(.rb-dialog), :global(.rb-popover) { --primary: 0 0% 25%; --primary-foreground: 0 0% 100%; --accent: 0 0% 96%; --accent-foreground: 0 0% 25%; --ring: 0 0% 25%; border-color: #ddd; border-radius: 4px; background: #fff; color: #404040; font-family: var(--font-body, sans-serif); }
	:global(.rb-dialog) { width: calc(100% - 32px); max-height: calc(100svh - 32px); overflow-y: auto; }
	:global(.rb-dialog h2) { font: 400 27px/1.3 var(--font-heading, Georgia, serif); letter-spacing: -.025em; }
	:global(.rb-dialog input) { height: 46px; border-radius: 2px; box-shadow: none; }
	:global(.rb-dialog button:not([data-dialog-close])) { min-height: 44px; }
	.rb-dialog-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; margin-top: 12px; }
	.rb-size-tips { display: grid; gap: 12px; padding-left: 20px; color: #707070; font-size: 13px; line-height: 1.8; }
	.rb-dialog-note, .rb-copy-status { color: #707070; font-size: 12px; line-height: 1.7; }
	.rb-quote-form { display: grid; gap: 12px; }
	.rb-label { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; }
	.rb-label span { color: #707070; font-size: 11px; }
	.rb-quote-recap { display: grid; gap: 5px; padding: 16px 0; border-block: 1px solid #e5e5e5; }
	.rb-quote-recap > span, .rb-quote-recap small { color: #707070; font-size: 11px; }
	.rb-quote-recap strong { font-size: 13px; font-weight: 500; }
	.rb-form-error { font-size: 12px; line-height: 1.7; }
	.rb-quote-success { display: grid; justify-items: center; gap: 12px; padding: 20px 0; text-align: center; font-size: 13px; line-height: 1.7; }
	@media (max-width: 1100px) {
		.rb-studio { padding: 28px 32px 48px; }
		.rb-workspace { gap: 28px; }
		.rb-filters { flex-wrap: wrap; }
		.rb-filter-label { display: none; }
		:global(.rb-filter) { width: 160px; }
		.rb-preview-top { padding: 22px 20px 10px; }
		.rb-preview-top h2 { font-size: 24px; }
		.rb-view-label { display: none; }
		.rb-viewer-tools { padding-inline: 20px; }
		.rb-preview-mode { gap: 12px; }
		.rb-preview-mode button { font-size: 10px; }
		.rb-zoom button { width: 28px; }
		.rb-preview-caption { margin-inline: 20px; flex-wrap: wrap; }
		.rb-reference-note { padding-inline: 20px; }
		.rb-style-grid, .rb-crown-grid, .rb-metal-grid { gap: 8px; }
		.rb-style-option img { height: 80px; }
	}
	@media (max-width: 899px) {
		.rb-workspace { grid-template-columns: minmax(0, 1fr); }
		.rb-preview-column { position: relative; top: auto; }
		.rb-canvas { height: 360px; }
		.rb-view-label { display: block; }
		.rb-style-option img { height: 130px; }
		.rb-setting-gallery { gap: 24px 16px; }
		.rb-card-title { font-size: 21px; }
		.rb-card-detail { font-size: 11px; }
		.rb-progress button { padding-inline: 12px; gap: 9px; }
		.rb-progress :global(.rb-step-arrow) { display: none; }
	}
	@media (max-width: 639px) {
		.rb-studio { --rb-site-header: 165px; --rb-compact-preview: 236px; padding: 20px 16px 40px; }
		.rb-header { flex-direction: column; align-items: flex-start; gap: 12px; margin-bottom: 20px; }
		.rb-header h1 { font-size: 31px; }
		.rb-header .rb-intro { max-width: 310px; font-size: 12px; }
		.rb-return { margin-bottom: 10px; }
		.rb-header-actions { gap: 24px; }
		.rb-header-actions button { min-height: 36px; font-size: 11px; }
		.rb-progress button { min-height: 72px; flex-direction: column; gap: 3px; padding: 9px 4px; text-align: center; }
		.rb-step-number { min-height: 22px; font-size: 10px; }
		.rb-step-copy { flex: 0; }
		.rb-step-copy b { font-size: 11px; }
		.rb-step-copy small { display: none; }
		.rb-gallery-heading { align-items: flex-start; flex-direction: column; gap: 10px; padding: 28px 0 20px; }
		.rb-gallery-heading h2 { font-size: 27px; }
		.rb-gallery-heading p:last-child { font-size: 12px; }
		.rb-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 14px 0; }
		:global(.rb-filter), :global(.rb-sort), :global(.rb-search) { width: 100%; max-width: none; margin: 0; font-size: 11px; }
		.rb-gallery-count { gap: 6px 12px; padding: 14px 0; font-size: 10px; }
		.rb-gallery-count > span:nth-child(2) { max-width: 230px; }
		.rb-setting-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 14px; }
		.rb-setting-photo { aspect-ratio: .9; }
		.rb-card-action { gap: 5px; padding: 10px 8px; font-size: 9px; }
		.rb-card-action :global(svg) { width: 12px; flex-shrink: 0; }
		.rb-card-title { margin-top: 12px; font-size: 21px; }
		.rb-card-detail { min-height: 34px; font-size: 10px; }
		.rb-card-price { margin-top: 8px; font-size: 13px; }
		.rb-setting-card { padding-bottom: 14px; }
		.rb-selected-label { top: 8px; left: 8px; font-size: 8px; }
		.rb-gallery-note { font-size: 10px; }
		.rb-workspace { display: flex; flex-direction: column; align-items: stretch; gap: 24px; padding-top: 24px; }
		.rb-preview-column { position: sticky; z-index: 3; top: var(--rb-site-header); height: var(--rb-compact-preview); flex-shrink: 0; }
		.rb-preview-top { flex-shrink: 0; padding: 10px 14px 4px; }
		.rb-preview-top h2 { margin-top: 0; font-size: 18px; }
		.rb-preview-top .rb-eyebrow { display: none; }
		.rb-view-label { font-size: 7px; }
		.rb-canvas { flex: 1; height: auto; min-height: 70px; }
		.rb-style-reference { padding: 0 24px; }
		.rb-canvas :global(.ring-preview img) { padding: 0 24px; }
		.rb-viewer-tools { flex-shrink: 0; gap: 8px; padding: 0 12px; }
		.rb-preview-mode { gap: 12px; }
		.rb-preview-mode button { min-height: 32px; font-size: 9px; }
		.rb-zoom { gap: 2px; }
		.rb-zoom button { width: 28px; height: 30px; }
		.rb-angles { flex-shrink: 0; gap: 18px; padding: 0 12px 3px; }
		.rb-angles button { min-height: 26px; font-size: 8px; }
		.rb-preview-caption { flex-shrink: 0; flex-wrap: nowrap; gap: 6px; margin-inline: 14px; padding: 7px 0; font-size: 10px; }
		.rb-preview-caption > span:last-child { gap: 6px; font-size: 9px; }
		.rb-reference-note { flex-shrink: 0; padding: 0 14px 8px; font-size: 8px; line-height: 1.4; }
		.rb-panel-body { padding-bottom: 24px; }
		.rb-panel-heading h2 { font-size: 27px; scroll-margin-top: calc(var(--rb-site-header) + var(--rb-compact-preview) + 24px); }
		.rb-panel-heading p:last-child { font-size: 12px; }
		.rb-back-gallery { margin-bottom: 14px; }
		.rb-style-option img { height: 88px; }
		.rb-style-option > span { font-size: 10px; }
		.rb-panel fieldset button { font-size: 11px; }
		.rb-panel fieldset .rb-crown-option { padding: 9px 3px; font-size: 10px; }
		.rb-crown-option img { height: 55px; }
		.rb-metal-option img { width: 54px; height: 40px; }
		.rb-purity-grid button { padding: 14px !important; }
		.rb-purity-grid strong { font-size: 15px; }
		.rb-engraving-field label { flex-wrap: wrap; font-size: 13px; }
		.rb-panel-footer { gap: 12px; padding: 16px 0 10px; }
		.rb-estimate strong { font-size: 25px; }
		.rb-footer-note { font-size: 9px; }
		.rb-design-tools { gap: 4px 10px; }
		.rb-design-tools button { gap: 6px; font-size: 10px; }
	}
	@media (max-width: 360px) { .rb-studio { padding-inline: 12px; } .rb-header h1 { font-size: 28px; } .rb-setting-gallery { gap: 20px 10px; } .rb-card-action { font-size: 8px; } .rb-preview-caption > span:last-child { font-size: 8px; } }
	@media (max-width: 639px) and (max-height: 740px) { .rb-preview-column { position: relative; top: auto; } }
	@media (prefers-reduced-motion: reduce) { .rb-setting-photo > img { transition: none; } }
	.rb-catalogue-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: 30px 0 24px; }
	.rb-catalogue-heading h2 { margin: 0; font: 400 28px/1.3 var(--font-heading, Georgia, serif); scroll-margin-top: 165px; }
	.rb-catalogue-heading p { margin-top: 8px; color: #606060; font-size: 13px; }
	.rb-catalogue-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 16px 0; border-block: 1px solid var(--rb-line); font-size: 12px; }
	.rb-catalogue-toolbar form { display: flex; flex: 1; max-width: 470px; gap: 10px; }
	:global(.rb-catalogue-search) { min-width: 0; height: 42px; border-radius: 5px; box-shadow: none; }
	:global(.rb-catalogue-search-button) { height: 42px; border-radius: 5px; background: #957025; color: #fff; font-size: 12px; }
	.rb-catalogue-item { min-width: 0; }
	.rb-real-catalogue { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px 24px; padding-top: 24px; }
	.rb-catalogue-error { display: flex; align-items: center; gap: 16px; padding: 20px 0; font-size: 12px; }
	.rb-catalogue-empty { padding: 60px 0; color: #606060; text-align: center; }
	.rb-catalogue-pagination { display: flex; align-items: center; justify-content: center; gap: 22px; padding-top: 32px; font-size: 12px; }
	.rb-catalogue-pagination :global(button) { min-height: 42px; background: #fff; color: #404040; }
	.rb-original-ring { padding: 24px; }
	.rb-original-photo { display: block; width: 100%; aspect-ratio: 1; }
	.rb-original-photo img { width: 100%; height: 100%; object-fit: contain; }
	.rb-original-ring h2 { margin: 8px 0 10px; font: 400 24px/1.35 var(--font-heading, Georgia, serif); overflow-wrap: anywhere; }
	.rb-original-ring > p:not(.rb-eyebrow), .rb-original-ring > span { color: #606060; font-size: 11px; overflow-wrap: anywhere; }
	.rb-original-note { margin-top: 18px !important; padding-top: 14px; border-top: 1px solid var(--rb-line); line-height: 1.7; }
	.rb-catalogue-quote-note { max-width: 140px; align-self: end; color: #606060; font-size: 10px; text-align: right; }
	@media (max-width: 1100px) { .rb-real-catalogue { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 16px; } }
	@media (max-width: 767px) { .rb-real-catalogue { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 14px; } .rb-catalogue-heading { align-items: flex-start; flex-direction: column; gap: 12px; } .rb-catalogue-toolbar { flex-wrap: wrap; gap: 12px; } .rb-catalogue-toolbar form { order: 2; flex-basis: 100%; max-width: none; } .rb-catalogue-toolbar > .rb-text-link { margin-left: auto; font-size: 11px; } .rb-catalogue-heading h2 { font-size: 26px; } }
	@media (max-width: 639px) { .rb-preview-column:has(.rb-original-ring) { position: relative; top: auto; height: auto; } .rb-original-ring { display: grid; grid-template-columns: 100px minmax(0, 1fr); gap: 8px 16px; padding: 16px; } .rb-original-ring > .rb-eyebrow { grid-column: 1 / -1; } .rb-original-photo { grid-column: 1; grid-row: 2 / 6; } .rb-original-ring h2 { margin: 0; font-size: 17px; } .rb-original-note { grid-column: 1 / -1; margin-top: 4px !important; } .rb-original-ring > .rb-text-link { grid-column: 1 / -1; } .rb-catalogue-pagination { gap: 12px; font-size: 10px; } .rb-catalogue-pagination :global(button) { padding-inline: 10px; font-size: 11px; } }

 .rb-selections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding: 18px 0; border-bottom: 1px solid var(--rb-line); }
 .rb-selections article { display: flex; min-width: 0; align-items: center; gap: 20px; padding: 18px 22px; border: 1px solid #d9c89e; border-radius: 10px; background: #fbf8f1; }
 .rb-selections article:only-child { grid-column: 1 / -1; }
 .rb-selections img { width: 80px; height: 80px; flex-shrink: 0; object-fit: contain; border: 1px solid #eee7da; border-radius: 6px; background: #fff; }
 .rb-selections article > div { display: grid; min-width: 0; gap: 6px; }
 .rb-selections small { display: flex; align-items: center; gap: 6px; color: #75551c; font-size: 11px; font-weight: 500; }
 .rb-selections strong { font-size: 14px; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }
 .rb-selections span { display: flex; flex-wrap: wrap; gap: 4px 20px; }
 .rb-selections button { min-height: 36px; padding: 0; border: 0; background: none; color: #404040; font-size: 12px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
 .rb-catalogue-item { display: flex; min-width: 0; flex-direction: column; overflow: hidden; padding: 0; border: 1px solid #f0e9da; border-radius: 12px; background: #fff; color: #404040; text-align: left; cursor: pointer; }
 .rb-catalogue-item:hover { border-color: #957025; }
 .rb-catalogue-item > img { width: 100%; aspect-ratio: 1; object-fit: contain; }
 .rb-catalogue-title { margin: 16px 16px 8px; font-size: 15px; line-height: 1.6; }
 .rb-catalogue-meta { margin: 0 16px 18px; color: #606060; font-size: 10px; overflow-wrap: anywhere; }
 .rb-catalogue-choose { display: flex; width: calc(100% - 32px); justify-content: space-between; align-items: center; min-height: 44px; margin: auto 16px 4px; border-top: 1px solid #e5e5e5; font-size: 12px; }
 @media (max-width: 639px) { .rb-selections { grid-template-columns: minmax(0, 1fr); gap: 16px; } .rb-selections article { gap: 12px; padding: 14px; } .rb-selections img { width: 64px; height: 64px; } .rb-catalogue-title { margin: 12px 12px 8px; font-size: 12px; } .rb-catalogue-meta { margin: 0 12px 12px; font-size: 9px; } .rb-catalogue-choose { width: calc(100% - 24px); margin-inline: 12px; font-size: 11px; } }
</style>
