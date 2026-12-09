<script lang="ts">
	import { ArrowRight, ChevronDown, Grid2X2, List, Scale, SlidersHorizontal, X } from '@lucide/svelte'
	import { Slider } from 'bits-ui'
	import { Button } from '$lib/components/ui/button/index.js'
	import Input from '$lib/components/ui/input/input.svelte'
	import * as Dialog from '$lib/components/ui/dialog/index.js'
	import * as Select from '$lib/components/ui/select/index.js'
	import { carats, clarities, colours, cuts, diamondCarat, readDesign, shapeImage, shapes, type RingDesign } from './ring-builder-model.js'

	let { selection = $bindable(), onChoose }: { selection: RingDesign; onChoose: () => void } = $props()
	let minCarat = $state('0.50'), maxCarat = $state('3.00')
	let sort = $state('carat-low')
	let customCarat = $state(diamondCarat(selection))
	let display = $state<'grid' | 'list'>('grid')
	let advanced = $state(false), compareOpen = $state(false)
	let detail = $state<number | null>(null)
	let compared = $state<number[]>([])
	const filterError = $derived(
		!Number.isFinite(Number(minCarat)) || !Number.isFinite(Number(maxCarat)) || Number(minCarat) < .1 || Number(maxCarat) > 20 || Number(minCarat) > Number(maxCarat)
			? 'Enter a carat range between 0.10 and 20.00, with the minimum below the maximum.'
			: !readDesign(selection) ? 'Check your preference ranges. Minimum values must not exceed maximum values.' : '',
	)
	const results = $derived.by(() => {
		if (filterError) return []
		return carats.map((carat, index) => ({ ...carat, index })).filter(carat => Number(carat.size) >= Number(minCarat) && Number(carat.size) <= Number(maxCarat)).sort((a, b) => sort === 'carat-high' ? Number(b.size) - Number(a.size) : Number(a.size) - Number(b.size))
	})
	const detailCarat = $derived(detail === null ? null : carats[detail])
	const customValid = $derived(customCarat.trim() !== '' && Number.isFinite(Number(customCarat)) && Number(customCarat) >= .1 && Number(customCarat) <= 20 && !filterError)
	const rangeFields = [
		{ label: 'Table', suffix: '%', min: 'tableMin', max: 'tableMax', limit: 100, step: 1 },
		{ label: 'Depth', suffix: '%', min: 'depthMin', max: 'depthMax', limit: 100, step: 1 },
		{ label: 'L/W ratio', suffix: '', min: 'ratioMin', max: 'ratioMax', limit: 5, step: .01 },
	] as const
	function clearFilters() {
		minCarat = '0.50'; maxCarat = '3.00'; sort = 'carat-low'; compared = []
		for (const field of ['budgetMin', 'budgetMax', 'tableMin', 'tableMax', 'depthMin', 'depthMax', 'ratioMin', 'ratioMax'] as const) selection[field] = null
	}
	function toggleCompare(index: number) { compared = compared.includes(index) ? compared.filter(value => value !== index) : compared.length < 3 ? [...compared, index] : compared }
	function choose(index: number) { if (filterError) return; selection.carat = index; delete selection.requestedCarat; detail = null; compareOpen = false; onChoose() }
	function chooseCustom() { if (!customValid) return; selection.requestedCarat = Number(customCarat); onChoose() }
</script>

<div class="db-section" aria-labelledby="rb-step-heading">
	<header class="db-heading"><div><p>02 / Choose your diamond</p><h2 id="rb-step-heading" tabindex="-1">Find the diamond for your ring</h2><p class="db-intro">Choose your preferred specification. Our jeweller will source matching stones and confirm your quote.</p></div><div class="db-origin" aria-label="Diamond origin">{#each ['Natural', 'Lab grown'] as origin}<button type="button" class:active={selection.origin === origin} aria-label={origin === 'Natural' ? 'Natural diamond' : 'Lab-grown diamond'} aria-pressed={selection.origin === origin} onclick={() => { selection.origin = origin as RingDesign['origin'] }}>{origin === 'Natural' ? 'Natural' : 'Lab-Grown'}</button>{/each}</div></header>
	<div class="db-filter-panel">
		<div class="db-filter-grid">
		<fieldset class="db-shapes"><legend>Shape <span>{selection.shape}</span></legend><div>{#each shapes as shape}<button type="button" class:active={selection.shape === shape} aria-pressed={selection.shape === shape} aria-label={shape} onclick={() => selection.shape = shape}><img src={shapeImage(shape)} alt="" width="64" height="64" /><span>{shape}</span></button>{/each}</div></fieldset>
			<fieldset><legend>Cut <span>{selection.shape === 'Round' ? selection.cut : 'Round diamonds only'}</span></legend><div class="db-segments">{#each [...cuts].reverse() as cut}<button type="button" aria-pressed={selection.cut === cut} class:active={selection.cut === cut} disabled={selection.shape !== 'Round'} onclick={() => selection.cut = cut}>{cut === 'Very good' ? 'Very Good' : cut}</button>{/each}</div></fieldset>
			<fieldset><legend>Colour <span>{selection.colour}</span></legend><div class="db-segments db-colours">{#each [...colours].reverse() as colour}<button type="button" aria-label={`Colour ${colour}`} aria-pressed={selection.colour === colour} class:active={selection.colour === colour} onclick={() => selection.colour = colour}>{colour}</button>{/each}</div></fieldset>
			<fieldset><legend>Carat weight</legend><Slider.Root type="multiple" min={.5} max={3} step={.25} value={[Math.max(.5, Math.min(3, Number(minCarat) || .5)), Math.max(.5, Math.min(3, Number(maxCarat) || 3))]} onValueChange={values => { minCarat = values[0].toFixed(2); maxCarat = values[1].toFixed(2) }} class="db-slider"><span class="db-slider-track"><Slider.Range class="db-slider-range" /></span><Slider.Thumb index={0} class="db-slider-thumb" aria-label="Minimum carat slider" /><Slider.Thumb index={1} class="db-slider-thumb" aria-label="Maximum carat slider" /></Slider.Root><div class="db-range-inputs"><Input type="number" min="0" max="20" step="0.25" aria-label="Minimum carat" value={minCarat} oninput={event => minCarat = event.currentTarget.value} /><span>to</span><Input type="number" min="0" max="20" step="0.25" aria-label="Maximum carat" value={maxCarat} oninput={event => maxCarat = event.currentTarget.value} /><span>ct</span></div></fieldset>
			<fieldset><legend>Clarity <span>{selection.clarity}</span></legend><div class="db-segments db-clarities">{#each [...clarities].reverse() as clarity}<button type="button" aria-label={`Clarity ${clarity}`} aria-pressed={selection.clarity === clarity} class:active={selection.clarity === clarity} onclick={() => selection.clarity = clarity}>{clarity}</button>{/each}</div></fieldset>
			<fieldset><legend>Diamond budget <span>Optional · USD</span></legend><Slider.Root type="multiple" min={0} max={1000000} step={50} value={[selection.budgetMin ?? 0, selection.budgetMax ?? 1000000]} onValueChange={values => { selection.budgetMin = values[0] === 0 ? null : values[0]; selection.budgetMax = values[1] === 1000000 ? null : values[1] }} class="db-slider"><span class="db-slider-track"><Slider.Range class="db-slider-range" /></span><Slider.Thumb index={0} class="db-slider-thumb" aria-label="Minimum diamond budget slider" /><Slider.Thumb index={1} class="db-slider-thumb" aria-label="Maximum diamond budget slider" /></Slider.Root><div class="db-range-inputs"><Input type="number" min="0" max="1000000" step="50" placeholder="Minimum" aria-label="Minimum diamond budget" value={selection.budgetMin ?? ''} oninput={event => selection.budgetMin = event.currentTarget.value === '' ? null : Number(event.currentTarget.value)} /><span>to</span><Input type="number" min="0" max="1000000" step="50" placeholder="Maximum" aria-label="Maximum diamond budget" value={selection.budgetMax ?? ''} oninput={event => selection.budgetMax = event.currentTarget.value === '' ? null : Number(event.currentTarget.value)} /></div></fieldset>
		</div>
		<div class="db-filter-actions"><button type="button" class="db-advanced-toggle" aria-expanded={advanced} onclick={() => advanced = !advanced}><SlidersHorizontal size={20} /> Advanced options <ChevronDown size={16} /></button><button type="button" onclick={clearFilters}>Clear ranges <X size={13} /></button></div>
		{#if advanced}<div class="db-advanced">
			{#each ['polish', 'symmetry'] as field}<fieldset><legend>{field === 'polish' ? 'Polish' : 'Symmetry'}</legend><div class="db-segments">{#each ['Any', ...cuts] as value}<button type="button" class:active={selection[field as 'polish'] === value} aria-label={`${field} ${value}`} aria-pressed={selection[field as 'polish'] === value} onclick={() => selection[field as 'polish'] = value as RingDesign['polish']}>{value}</button>{/each}</div></fieldset>{/each}
			<fieldset><legend>Fluorescence</legend><div class="db-segments">{#each ['None', 'Faint', 'Medium', 'Strong'] as value}<button type="button" class:active={selection.fluorescence === value} aria-label={`Fluorescence ${value}`} aria-pressed={selection.fluorescence === value} onclick={() => selection.fluorescence = value as RingDesign['fluorescence']}>{value}</button>{/each}</div></fieldset>
			{#each rangeFields as field}<fieldset><legend>{field.label} <span>{field.suffix}</span></legend><div class="db-range-inputs"><Input type="number" min="0" max={field.limit} step={field.step} placeholder="Minimum" aria-label={`Minimum ${field.label.toLowerCase()}`} value={selection[field.min] ?? ''} oninput={event => selection[field.min] = event.currentTarget.value === '' ? null : Number(event.currentTarget.value)} /><span>to</span><Input type="number" min="0" max={field.limit} step={field.step} placeholder="Maximum" aria-label={`Maximum ${field.label.toLowerCase()}`} value={selection[field.max] ?? ''} oninput={event => selection[field.max] = event.currentTarget.value === '' ? null : Number(event.currentTarget.value)} /></div></fieldset>{/each}
			<fieldset><legend>Grading laboratory</legend><div class="db-segments">{#each ['Any', 'IGI', 'GIA'] as value}<button type="button" class:active={selection.certification === value} aria-label={`Certification ${value}`} aria-pressed={selection.certification === value} onclick={() => selection.certification = value as RingDesign['certification']}>{value}</button>{/each}</div></fieldset>
		</div>{/if}
		{#if filterError}<p class="db-filter-error" role="alert">{filterError}</p>{/if}
	</div>
	<div class="db-results-heading"><div><h3>Explore carat weights</h3><p>These are size references, rather than available stones. Choose a weight for your diamond request.</p></div><button type="button" class="db-compare-button" disabled={compared.length < 2} onclick={() => compareOpen = true}><Scale size={15} /> Compare weights ({compared.length})</button></div>
	<div class="db-toolbar"><span>{results.length} carat {results.length === 1 ? 'reference' : 'references'}</span><div class="db-display" aria-label="Diamond results layout"><button type="button" aria-label="Grid view" aria-pressed={display === 'grid'} onclick={() => display = 'grid'}><Grid2X2 size={17} /></button><button type="button" aria-label="List view" aria-pressed={display === 'list'} onclick={() => display = 'list'}><List size={18} /></button></div><Select.Root type="single" bind:value={sort}><Select.Trigger class="db-sort" aria-label="Sort diamonds">{sort === 'carat-low' ? 'Carat: low to high' : 'Carat: high to low'}</Select.Trigger><Select.Content class="rb-popover"><Select.Item value="carat-low">Carat: low to high</Select.Item><Select.Item value="carat-high">Carat: high to low</Select.Item></Select.Content></Select.Root></div>
	{#if display === 'grid'}<div class="db-results-grid">{#each results as result}<article class="db-diamond-card" data-testid={`diamond-option-${result.index}`}><button type="button" class="db-diamond-photo" aria-label={`View ${result.size} ct ${selection.shape} diamond`} onclick={() => detail = result.index}><img src={shapeImage(selection.shape)} alt={`${selection.shape} diamond shape reference`} width="200" height="200" /><span>View photo <ArrowRight size={14} /></span></button><div class="db-card-info"><h4>{result.size} Carat {selection.shape}</h4><p>{selection.colour} colour · {selection.clarity} clarity</p><small>{selection.origin === 'Natural' ? 'Natural diamond' : 'Lab-grown diamond'}{selection.shape === 'Round' ? ` · ${selection.cut} cut` : ''}</small><span class="db-estimate-label">Specification to be sourced</span><div class="db-card-actions"><label><input type="checkbox" checked={compared.includes(result.index)} disabled={!compared.includes(result.index) && compared.length >= 3} onchange={() => toggleCompare(result.index)} /> Compare weight</label><button type="button" aria-label={`Select ${result.size} ct ${selection.shape} diamond`} onclick={() => choose(result.index)}>Select <ArrowRight size={14} /></button></div></div></article>{/each}</div>{:else}<div class="db-table-scroll"><table class="db-table"><thead><tr><th>Compare</th><th>Shape</th><th>Carat</th><th>Colour</th><th>Clarity</th><th>Cut</th><th>Availability</th><th><span class="sr-only">Choose a diamond</span></th></tr></thead><tbody>{#each results as result}<tr><td><input type="checkbox" aria-label={`Compare ${result.size} ct diamond`} checked={compared.includes(result.index)} disabled={!compared.includes(result.index) && compared.length >= 3} onchange={() => toggleCompare(result.index)} /></td><td><img src={shapeImage(selection.shape)} alt="" />{selection.shape}</td><td>{result.size}</td><td>{selection.colour}</td><td>{selection.clarity}</td><td>{selection.shape === 'Round' ? selection.cut : '—'}</td><td>Sourced on request</td><td><button type="button" aria-label={`View ${result.size} ct ${selection.shape} diamond`} onclick={() => detail = result.index}>View details <ArrowRight size={14} /></button></td></tr>{/each}</tbody></table></div>{/if}
	{#if !results.length}<div class="db-empty"><h3>No options match this range.</h3><p>Try widening the carat range, or request an exact weight below.</p><button type="button" onclick={clearFilters}>Clear ranges <ArrowRight size={15} /></button></div>{/if}
	<div class="db-custom-weight"><div><h3>Have a specific weight in mind?</h3><p>Enter any weight from 0.10 to 20.00 ct.</p></div><div><Input type="number" min="0.10" max="20" step="0.01" aria-label="Requested diamond carat" value={customCarat} oninput={event => customCarat = event.currentTarget.value} /><span>ct</span><Button class="db-primary" disabled={!customValid} onclick={chooseCustom}>Use this specification <ArrowRight size={16} /></Button></div></div>
	<p class="db-note">Photos are references for your selected diamond shape, not images of a reserved stone. Certification and availability are confirmed when our team sources your stone.</p>
</div>

<Dialog.Root open={detail !== null} onOpenChange={open => { if (!open) detail = null }}><Dialog.Content class="db-detail-dialog">{#if detailCarat}<div class="db-detail-view"><img src={shapeImage(selection.shape)} alt={`${selection.shape} diamond photo reference`} width="720" height="720" /><span>Diamond photo reference</span></div><div class="db-detail-copy"><Dialog.Title>{detailCarat.size} Carat {selection.shape} Diamond</Dialog.Title><Dialog.Description>{selection.origin === 'Natural' ? 'Natural diamond' : 'Lab-grown diamond'} · Your requested specification</Dialog.Description><dl><div><dt>Colour</dt><dd>{selection.colour}</dd></div><div><dt>Clarity</dt><dd>{selection.clarity}</dd></div>{#if selection.shape === 'Round'}<div><dt>Cut</dt><dd>{selection.cut}</dd></div>{/if}<div><dt>Fluorescence preference</dt><dd>{selection.fluorescence}</dd></div><div><dt>Certification preference</dt><dd>{selection.certification}</dd></div></dl><p>Final price and the certificate of a matching stone will be confirmed with your quote.</p><Button class="db-primary" onclick={() => choose(detail!)}>Use this specification <ArrowRight size={16} /></Button></div>{/if}</Dialog.Content></Dialog.Root>
<Dialog.Root bind:open={compareOpen}><Dialog.Content class="db-compare-dialog"><Dialog.Title>Compare carat weights</Dialog.Title><Dialog.Description>Photos compare approximate visual weight. Actual dimensions depend on the cut of the sourced stone.</Dialog.Description><div class="db-comparison">{#each compared as index}<div><img style:transform={`scale(${Math.cbrt(Number(carats[index].size) / 3)})`} src={shapeImage(selection.shape)} alt={`${selection.shape} diamond shape reference`} /><h4>{carats[index].size} ct {selection.shape}</h4><p>{selection.colour} · {selection.clarity}</p><Button class="db-primary" aria-label={`Choose compared ${carats[index].size} ct diamond`} onclick={() => choose(index)}>Use specification</Button></div>{/each}</div></Dialog.Content></Dialog.Root>

<style>
	.db-section { --db-ink: var(--rj-ink, #404040); --db-muted: #606060; --db-line: var(--rj-line, #e5e5e5); --db-accent: #957025; --ring: 41 60% 36%; padding-top: 28px; color: var(--db-ink); font-family: var(--font-body, 'Figtree', sans-serif); }
	.db-section :is(h2, h3, h4, p) { margin: 0; }
	.db-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 24px; }
	.db-heading > div > p { color: var(--db-muted); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; }
	.db-heading h2 { margin-top: 8px; font: 400 30px/1.3 var(--font-heading, Georgia, serif); letter-spacing: -.025em; scroll-margin-top: 165px; }
	.db-heading h2:focus { outline: none; }
	.db-origin { display: grid; grid-template-columns: 1fr 1fr; min-width: 240px; border: 1px solid #ccc; border-radius: 5px; overflow: hidden; }
	.db-origin > button { min-height: 44px; padding: 8px 22px; border: 0; background: #fff; color: var(--db-ink); font-size: 13px; cursor: pointer; }
	.db-origin > button.active { background: var(--db-accent); color: #fff; }
	.db-filter-panel { padding: 24px; border: 1px solid var(--db-line); border-radius: 5px; background: #fff; }
	.db-filter-panel fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
	.db-filter-panel legend { display: flex; width: 100%; justify-content: space-between; gap: 10px; margin-bottom: 14px; padding: 0; font-size: 13px; font-weight: 500; }
	.db-filter-panel legend span { color: var(--db-muted); font-size: 10px; font-weight: 400; }
	.db-shapes { align-self: start; }
	.db-shapes > div { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; }
	.db-shapes button { display: flex; min-width: 0; flex-direction: column; align-items: center; gap: 8px; min-height: 100px; padding: 10px 4px; border: 1px solid transparent; border-radius: 5px; background: #fff; color: var(--db-ink); font-size: 12px; cursor: pointer; }
	.db-shapes button.active { border-color: var(--db-accent); background: #fbf8f1; }
	.db-shapes button:hover { border-color: var(--db-accent); }
	.db-shapes img { width: 64px; height: 64px; max-width: 100%; object-fit: contain; mix-blend-mode: multiply; }
	.db-filter-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 36px; }
	.db-segments { display: flex; width: 100%; border: 1px solid #ccc; border-radius: 4px; overflow: hidden; }
	.db-segments button { flex: 1; min-width: 0; min-height: 40px; padding: 8px 4px; border: 0; border-right: 1px solid #ddd; background: #fff; color: var(--db-ink); font-size: 11px; cursor: pointer; }
	.db-segments button:last-child { border-right: 0; }
	.db-segments button.active { background: #f3f3f3; box-shadow: inset 0 -2px var(--db-accent); }
	.db-segments button:disabled { color: #777; background: #f7f7f7; cursor: default; }
	.db-clarities button { padding-inline: 2px; font-size: 9px; }
	:global(.db-slider) { position: relative; display: flex; height: 14px; align-items: center; margin: 3px 8px 13px; touch-action: none; user-select: none; }
	.db-slider-track { display: block; width: 100%; height: 3px; background: #e5e5e5; }
	:global(.db-slider-range) { position: absolute; height: 3px; background: #957025; }
	:global(.db-slider-thumb) { top: 50%; display: block; width: 15px; height: 15px; margin-top: -7.5px; border: 1px solid #957025; border-radius: 50%; background: #fff; cursor: grab; }
	.db-range-inputs { display: flex; min-width: 0; align-items: center; gap: 10px; }
	.db-range-inputs :global(input) { min-width: 0; width: 100%; height: 36px; border-color: #ccc; border-radius: 4px; background: #fff; color: var(--db-ink); font-size: 12px; box-shadow: none; }
	.db-range-inputs > span { color: var(--db-muted); font-size: 11px; }
	.db-filter-actions { margin-top: 24px; padding-top: 14px; border-top: 1px solid var(--db-line); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
	.db-filter-actions button { display: inline-flex; min-height: 40px; align-items: center; gap: 7px; padding: 0; border: 0; background: none; color: var(--db-ink); font-size: 11px; cursor: pointer; }
	.db-filter-actions .db-advanced-toggle { min-height: 48px; gap: 10px; padding: 10px 16px; border: 1px solid var(--db-accent); border-radius: 5px; background: #fbf8f1; color: #75551c; font-size: 14px; font-weight: 500; }
	.db-filter-actions .db-advanced-toggle:hover, .db-filter-actions .db-advanced-toggle[aria-expanded='true'] { background: #f2ead9; }
	.db-advanced { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 36px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--db-line); }
	.db-filter-error { margin-top: 16px !important; font-size: 12px; }
	.db-results-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: 32px 0 22px; }
	.db-results-heading h3 { font: 400 25px/1.3 var(--font-heading, Georgia, serif); font-family: var(--font-heading, Georgia, serif) !important; }
	.db-results-heading p { max-width: 720px; margin-top: 8px; color: var(--db-muted); font-size: 12px; line-height: 1.7; }
	.db-compare-button { display: flex; min-height: 42px; flex-shrink: 0; align-items: center; gap: 8px; padding: 8px 14px; border: 1px solid #ccc; border-radius: 4px; background: #fff; color: var(--db-ink); font-size: 12px; cursor: pointer; }
	.db-compare-button:disabled { color: #777; cursor: default; }
	.db-toolbar { display: flex; align-items: center; gap: 18px; padding: 14px 0; border-block: 1px solid var(--db-line); font-size: 12px; }
	.db-display { display: flex; gap: 4px; margin-left: auto; }
	.db-display button { display: grid; width: 36px; height: 36px; place-items: center; border: 0; background: #fff; color: var(--db-muted); cursor: pointer; }
	.db-display button[aria-pressed='true'] { color: var(--db-accent); background: #f7f7f7; }
	:global(.db-sort) { width: 190px; height: 38px; border-color: #ddd; border-radius: 4px; background: #fff; color: #404040; font-size: 11px; box-shadow: none; }
	.db-results-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px 24px; padding-top: 24px; }
	.db-diamond-card { min-width: 0; border: 1px solid #eee8da; border-radius: 12px; overflow: hidden; background: #fff; }
	.db-diamond-photo { position: relative; display: grid; width: 100%; aspect-ratio: 1.15; place-items: center; padding: 30px; border: 0; background: #fff; cursor: pointer; }
	.db-diamond-photo > img { width: 100%; height: 100%; max-width: 190px; max-height: 190px; object-fit: contain; }
	.db-diamond-photo > span { position: absolute; right: 14px; bottom: 10px; left: 14px; display: flex; justify-content: space-between; align-items: center; color: var(--db-muted); font-size: 10px; }
	.db-card-info { padding: 14px 16px 0; }
	.db-card-info h4 { font-size: 15px; font-weight: 400; line-height: 1.5; }
	.db-card-info > p { margin-top: 7px; color: var(--db-muted); font-size: 11px; }
	.db-card-info > small { display: block; margin-top: 5px; color: var(--db-muted); font-size: 10px; }
	.db-estimate-label { display: block; margin-top: 4px; color: var(--db-muted); font-size: 9px; }
	.db-card-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 16px; padding: 12px 0; border-top: 1px solid var(--db-line); }
	.db-card-actions label { display: flex; min-height: 36px; align-items: center; gap: 7px; font-size: 11px; cursor: pointer; }
	.db-section input[type='checkbox'] { width: 15px; height: 15px; accent-color: var(--db-accent); }
	.db-card-actions button, .db-table button { display: flex; min-height: 36px; align-items: center; gap: 7px; padding: 0; border: 0; background: none; color: var(--db-ink); font-size: 11px; cursor: pointer; }
	.db-table-scroll { max-width: 100%; overflow-x: auto; }
	.db-table { width: 100%; margin-top: 18px; border-collapse: collapse; font-size: 12px; text-align: left; }
	.db-table th { padding: 14px 10px; border-bottom: 1px solid #ccc; color: var(--db-muted); font-size: 11px; font-weight: 500; white-space: nowrap; }
	.db-table td { padding: 16px 10px; border-bottom: 1px solid var(--db-line); white-space: nowrap; }
	.db-table td img { display: inline-block; width: 32px; height: 32px; margin-right: 8px; object-fit: contain; vertical-align: middle; }
	.db-empty { display: flex; min-height: 220px; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; }
	.db-empty h3 { font-size: 18px; font-weight: 400; }
	.db-empty p { color: var(--db-muted); font-size: 12px; }
	.db-empty button { display: flex; min-height: 44px; align-items: center; gap: 12px; padding: 0; border: 0; background: none; color: var(--db-ink); font-size: 12px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
	.db-note { margin-top: 24px !important; color: var(--db-muted); font-size: 11px; line-height: 1.7; }
	.db-section :is(button, input):focus-visible { outline: 2px solid #957025; outline-offset: 3px; }
	:global(.db-detail-dialog), :global(.db-compare-dialog) { --primary: 41 60% 36%; --primary-foreground: 0 0% 100%; --ring: 41 60% 36%; width: calc(100% - 32px); max-width: 900px; max-height: calc(100svh - 32px); overflow-y: auto; border: 1px solid #e5e5e5; border-radius: 5px; background: #fff; color: #404040; font-family: var(--font-body, sans-serif); }
	:global(.db-detail-dialog) { display: grid; grid-template-columns: 1fr 1fr; gap: 0; padding: 0; }
	.db-detail-view { position: relative; display: grid; min-height: 400px; place-items: center; overflow: hidden; background: #fff; }
	.db-detail-view > img { width: 100%; height: auto; aspect-ratio: 1; max-height: 400px; padding: 36px; object-fit: contain; }
	.db-detail-view > span { position: absolute; bottom: 24px; right: 0; left: 0; color: #606060; font-size: 10px; text-align: center; pointer-events: none; }
	.db-detail-copy { display: grid; align-content: center; gap: 18px; padding: 40px 28px; }
	:global(.db-detail-dialog h2), :global(.db-compare-dialog h2) { font: 400 27px/1.3 var(--font-heading, Georgia, serif); letter-spacing: -.025em; }
	.db-detail-copy dl { display: grid; gap: 10px; margin: 0; font-size: 12px; }
	.db-detail-copy dl > div { display: flex; justify-content: space-between; gap: 12px; }
	.db-detail-copy dt { color: #606060; }
	.db-detail-copy dd { margin: 0; }
	.db-detail-copy > p { margin: 0; color: #606060; font-size: 11px; line-height: 1.7; }
	:global(.db-primary) { min-height: 46px; justify-content: space-between; gap: 12px; border-radius: 5px; background: #957025; color: #fff; font-size: 12px; }
	:global(.db-primary:hover) { background: #805e1e; }
	.db-comparison { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 20px; }
	.db-comparison > div { display: grid; align-content: start; gap: 12px; min-width: 0; font-size: 12px; text-align: center; }
	.db-comparison img { width: 100%; height: 140px; object-fit: contain; }
	.db-comparison h4 { margin: 0; font-size: 15px; font-weight: 400; }
	.db-comparison p { margin: 0; color: #606060; font-size: 11px; }
	@media (max-width: 1100px) { .db-filter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; } .db-shapes > div { gap: 5px; } .db-shapes img { width: 52px; height: 52px; } .db-results-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 16px; } .db-shapes button { font-size: 11px; } }
	@media (max-width: 767px) { .db-heading { align-items: flex-start; flex-direction: column; gap: 18px; } .db-heading h2 { font-size: 28px; } .db-origin { min-width: 240px; } .db-filter-panel { padding: 20px; } .db-shapes > div { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 7px; } .db-results-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .db-results-heading { align-items: flex-start; flex-direction: column; gap: 16px; } .db-results-heading h3 { font-size: 24px; } .db-results-heading p { font-size: 11px; } .db-table { min-width: 700px; } }
	@media (max-width: 639px) { .db-section { padding-top: 24px; } .db-filter-panel { padding: 16px; } .db-heading h2 { font-size: 26px; } .db-filter-grid { grid-template-columns: minmax(0, 1fr); gap: 22px; } .db-shapes > div { gap: 6px 2px; } .db-shapes button { min-height: 88px; padding-inline: 2px; font-size: 10px; } .db-shapes img { width: 44px; height: 44px; } .db-filter-actions { align-items: center; } .db-advanced { grid-template-columns: minmax(0, 1fr); gap: 22px; } .db-toolbar { flex-wrap: wrap; gap: 10px; } :global(.db-sort) { width: 180px; } .db-toolbar > span { width: calc(100% - 100px); font-size: 11px; } .db-display { margin-left: auto; } .db-results-grid { gap: 20px 12px; } .db-diamond-photo { padding: 22px; aspect-ratio: 1; } .db-diamond-photo > span { right: 10px; left: 10px; font-size: 8px; } .db-card-info { padding: 12px 10px 0; } .db-card-info h4 { font-size: 13px; } .db-card-info > p { font-size: 10px; } .db-card-info > small { min-height: 28px; font-size: 9px; } .db-estimate-label { min-height: 24px; font-size: 8px; } .db-card-actions { flex-wrap: wrap; gap: 2px; margin-top: 10px; padding-block: 8px; } .db-card-actions label, .db-card-actions button { font-size: 10px; } .db-note { font-size: 10px; } :global(.db-detail-dialog) { grid-template-columns: minmax(0, 1fr); } .db-detail-view { min-height: 250px; max-height: 300px; } .db-detail-view > img { max-height: 300px; padding: 28px; } .db-detail-copy { gap: 16px; padding: 28px 20px; } :global(.db-detail-dialog h2), :global(.db-compare-dialog h2) { font-size: 23px; } .db-comparison { gap: 10px; } .db-comparison img { height: 80px; } .db-comparison h4 { font-size: 12px; } .db-comparison :global(.db-primary) { padding: 8px; font-size: 10px; } }

 .db-heading > div > .db-intro { max-width: 600px; margin-top: 12px; color: #606060; font-size: 12px; line-height: 1.7; text-transform: none; letter-spacing: 0; }
 .db-custom-weight { display: flex; justify-content: space-between; align-items: center; gap: 24px; margin-top: 28px; padding-block: 24px; border-block: 1px solid var(--db-line); }
 .db-custom-weight h3 { font-size: 20px; font-weight: 400; line-height: 1.4; }
 .db-custom-weight p { margin-top: 6px; color: #606060; font-size: 14px; line-height: 1.6; }
 .db-custom-weight > div:last-child { display: flex; align-items: center; gap: 10px; }
 .db-custom-weight :global(input) { width: 112px; height: 52px; border-color: #ccc; border-radius: 5px; font-size: 16px; box-shadow: none; }
 .db-custom-weight :global(.db-primary) { min-height: 52px; padding-inline: 20px; font-size: 14px; }
 .db-custom-weight span { font-size: 14px; }
 @media (max-width: 1100px) { .db-advanced { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; } }
 @media (max-width: 767px) { .db-custom-weight { align-items: flex-start; flex-direction: column; } }
 @media (max-width: 639px) { .db-advanced { grid-template-columns: minmax(0, 1fr); } .db-custom-weight > div:last-child { width: 100%; flex-wrap: wrap; } .db-custom-weight :global(.db-primary) { flex: 1 1 100%; } .db-custom-weight :global(input) { width: 88px; } }
</style>
