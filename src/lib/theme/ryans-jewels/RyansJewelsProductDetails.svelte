
<script lang="ts">
	import { goto, preloadData } from '$app/navigation'
	import { Heart, ShoppingBag, Minus, Plus, Expand } from '@lucide/svelte'
	import { page } from '$app/state'
	import { onMount } from 'svelte'
	import { Slider } from 'bits-ui'
	import { toast } from 'svelte-sonner'
	import { dateOnly, formatPrice, time, timestampToAgo } from '$lib/core/utils/index.js'
	import { productService } from '$lib/core/services/index.js'
	import { useProductState } from '$lib/core/composables/index.js'
	import LoginModal from '$lib/components/auth/login-modal.svelte'
	import RjCarousel from './RjCarousel.svelte'
	import RjProductCard from './RjProductCard.svelte'
	import { productRating, withoutDemoProducts } from './product-filters.js'
	import type { Component, Snippet } from 'svelte'
	import { instagramStrip } from './footer-content.js'
	import { ryansSeoText } from './seo.js'
	import RjWideBanner from './RjWideBanner.svelte'
	import RjImageViewer from './RjImageViewer.svelte'
	import PincodeCheck from '$lib/components/product-catalogue/pincode-check.svelte'
	import StoreCheck from '../../../routes/(www)/products/[slug]/components/store-check.svelte'
	import { addSelectionToCart } from './cart-flow.js'
	import { setWishlistSaved } from './wishlist-flow.js'
	let addingToCart = $state(false)
	let buyingNow = $state(false)
	import { ringStyleControl, ringStyleImage, caratSizeChoices, adjacentProductImage, variationControls, nonVariationAttributes, diamondImageForShape, discountPercent, groupedProductForAttribute, groupedProductForSelections, groupedValuesForAttribute, metalColorImage, metalColorTone, productAttributeValue, productDetailParagraphs, productImages, toggleStoredId, variantForOption, variantForSelections } from './product-details.logic.js'

	let { demo = null }: { demo?: { state: any; onWishlist: (key: string) => void; onCheckout: () => void; outOfStock: boolean; relatedProducts: any[]; selectOption: (id: string, value: string) => any; shapeImage: (value: string) => string; styleImage: (value: string) => string; delivery: Snippet; availability: Snippet; extras: Snippet } | null } = $props()
	const COMPARE_STORAGE_KEY = demo ? 'ryans-jewels-demo-compare-products' : 'ryans-jewels-compare-products'
	const productState = demo?.state || useProductState()
	const data = $derived(page.data)
	let selectedProduct = $state<any>(null)
	let pageProductSlug = $state('')
	const product = $derived(selectedProduct || demo?.state.product || data?.product || {})
	const variants = $derived(product?.variants || [])
	const currency = $derived(data?.store?.currency?.code || 'USD')
	let selectedVariant = $state<any>(null)
	let selectionKey = $state('')
	let activeImage = $state('')
	let viewerIndex = $state<number | null>(null)
	let galleryTrack: HTMLDivElement
	let mobileImageIndex = $state(0)
	let relatedProducts = $state<any[]>([])
	let relatedLoading = $state(false)
	let wishlistLoading = $state(false)
	let compared = $state(false)
	let activeTab = $state<'details' | 'reviews'>('details')
	let visibleReviewCount = $state(2)
	let customizationRequest = 0
	let reviewLinkHandled = false

	$effect(() => {
		const slug = data?.product?.slug || ''
		if (slug === pageProductSlug) return
		pageProductSlug = slug
		selectedProduct = null
		reviewLinkHandled = false
	})

	$effect(() => {
		const nextKey = `${product.id || ''}:${page.url.searchParams.get('variant_id') || ''}`
		if (selectionKey !== nextKey || !selectedVariant || !variants.some((variant: any) => variant.id === selectedVariant.id)) {
			selectionKey = nextKey
			const requestedVariant = variants.find((variant: any) => variant.id === page.url.searchParams.get('variant_id'))
			selectedVariant = requestedVariant || variants.find((variant: any) => variant.stock > 0) || variants[0] || product
		}
		productState.selectedVariant = selectedVariant || {}
	})

	$effect(() => {
		if (!product?.id || reviewLinkHandled || page.url.searchParams.get('review') !== '1') return
		reviewLinkHandled = true
		activeTab = 'reviews'
		productState.showReviewForm = true
	})

	const images = $derived(productImages(product, selectedVariant))
	$effect(() => {
		if (!images.includes(activeImage)) activeImage = images[0] || ''
		productState.selectedImage = activeImage
	})
	function showAdjacentImage(direction: -1 | 1) {
		activeImage = adjacentProductImage(images, activeImage, direction)
	}

	const price = $derived(Number(selectedVariant?.price ?? product?.price ?? 0))
	const mrp = $derived(Number(selectedVariant?.mrp ?? product?.mrp ?? price))
	const priceGapPercent = $derived(discountPercent(price, mrp))
	const category = $derived(product?.category?.name || [...(product?.categoryHierarchy || [])].reverse().find((item: any) => item.name !== product.title)?.name || '')
	const ratings = $derived(Array.isArray(product?.ratings) ? product.ratings : [])
	const testimonials = $derived([...ratings, ...(Array.isArray(product?.brandReviews) ? product.brandReviews : [])])
	const displayedTestimonials = $derived(testimonials.slice(0, 10))
	const rating = $derived(productRating(product))
	const reviewCount = $derived(Number(product?.reviewCount ?? product?.ratingCount ?? ratings.length) || ratings.length)
	const inStock = $derived(!demo?.outOfStock && (!product?.manageInventory || Number(selectedVariant?.stock ?? product?.stock ?? 0) > 0))
	const attributes = $derived(demo && selectedVariant?.attributes ? selectedVariant.attributes : Array.isArray(product?.attributes) ? product.attributes : [])
	const productDescription = $derived(ryansSeoText(product?.description))
	const detailParagraphs = $derived(productDetailParagraphs(productDescription, product?.subtitle))
	const metalType = $derived(productAttributeValue(attributes, /metal\s*type/i))
	const metalColor = $derived(productAttributeValue(attributes, /metal\s*color/i))
	const caratWeight = $derived(productAttributeValue(attributes, /(carat|diamond).*weight|weight.*(carat|diamond)/i))
	const stoneQuality = $derived(productAttributeValue(attributes, /(stone|diamond).*quality|quality.*(stone|diamond)/i))
	const stoneShape = $derived(productAttributeValue(attributes, /(center\s*)?(stone|diamond).*shape|shape.*(stone|diamond)/i))
	const diamondImage = $derived(diamondImageForShape(stoneShape))
	const stoneSetting = $derived(productAttributeValue(attributes, /(center\s*)?(stone|diamond).*setting|setting.*(stone|diamond)/i))
	const stoneType = $derived(productAttributeValue(attributes, /(stone|diamond)\s*type|type.*(stone|diamond)/i) || (/lab[\s-]*grown/i.test(`${product?.title || ''} ${product?.description || ''}`) ? 'Lab Grown Diamond' : /diamond/i.test(`${product?.title || ''} ${product?.description || ''}`) ? 'Natural Diamond' : ''))
	const ringSize = $derived(productAttributeValue(attributes, /ring\s*size/i))
	const ringHeight = $derived(selectedVariant?.height || product?.height || productAttributeValue(attributes, /ring\s*height/i))
	const dimensionUnit = $derived(selectedVariant?.dimensionUnit || product?.dimensionUnit || 'mm')
	const detailImage = $derived(images[1] || activeImage)
	const goldInfo = $derived([metalType, metalColor, product?.weight ? `${product.weight} ${product.weightUnit || 'g'}` : ''].filter(Boolean).join(' · ') || 'Metal details unavailable')
	const dimensionInfo = $derived([
		product?.width ? `${product.width} ${product.dimensionUnit || 'mm'} Width` : '',
		product?.height ? `${product.height} ${product.dimensionUnit || 'mm'} Height` : '',
		product?.len ? `${product.len} ${product.dimensionUnit || 'mm'} Length` : '',
		ringSize ? `Ring Size ${ringSize}` : ''
	].filter(Boolean).join(' × ') || 'Dimensions unavailable')
	const diamondInfo = $derived([stoneQuality, caratWeight, stoneShape].filter(Boolean).join(' · ') || 'Diamond details unavailable')
	const diamondMeta = $derived([stoneSetting ? `${stoneSetting} setting` : '', ringSize ? `Size ${ringSize}` : ''].filter(Boolean).join(' · '))
	const productOptions = $derived(Array.isArray(product?.options) ? product.options : productState.productOptions || [])
	const optionCards = $derived(variationControls(product))
	const otherAttributes = $derived(nonVariationAttributes(product))
	const catalogRingStyles = $derived(ringStyleControl(product))
	const selectedRingStyle = $derived(catalogRingStyles ? selectedValue(catalogRingStyles) || catalogRingStyles.values[0]?.value || '' : '')
	const stoneControl = $derived(optionCards.find((option) => /(stone|diamond)\s*type|type.*(stone|diamond)/i.test(option.title.replaceAll('_', ' '))))
	const shapeControl = $derived(optionCards.find((option) => /(stone|diamond).*shape|shape.*(stone|diamond)|diamond\s*cut/i.test(option.title.replaceAll('_', ' '))))
	let Social = $state<Component | null>(null)
	let changingVariation = $state(false)
	function lazySocial(node: HTMLElement) {
		const observer = new IntersectionObserver(async ([entry]) => {
			if (!entry.isIntersecting) return
			observer.disconnect()
			Social = (await import('./RjSocial.svelte')).default
		}, { rootMargin: '300px' })
		observer.observe(node)
		return { destroy: () => observer.disconnect() }
	}
	const metalColorOption = $derived(productOptions.find((option: any) => /\bmetal\s*color\b/i.test(option.title || option.type || '')))
	const caratWeightOption = $derived(productOptions.find((option: any) => /(carat|diamond).*weight|weight.*(carat|diamond)/i.test(option.title || option.type || '')))
	const ringSizeOption = $derived(productOptions.find((option: any) => /ring\s*size|^size$/i.test(option.title || option.type || '')))
	const stoneShapeOption = $derived(productOptions.find((option: any) => /(center\s*)?(stone|diamond).*shape|shape.*(stone|diamond)|diamond\s*cut/i.test(option.title || option.type || '')))
	const stoneTypeOption = $derived(productOptions.find((option: any) => /(stone|diamond)\s*type|type.*(stone|diamond)/i.test(option.title || option.type || '')))
	const metalColorAggregationKey = $derived(Object.keys(product?.ag || {}).find((key) => /\bmetal\s*color\b/i.test(key)) || '')
	const caratWeightAggregationKey = $derived(Object.keys(product?.ag || {}).find((key) => /(carat|diamond).*weight|weight.*(carat|diamond)/i.test(key)) || '')
	const ringSizeAggregationKey = $derived(Object.keys(product?.ag || {}).find((key) => /ring\s*size/i.test(key)) || '')
	const stoneShapeAggregationKey = $derived(Object.keys(product?.ag || {}).find((key) => /(center\s*)?(stone|diamond).*shape|shape.*(stone|diamond)/i.test(key)) || '')
	const stoneTypeAggregationKey = $derived(Object.keys(product?.ag || {}).find((key) => /(stone|diamond)\s*type|type.*(stone|diamond)/i.test(key)) || '')
	const groupedProducts = $derived(Array.isArray(product?.pg) ? product.pg : [])
	const currentGroupedProduct = $derived(groupedProducts.find((item: any) => item.id === product.id || item.slug === product.slug))
	function adminValues(option: any, aggregationKey: string, currentValue: string) {
		const values = groupedValuesForAttribute(groupedProducts, currentGroupedProduct, aggregationKey)
		return [...new Set((values.length ? values : [
			...(option?.values || []).map((item: any) => item.value),
			...((aggregationKey && product?.ag?.[aggregationKey]) || []),
			currentValue
		]).filter(Boolean))] as string[]
	}
	const metalColorValues = $derived.by(() => {
		const values = adminValues(metalColorOption, metalColorAggregationKey, metalColor)
		return [...['yellow', 'rose', 'white'].flatMap((tone) => values.filter((value) => metalColorTone(value) === tone)), ...values.filter((value) => !['yellow', 'rose', 'white'].includes(metalColorTone(value)))]
	})
	const stoneShapeValues = $derived(adminValues(stoneShapeOption, stoneShapeAggregationKey, stoneShape))
	const stoneTypeValues = $derived(adminValues(stoneTypeOption, stoneTypeAggregationKey, stoneType))
	const customizationInitial = $derived({ metal: metalColor, carat: caratWeight, size: ringSize, cut: stoneShape, stone: stoneType })
	const wishlistKey = $derived(`${product?.id}-${selectedVariant?.id || variants[0]?.id || ''}`)
	const wishlisted = $derived(Boolean(productState.wishlistState?.isWishlisted?.[wishlistKey]))
	const dazzlingProducts = $derived(relatedProducts.slice(4, 8))
	const instagramHref = $derived(data?.store?.plugins?.socialSharingButtons?.instagram || instagramStrip.href)

	function selectedValue(option: any) {
		return option.grouped
			? currentGroupedProduct?.[option.title] || attributes.find((item: any) => item.name === option.title)?.value || ''
			: selectedVariant?.options?.find((item: any) => item.optionId === option.id)?.value || ''
	}

	async function selectOption(option: any, value: string) {
		if (demo) { selectedVariant = demo.selectOption(option.id, value); activeImage = productImages(product, selectedVariant)[0] || ''; return }
		if (option.grouped) {
			const target = groupedProductForAttribute(groupedProducts, currentGroupedProduct, option.title, value)
				|| groupedProducts.find((item: any) => item[option.title] === value)
			if (!target?.slug || target.slug === product.slug) return
			changingVariation = true
			try { await goto('/products/' + target.slug + (target.variantId ? '?variant_id=' + encodeURIComponent(target.variantId) : ''), { noScroll: true, keepFocus: true }) }
			catch { toast.error('Unable to load this variation. Please try again.') }
			finally { changingVariation = false }
			return
		}
		const nextVariant = variantForOption(variants, selectedVariant, option.id, value)
		selectedVariant = nextVariant
		activeImage = productImages(product, nextVariant)[0] || ''
		const url = new URL(page.url)
		url.searchParams.set('variant_id', nextVariant.id)
		if (demo) return
		await goto(url, { replaceState: true, noScroll: true, keepFocus: true })
	}

	function groupedMetalColorProduct(value: string) {
		return metalColorAggregationKey ? groupedProductForAttribute(groupedProducts, currentGroupedProduct, metalColorAggregationKey, value) : null
	}

	async function showGroupedProduct(groupedProduct: any, request = customizationRequest) {
		const result = await preloadData(`/products/${groupedProduct.slug}`)
		const nextProduct = result.type === 'loaded' ? (result.data as any)?.product : null
		if (!nextProduct) throw new Error('Product variation is unavailable')
		if (request !== customizationRequest) return
		const nextVariant = (nextProduct.variants || []).find((variant: any) => variant.id === groupedProduct.variantId) || nextProduct.variants?.[0] || nextProduct
		selectedProduct = nextProduct
		selectedVariant = nextVariant
		activeImage = productImages(nextProduct, nextVariant)[0] || activeImage
	}

	function preloadMetalColor(value: string) {
		const groupedProduct = groupedMetalColorProduct(value)
		if (!groupedProduct?.slug || groupedProduct.slug === product.slug) return
		void preloadData(`/products/${groupedProduct.slug}`).catch(() => {})
		const preview = metalColorImage(images[0], value)
		if (preview) new Image().src = preview
	}

	async function addToBag(checkout = false) {
		const cartState = productState.cartState
		if (!cartState) return toast.error('Cart is not available')
		if (!selectedVariant?.id || !product?.id) return toast.error('Please select a product variation')
		if (addingToCart || changingVariation || !inStock || productState.cartState?.isUpdatingCart) return
		addingToCart = true
		buyingNow = checkout
		try {
			const added = await addSelectionToCart(cartState, { productId: product.id, variantId: selectedVariant.id, qty: productState.qty })
			if (!added) return toast.error('Unable to add this item. Please try again.')
			if (checkout) {
				cartState.isOpen = false
				if (demo) { demo.onCheckout(); return }
				try { await goto('/checkout/address') }
				catch { toast.error('Unable to start checkout. Please try again.') }
			}
		} catch { toast.error('Unable to add this item. Please try again.') }
		finally { addingToCart = false; buyingNow = false }
	}

	async function toggleWishlist() {
		if (demo) { demo.onWishlist(wishlistKey); return }
		const user = productState.userState?.user
		if (!user?.userId && !user?.id) {
			productState.showLoginModal = true
			toast.error('Please login to use your wishlist')
			return
		}
		if (user?.role && String(user.role).toUpperCase() !== 'USER') return toast.error('Only users can add products to a wishlist')
		if (!productState.wishlistPluginEnabled) return toast.error('Wishlist is not available')
		wishlistLoading = true
		try {
			const wasWishlisted = wishlisted
			await setWishlistSaved(productState.wishlistState, { productId: product.id, variantId: selectedVariant?.id || variants[0]?.id }, !wasWishlisted)
			const isNowWishlisted = Boolean(productState.wishlistState?.isWishlisted?.[wishlistKey])
			if (isNowWishlisted === wasWishlisted) toast.error('Wishlist update failed')
			else toast.success(isNowWishlisted ? 'Added to wishlist' : 'Removed from wishlist')
		} catch (error: any) {
			toast.error(error?.message || 'Wishlist update failed')
		} finally {
			wishlistLoading = false
		}
	}

	function toggleCompare() {
		try {
			const stored = JSON.parse(localStorage.getItem(COMPARE_STORAGE_KEY) || '[]')
			const next = toggleStoredId(stored, String(product.id))
			localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next.ids))
			compared = next.active
			toast.success(compared ? 'Added to compare' : 'Removed from compare')
		} catch {
			toast.error('Compare update failed')
		}
	}

	function customizationTarget(selection: { metal: string; carat: string; size: string; cut: string; stone: string }) {
		const selectedAttributes = Object.fromEntries([
			[metalColorAggregationKey, selection.metal],
			[caratWeightAggregationKey, selection.carat],
			[ringSizeAggregationKey, selection.size],
			[stoneShapeAggregationKey, selection.cut],
			[stoneTypeAggregationKey, selection.stone]
		].filter(([key, value]) => key && value))
		return groupedProductForSelections(groupedProducts, currentGroupedProduct, selectedAttributes)
	}

	function customizationVariant(selection: { metal: string; carat: string; size: string; cut: string; stone: string }) {
		const choices = [
			[metalColorOption, metalColor, selection.metal],
			[caratWeightOption, caratWeight, selection.carat],
			[ringSizeOption, ringSize, selection.size],
			[stoneShapeOption, stoneShape, selection.cut],
			[stoneTypeOption, stoneType, selection.stone]
		] as [any, string, string][]
		if (choices.some(([option, current, selected]) => selected && selected.toLowerCase() !== current.toLowerCase() && !option?.id)) return null
		return variantForSelections(variants, selectedVariant, Object.fromEntries([
			[metalColorOption?.id, selection.metal],
			[caratWeightOption?.id, selection.carat],
			[ringSizeOption?.id, selection.size],
			[stoneShapeOption?.id, selection.cut],
			[stoneTypeOption?.id, selection.stone]
		].filter(([key, value]) => key && value)))
	}

	async function applyCustomization(selection: { metal: string; carat: string; size: string; cut: string; stone: string }) {
		const request = ++customizationRequest
		const target = customizationTarget(selection)
		try {
			if (target?.slug) return await showGroupedProduct(target, request)
			const nextVariant = customizationVariant(selection)
			if (!nextVariant) throw new Error('Product variation is unavailable')
			selectedVariant = nextVariant
			activeImage = productImages(product, nextVariant)[0] || activeImage
		} catch (error: any) {
			toast.error(error?.message || 'Product variation is unavailable')
		}
	}


	async function shareProduct() {
		try {
			if (navigator.share) await navigator.share({ title: product.title, url: location.href })
			else {
				await navigator.clipboard?.writeText(location.href)
				toast.success('Product link copied')
			}
		} catch (error: any) {
			if (error?.name !== 'AbortError') toast.error('Unable to share this product')
		}
	}

	function reviewValue(review: any, ...keys: string[]) {
		return keys.map((key) => review?.[key]).find((value) => value !== undefined && value !== null && value !== '')
	}

	function scrollRelated(direction: -1 | 1, section = '#rj-related') {
		const track = document.querySelector<HTMLElement>(`${section} .rj-carousel-track`)
		track?.scrollBy({ left: direction * track.clientWidth * .8, behavior: 'smooth' })
	}

	onMount(async () => {
		window.setTimeout(() => metalColorValues.forEach(preloadMetalColor), 1000)
		try {
			const stored = JSON.parse(localStorage.getItem(COMPARE_STORAGE_KEY) || '[]')
			compared = Array.isArray(stored) && stored.map(String).includes(String(product.id))
		} catch {
			localStorage.removeItem(COMPARE_STORAGE_KEY)
		}
		if (demo) { relatedProducts = demo.relatedProducts; return }
		if (!product?.categoryId) return
		relatedLoading = true
		try {
			const response = await productService.listRelatedProducts({ page: 1, categoryId: product.categoryId })
			relatedProducts = withoutDemoProducts(response?.data || []).filter((item: any) => item.id !== product.id).slice(0, 8)
		} finally {
			relatedLoading = false
		}
	})
</script>

{#if viewerIndex !== null}<RjImageViewer {images} initialIndex={viewerIndex} title={product.title} onclose={() => viewerIndex = null} />{/if}
<div class="rj-pdp rj-editorial-products" class:rj-product-demo={Boolean(demo)}>
	<nav class="rj-breadcrumb" aria-label="Breadcrumb">
		<a href="/">Home</a><span>/</span>
		{#each (product?.categoryHierarchy || []).filter((item: any) => item.name !== product.title && item.slug !== product.slug) as item}
			<a href="/{item.slug}">{item.name}</a><span>/</span>
		{/each}
		<span class="current">{product.title}</span>
	</nav>

	<section class="rj-product" aria-label={product.title}>
		<div class="rj-gallery">

			<div class="rj-gallery-grid" bind:this={galleryTrack} onscroll={() => { mobileImageIndex = Math.round(galleryTrack.scrollLeft / (galleryTrack.clientWidth + 12)) }}>
				{#each images as image, index}
					<button type="button" class="rj-gallery-image" aria-label="View full product image {index + 1}" onclick={() => { activeImage = image; viewerIndex = index }}>
						<img src={image} alt="{product.title} - view {index + 1}" loading={index < 2 ? 'eager' : 'lazy'} fetchpriority={index === 0 ? 'high' : 'auto'} decoding="async" />
					</button>
				{/each}
			</div>
			<div class="rj-gallery-caption"><span>{images.length > 1 ? 'A closer look, from every angle.' : 'The details make the difference.'}</span><button type="button" aria-label="Enlarge product image" onclick={() => viewerIndex = mobileImageIndex}><Expand size={15} strokeWidth={1.4} /> Zoom</button></div>
			{#if images.length > 1}<div class="rj-gallery-pages" aria-label="Product images">

				{#each images as _, index}<button type="button" class:active={mobileImageIndex === index} aria-label="Show image {index + 1}" aria-current={mobileImageIndex === index ? 'true' : undefined} onclick={() => galleryTrack.scrollTo({ left: index * (galleryTrack.clientWidth + 12), behavior: 'instant' })}><img src={images[index]} alt="" loading="lazy" /><span></span></button>{/each}

			</div>{/if}
		</div>


		<div class="rj-details">
			<div class="rj-title-row">
				<p class="rj-product-eyebrow">Ryan Jewelers {#if category}<span>/ {category}</span>{/if}</p>
				<h1>{product.title}</h1>
			</div>

			<div class="rj-price-row">
				<strong>{formatPrice(price, currency)}</strong>
				{#if mrp > price}<s>{formatPrice(mrp, currency)}</s>{/if}
				{#if priceGapPercent}<span>({priceGapPercent}% Off Making Charge)</span>{/if}
			</div>

			{#if demo}<output class="demo-selection" aria-label="Selected configuration" aria-live="polite">{selectedVariant?.title || variants[0]?.title}</output>{/if}

			{#if reviewCount > 0}<div class="rj-product-meta">
				<div class="rj-meta-summary">
					{#if reviewCount > 0}<span class="rj-stars"><img src="/ryans-jewels/product/star.svg" alt="" /><img src="/ryans-jewels/product/star.svg" alt="" />{rating.toFixed(1)}</span>{/if}
				</div>
				{#if reviewCount > 0}
					<i aria-hidden="true"></i>
					<span class="rj-rating-copy">{rating.toFixed(1)} out of 5 ratings <span class="rj-review-count">{reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</span></span>
					<i aria-hidden="true"></i>
				{/if}
			</div>{/if}

			{#if !demo && catalogRingStyles}
				<fieldset class="rj-ring-style-control" aria-label="Ring style">
					<legend>Style: <output aria-label="Selected ring style" aria-live="polite">{selectedRingStyle}</output></legend>
					<div>
						{#each catalogRingStyles.values as style}
							<button type="button" class:selected={selectedRingStyle === style.value} aria-label={style.value} title={style.value} aria-pressed={selectedRingStyle === style.value} disabled={catalogRingStyles.readonly || changingVariation || addingToCart} onclick={() => selectOption(catalogRingStyles, style.value)}>
								<img src={ringStyleImage(style.value)} alt="" width="30" height="30" />
							</button>
						{/each}
					</div>
				</fieldset>
			{/if}

			{#if optionCards.length || stoneShapeValues.length || stoneTypeValues.length}
				<div class="rj-variation-controls" aria-label="Product variations" aria-busy={changingVariation}>
					{#if shapeControl?.values.length || stoneShapeValues.length || optionCards.some(option => caratSizeChoices(option).length)}<h2 class="rj-mobile-preview-title">{optionCards.some(option => caratSizeChoices(option).length) ? 'View diamond shape & carat size' : 'View diamond shape'}</h2>{/if}
					{#each optionCards.filter((option) => option !== shapeControl && option !== stoneControl && (demo || !catalogRingStyles || option.id !== catalogRingStyles.id)).sort((a, b) => Number(/ring\s*size|^size$/i.test(a.title.replaceAll('_', ' '))) - Number(/ring\s*size|^size$/i.test(b.title.replaceAll('_', ' ')))) as option}
						{@const caratChoices = caratSizeChoices(option)}
						<fieldset class:is-carat={caratChoices.length > 0} class:demo-style-options={Boolean(demo && option.title === 'Ring Style')} class:is-metal={/metal[\s_]*(color|type)/i.test(option.title)}>
							<legend>{caratChoices.length ? 'Carat size' : option.title.replaceAll('_', ' ')}<span>{#if demo && caratChoices.length}<output aria-label="Selected carat size" aria-live="polite">{selectedValue(option)}</output>{:else}{selectedValue(option)}{/if}</span></legend>
							<div class="rj-variation-values">
								{#if caratChoices.length}
									<div class="rj-carat-scale"><span>{demo ? '1/2 Carat' : caratChoices[0].value}</span>
										<Slider.Root type="single" class="rj-carat-slider" min={0} max={caratChoices.length - 1} step={1} value={Math.max(0, caratChoices.findIndex((choice) => choice.value === selectedValue(option)))} disabled={changingVariation || addingToCart} onValueChange={index => { if (demo) selectOption(option, caratChoices[index].value) }} onValueCommit={index => { if (!demo) selectOption(option, caratChoices[index].value) }}>
											<span class="rj-carat-track" style:--carat-steps={caratChoices.length - 1}></span><Slider.Thumb index={0} class="rj-carat-thumb" aria-label="Carat size" aria-valuetext={selectedValue(option)}><span>{caratChoices.find(choice => choice.value === selectedValue(option))?.carats || caratChoices[0].carats}</span></Slider.Thumb>
										</Slider.Root>
										<span>{demo ? '5 Carat' : caratChoices[caratChoices.length - 1].value}</span>
									</div>
								{:else if /ring\s*size|^size$/i.test(option.title.replaceAll('_', ' '))}
									<select aria-label="Select {option.title.replaceAll('_', ' ')}" value={selectedValue(option)} disabled={changingVariation || option.values.length < 2} onchange={event => selectOption(option, event.currentTarget.value)}>
										{#each [...option.values].sort((a, b) => String(a.value).localeCompare(String(b.value), undefined, { numeric: true })) as value}<option value={value.value}>{value.value}</option>{/each}
									</select>
								{:else}
								{#each option.values as value}
									<button type="button" class:selected={selectedValue(option) === value.value} class:metal-stamp={/metal[\s_]*stamp|purity|karat/i.test(option.title)} aria-pressed={selectedValue(option) === value.value} disabled={changingVariation || option.values.length < 2} onclick={() => selectOption(option, value.value)}>
										{#if /(?:white|yellow|rose)\s*gold/i.test(String(value.value)) || (demo && option.id === 'metal')}<span class="metal-swatch" data-metal={metalColorTone(value.value)} aria-hidden="true"></span>{/if}
										{#if demo && option.title === 'Ring Style'}<img class="demo-style-image" src={demo.styleImage(value.value)} alt="" width="64" height="56" />{/if}{value.value}
									</button>
								{/each}
								{/if}
							</div>
						</fieldset>
					{/each}
					{#if shapeControl?.values.length || stoneShapeValues.length}
						<fieldset>
							<legend>Diamond shape<span>{shapeControl ? selectedValue(shapeControl) : stoneShape}</span></legend>
							<div class="rj-variation-values rj-diamond-shapes">
								{#each shapeControl ? shapeControl.values.map((item) => item.value) : stoneShapeValues as value}
									<button type="button" aria-label={value} class:selected={(shapeControl ? selectedValue(shapeControl) : stoneShape) === value} aria-pressed={(shapeControl ? selectedValue(shapeControl) : stoneShape) === value} disabled={changingVariation} onclick={() => shapeControl ? selectOption(shapeControl, value) : applyCustomization({ ...customizationInitial, cut: value })}>
										{#if demo || diamondImageForShape(value)}<img src={demo ? demo.shapeImage(value) : diamondImageForShape(value)} alt="" />{/if}<span>{value}</span>
									</button>
								{/each}
							</div>
						</fieldset>
					{/if}
					{#if stoneControl?.values.length || stoneTypeValues.length}
						<fieldset>
							<legend>Stone type<span>{stoneControl ? selectedValue(stoneControl) : stoneType}</span></legend>
							<div class="rj-variation-values rj-stone-types">
								{#each stoneControl ? stoneControl.values.map((item) => item.value) : stoneTypeValues as value}
									<button type="button" class:selected={(stoneControl ? selectedValue(stoneControl) : stoneType) === value} aria-pressed={(stoneControl ? selectedValue(stoneControl) : stoneType) === value} disabled={changingVariation} onclick={() => stoneControl ? selectOption(stoneControl, value) : applyCustomization({ ...customizationInitial, stone: value })}>{value}</button>
								{/each}
							</div>
						</fieldset>
					{/if}
				</div>
			{/if}



			<div class="rj-purchase">
				<div class="rj-quantity-row"><span>Quantity</span><div class="rj-qty" role="group" aria-label="Quantity">
					<button type="button" disabled={productState.qty <= 1 || addingToCart} onclick={productState.decrementQuantity} aria-label="Decrease quantity"><Minus size={16} strokeWidth={1.5} /></button>
					<output aria-label="Selected quantity" aria-live="polite">{productState.qty}</output>
					<button type="button" disabled={addingToCart} onclick={productState.incrementQuantity} aria-label="Increase quantity"><Plus size={16} strokeWidth={1.5} /></button>
				</div></div>
				<button class="rj-buy-now" type="button" disabled={!inStock || addingToCart || changingVariation || productState.cartState?.isUpdatingCart} aria-busy={buyingNow} onclick={() => addToBag(true)}>{buyingNow ? 'Taking you to checkout…' : inStock ? 'Buy Now' : 'Out of Stock'}</button>
				<div class="rj-secondary-actions">
					<button class="rj-add" type="button" disabled={!inStock || addingToCart || changingVariation || productState.cartState?.isUpdatingCart} aria-busy={addingToCart && !buyingNow} onclick={() => addToBag()}><ShoppingBag size={19} strokeWidth={1.4} />{addingToCart && !buyingNow ? 'Adding…' : 'Add to Cart'}</button>
					<button class="rj-purchase-wishlist" type="button" class:is-active={wishlisted} disabled={wishlistLoading} onclick={toggleWishlist} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlisted}><Heart size={21} strokeWidth={1.4} fill={wishlisted ? 'currentColor' : 'none'} /></button>
				</div>
			</div>

			<div class="rj-restored-services">
				<details>
					<summary>Delivery Options</summary>
					{#if demo}{@render demo.delivery()}{:else if productState.wareHousePluginEnabled && productState.isIndianPincodesPluginEnabled}
						<PincodeCheck />
					{:else}<p>Contact us to confirm delivery to your location.</p><a href="/contact-us">Check delivery options</a>{/if}
				</details>
				<details>
					<summary>Store Availability</summary>
					{#if demo}{@render demo.availability()}{:else if productState.wareHousePluginEnabled && productState.warehouses?.length > 0}<StoreCheck />
					{:else}<p>Contact our team to confirm store stock and pickup options.</p><a href="/contact-us">Enquire about availability</a>{/if}
				</details>
				<details>
					<summary>Returns &amp; Exchanges</summary>
					{#if productState.returnPlugin?.active && productState.returnPlugin?.html}
						<div>{@html productState.returnPlugin.html}</div>
					{:else}<p>Please confirm this product's return and exchange eligibility with our team.</p><a href="/contact-us">Ask about returns</a>{/if}
				</details>
				{#if demo}{@render demo.extras()}{/if}
			</div>

			<div class="rj-service-row">
				<div><img src="/ryans-jewels/product/free-shipping.svg" alt="" /><span><b>Free Shipping</b><small>Free shipping on eligible orders</small></span></div>
				<div><img src="/ryans-jewels/product/support.svg" alt="" /><span><b>24/7 Support</b><small>Help whenever you need it</small></span></div>
				<div><img src="/ryans-jewels/product/payment-security.svg" alt="" /><span><b>Payment Security</b><small>Secure and encrypted checkout</small></span></div>
			</div>

			<div class="rj-product-help"><a href="/contact-us">Have a question? Talk to us</a><button type="button" onclick={shareProduct}>Share</button><button type="button" class:is-active={compared} onclick={toggleCompare} aria-pressed={compared}>{compared ? 'Remove from compare' : 'Compare'}</button></div>
			<div class="rj-payments">
				<div class="rj-payment-logos">{#each ['mastercard.png', 'paypal.png', 'visa.png', 'amex.png', 'apple-pay.png', 'discover.png'] as card}<span class="rj-payment-logo"><img src="/ryans-jewels/product/{card}" alt="" /></span>{/each}</div>
				<p>Learn more about our <a href="/terms-and-conditions">TERMS &amp; POLICIES</a></p>
			</div>
		</div>
	</section>

	<section class="rj-info" class:is-reviews={activeTab === 'reviews'} id="rj-specifications">
		<div class="rj-detail-tabs" role="tablist" aria-label="Product information">
			<div>
				<button class:active={activeTab === 'details'} type="button" role="tab" aria-selected={activeTab === 'details'} onclick={() => activeTab = 'details'}>Product Details</button>
				<button class:active={activeTab === 'reviews'} type="button" role="tab" aria-selected={activeTab === 'reviews'} onclick={() => activeTab = 'reviews'}>Reviews</button>
			</div>
		</div>
		{#if activeTab === 'details'}
			<div class="rj-detail-body" role="tabpanel">
				<div class="rj-detail-facts">
					<div class="rj-detail-fact"><h3><img src="/ryans-jewels/product/detail-gold.svg" alt="" />Gold Info</h3><p>{goldInfo}</p></div>
					<div class="rj-detail-fact"><h3><img src="/ryans-jewels/product/detail-diamond.svg" alt="" />Diamond Info</h3><p>{diamondInfo}</p>{#if diamondMeta}<p>{diamondMeta}</p>{/if}</div>
					<div class="rj-detail-fact"><h3><img src="/ryans-jewels/product/detail-dimension.svg" alt="" />Dimensions</h3><p>{dimensionInfo}</p></div>
				</div>
				{#if otherAttributes.length}
					<div class="rj-other-attributes">
						<h2>Specifications</h2>
						<dl>{#each otherAttributes as attribute}<div><dt>{String(attribute.name || attribute.title).replaceAll('_', ' ')}</dt><dd>{attribute.value}</dd></div>{/each}</dl>
					</div>
				{/if}
				{#if demo}
					{@const styleOption = optionCards.find(option => option.title === 'Ring Style')}
					{#if styleOption}<section class="demo-ring-styles" aria-label="Ring styles"><h2>Ring styles</h2><p>Selected style: {selectedValue(styleOption)}</p><div>{#each styleOption.values as value}<button type="button" aria-pressed={selectedValue(styleOption) === value.value} onclick={() => selectOption(styleOption, value.value)}><img src={demo.styleImage(value.value)} alt="" width="64" height="56" loading="lazy" /><span>{value.value}</span></button>{/each}</div></section>{/if}
				{/if}
				<div class="rj-detail-description">
					<h2>About this piece</h2>
					<div class="rj-description-copy">{#if productDescription}{@html productDescription}{:else}<p>{product.subtitle || product.title}</p>{/if}</div>
				</div>
			</div>
		{:else}
			<div class="rj-detail-reviews" role="tabpanel" aria-label="Customer reviews">
				<div class="rj-review-feed">
					{#if ratings.length}
						<div class="rj-review-cards">
							{#each ratings.slice(0, visibleReviewCount) as review}
								{@const reviewerName = reviewValue(review, 'name', 'reviewerName', 'userName') || 'Customer'}
								{@const createdAt = reviewValue(review, 'createdAt', 'created_at', 'date')}
								{@const reviewCopy = reviewValue(review, 'review', 'message', 'comment')}
								<article class="rj-review-card">
									<header>
										<span class="rj-review-avatar">
							{#if reviewValue(review, 'img', 'image', 'avatar')}<img src={reviewValue(review, 'img', 'image', 'avatar')} alt="" loading="lazy" decoding="async" />{:else}{String(reviewerName).charAt(0).toUpperCase()}{/if}
										</span>
										<span><b>{reviewerName}</b><small>{createdAt ? timestampToAgo(createdAt) || 'Recently' : 'Recently'}</small></span>
										<span class="rj-review-card-rating" aria-label="{Number(review.rating || 0)} out of 5 stars">
											{#each Array.from({ length: 5 }) as _, index}<i class:filled={index < Math.round(Number(review.rating || 0))}></i>{/each}
										</span>
									</header>
									{#if reviewCopy}<p>{reviewCopy}</p>{/if}
									{#if createdAt}<footer><span>{dateOnly(createdAt)}</span><i></i><span><img src="/ryans-jewels/product/review-clock.svg" alt="" />{time(createdAt)}</span></footer>{/if}
								</article>
							{/each}
						</div>
						{#if visibleReviewCount < ratings.length}
							<button class="rj-review-more" type="button" onclick={() => visibleReviewCount += 2}>View More<span><img src="/ryans-jewels/product/review-arrow-right.svg" alt="" /><img src="/ryans-jewels/product/review-arrow-right.svg" alt="" /></span></button>
						{/if}
					{:else}
						<p class="rj-review-empty">No customer reviews yet.</p>
					{/if}
				</div>

				<i class="rj-review-divider"></i>

				<div class="rj-review-summary">
					<div class="rj-review-heading">
						<span aria-hidden="true"><img src="/ryans-jewels/product/review-star.svg" alt="" /><img src="/ryans-jewels/product/review-star.svg" alt="" /><img src="/ryans-jewels/product/review-star.svg" alt="" /></span>
						<h2>Customer Reviews</h2>
					</div>
					<div class="rj-review-score">
						<div><span class="rj-review-score-stars" aria-label="{rating} out of 5 stars">{#each Array.from({ length: 5 }) as _, index}<i class:filled={index < Math.round(rating)}></i>{/each}</span><small>{ratings.length ? `${rating} out of 5` : 'Be the first to write a review'}</small></div>
						<i></i>
						<p>Based on <b>Reviews {ratings.length}</b></p>
					</div>
					<button class="rj-write-review" type="button" onclick={() => productState.showReviewForm = true}>Write Review<img src="/ryans-jewels/product/review-brush.svg" alt="" /></button>
				</div>
			</div>
		{/if}
	</section>

	{#if relatedLoading || relatedProducts.length}
		<section class="rj-related" id="rj-related">
			<div class="rj-related-head"><i></i><div><h2>You May Also Like...</h2><p>Explore our most loved pieces, handpicked for you.</p></div><i></i></div>
			{#if relatedLoading}
				<div class="rj-loading">Loading...</div>
			{:else}
				<button class="rj-related-arrow is-prev" type="button" onclick={() => scrollRelated(-1)} aria-label="Previous products">‹</button>
				<RjCarousel label="You May Also Like">
					{#each relatedProducts as item, index (item.id)}<div class="rj-related-item" class:rj-mobile-extra={index > 3}>{#if demo}<a class="rj-demo-related" href={item.href} data-sveltekit-reload><img src={item.thumbnail} alt={item.title} loading="lazy" /><strong>{item.title}</strong><span>{formatPrice(item.price, currency)}</span></a>{:else}<RjProductCard product={item} size="listing" />{/if}</div>{/each}
				</RjCarousel>
				<button class="rj-related-arrow is-next" type="button" onclick={() => scrollRelated(1)} aria-label="Next products">›</button>
			{/if}
		</section>
	{/if}

	<div class="rj-pdp-extras">
		<RjWideBanner campaign />

		{#if dazzlingProducts.length}
			<section class="rj-related rj-dazzling" id="rj-dazzling">
				<div class="rj-related-head"><i></i><div><h2>Dazzling &amp; Stylish...</h2><p>Explore our most loved pieces, handpicked for you.</p></div><i></i></div>
				<button class="rj-related-arrow is-prev" type="button" onclick={() => scrollRelated(-1, '#rj-dazzling')} aria-label="Previous dazzling products">‹</button>
				<RjCarousel label="Dazzling and Stylish">
					{#each dazzlingProducts as item (item.id)}<div class="rj-related-item">{#if demo}<a class="rj-demo-related" href={item.href} data-sveltekit-reload><img src={item.thumbnail} alt={item.title} loading="lazy" /><strong>{item.title}</strong><span>{formatPrice(item.price, currency)}</span></a>{:else}<RjProductCard product={item} size="listing" />{/if}</div>{/each}
				</RjCarousel>
				<button class="rj-related-arrow is-next" type="button" onclick={() => scrollRelated(1, '#rj-dazzling')} aria-label="Next dazzling products">›</button>
			</section>
		{/if}

		{#snippet testimonialCards(reviews: any[])}
			{#each reviews as review}
				{@const reviewerName = reviewValue(review, 'name', 'reviewerName', 'userName') || 'Customer'}
				{@const reviewerImage = reviewValue(review, 'img', 'image', 'avatar')}
				{@const reviewCopy = reviewValue(review, 'review', 'message', 'comment') || ''}
				{@const createdAt = reviewValue(review, 'createdAt', 'created_at', 'date')}
				{@const reviewRating = Number(reviewValue(review, 'rating', 'stars', 'score') || 0)}
				<article class="rj-testimonial-card">
					<header class="rj-testimonial-card-head">
						<div class="rj-mobile-reviewer">
							<span class="rj-mobile-review-avatar">{#if reviewerImage}<img src={reviewerImage} alt="" loading="lazy" decoding="async" />{:else}{String(reviewerName).charAt(0).toUpperCase()}{/if}</span>
							<div>
								<b>{reviewerName}</b>
								{#if reviewRating > 0}<span class="rj-mobile-review-rating"><img src="/ryans-jewels/product/testimonials/stars.svg" alt="" /><i></i><small>{reviewRating} Review</small></span>{/if}
							</div>
						</div>
						<div class="rj-testimonial-social">
							<span><img src="/ryans-jewels/product/testimonials/heart.svg" alt="" />{reviewValue(review, 'likes', 'likeCount') ?? 0}</span>
							<span><img src="/ryans-jewels/product/testimonials/comment.svg" alt="" />{reviewValue(review, 'comments', 'commentCount') ?? 0}</span>
						</div>
					</header>
					<p>{reviewCopy}</p>
					<footer>
						<time datetime={createdAt || undefined}>{createdAt ? dateOnly(createdAt) : 'Recently'}</time>
						<span><img src="/ryans-jewels/product/testimonials/instagram.png" alt="" />Instagram</span>
					</footer>
				</article>
			{/each}
		{/snippet}

		{#if displayedTestimonials.length}
			<section class="rj-mobile-testimonials" aria-labelledby="rj-mobile-testimonials-title">
				<header>
					<div><h2 id="rj-mobile-testimonials-title">Don't take our word for it.</h2><p>Trust our customers</p></div>
				</header>
				<div class="rj-testimonial-rows">
					<div class="rj-testimonial-row">
						<div class="rj-testimonial-strip">
							<div class="rj-testimonial-group">{@render testimonialCards(displayedTestimonials)}</div>
							<div class="rj-testimonial-group" aria-hidden="true">{@render testimonialCards(displayedTestimonials)}</div>
						</div>
					</div>
					<div class="rj-testimonial-row is-reverse">
						<div class="rj-testimonial-strip">
							<div class="rj-testimonial-group">{@render testimonialCards(displayedTestimonials)}</div>
							<div class="rj-testimonial-group" aria-hidden="true">{@render testimonialCards(displayedTestimonials)}</div>
						</div>
					</div>
				</div>
			</section>
		{/if}

		<div class="rj-lazy-social" use:lazySocial>{#if Social}<Social />{/if}</div>
	</div>

</div>

<LoginModal bind:show={productState.showLoginModal} />

<style>
	.rj-demo-related { display: grid; gap: 12px; color: #404040; text-decoration: none; }
	.rj-demo-related img { width: 100%; aspect-ratio: 1; object-fit: contain; background: #faf9f5; border-radius: 8px; }
	.rj-demo-related strong { font-size: 14px; font-weight: 400; }
	.rj-demo-related span { font-size: 13px; }
	.rj-restored-services { display: grid; gap: 0; margin-top: 0; border-top: 1px solid #e4e5de; }
	.rj-restored-services details { border-bottom: 1px solid #e4e5de; padding-bottom: 14px; }
	.rj-restored-services details:not([open]) { padding-bottom: 0; }
	.rj-restored-services summary { display: flex; min-height: 52px; justify-content: space-between; align-items: center; color: #414a3d; font-size: 13px; cursor: pointer; list-style: none; }
	.rj-restored-services summary::after { content: '+'; font-size: 18px; font-weight: 300; }
	.rj-restored-services details[open] summary::after { content: '−'; }
	.rj-restored-services summary::-webkit-details-marker { display: none; }
	.rj-restored-services h2 { margin: 0 0 8px; font-size: 16px; }
	.rj-restored-services p { margin: 0 0 8px; color: #666; font-size: 13px; }
	.rj-restored-services a { color: #80602b; text-decoration: underline; font-size: 13px; }

	.rj-variation-controls { display: flex; flex-direction: column; gap: 0; margin: 0; border-top: 1px solid #e4e5de; }
	.rj-variation-controls fieldset { min-width: 0; padding: 18px 0; border: 0; border-bottom: 1px solid #e4e5de; margin: 0; }
	.rj-variation-controls legend span { margin-left: 8px; color: #828778; font-size: 12px; font-weight: 400; }
	.rj-variation-controls legend { float: left; width: 100%; margin-bottom: 12px; color: #292f29; font-size: 13px; font-weight: 500; }
	.rj-variation-values { clear: both; display: flex; flex-wrap: wrap; gap: 8px; }
	.rj-variation-values button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; border: 1px solid #dedfd8; background: #fff; color: #51584c; padding: 8px 12px; font: inherit; font-size: 12px; border-radius: 5px; cursor: pointer; }
	.rj-variation-values button.metal-stamp { border-radius: 999px; min-width: 62px; justify-content: center; padding-inline: 17px; }
	.rj-variation-values:has(.rj-ring-size) { gap: 9px; }
	.rj-variation-values button.rj-ring-size { justify-content: center; min-width: 48px; min-height: 40px; padding: 8px 12px; border-radius: 4px; font-size: 13px; }
	.rj-variation-values button.rj-ring-size.selected { border-color: #cca646; background: #fff9eb; box-shadow: inset 0 0 0 1px #cca646; }
	.rj-stone-types button { border-radius: 4px; }
	.rj-diamond-shapes button { border-radius: 4px; }
	.rj-diamond-shapes button img { width: 25px; height: 25px; object-fit: contain; }
	.rj-diamond-shapes button.selected { border-color: #cca646; background: #fff9eb; box-shadow: inset 0 0 0 1px #cca646; }
	.metal-swatch { width: 28px; height: 28px; flex-shrink: 0; border-radius: 50%; border: 1px solid rgb(0 0 0 / 8%); }
	.metal-swatch[data-metal='white'] { background: linear-gradient(135deg, #b9bdc2 0%, #fafafa 42%, #d7dadf 63%, #aeb3b9 100%); }
	.metal-swatch[data-metal='yellow'] { background: linear-gradient(135deg, #b99545 0%, #f6e5a4 42%, #d8b65f 65%, #aa8035 100%); }
	.metal-swatch[data-metal='rose'] { background: linear-gradient(135deg, #b97f70 0%, #f5d4c7 42%, #d9a38f 65%, #b47b69 100%); }
	.rj-variation-values button.selected { border-color: #c8a446; background: #fcf8ed; }
	.rj-variation-values button:disabled { opacity: 1; cursor: default; }
	.rj-variation-values button:focus-visible { outline: 2px solid #9c771c; outline-offset: 3px; }
	.rj-other-attributes { border-top: 1px solid #eee; margin-top: 24px; padding-top: 20px; }
	.rj-other-attributes h2 { font-size: 22px; margin: 0 0 16px; }
	.rj-other-attributes dl { margin: 0; }
	.rj-other-attributes dl div { display: grid; grid-template-columns: minmax(100px, 1fr) 2fr; gap: 16px; padding: 10px 0; border-bottom: 1px solid #eee; font-size: 14px; }
	.rj-other-attributes dt { color: #777; }
	.rj-other-attributes dd { margin: 0; }
	.rj-lazy-social { min-height: 200px; }

	.rj-pdp { color: #292f29; font-family: var(--font-body, 'Figtree', sans-serif); }
	.rj-breadcrumb, .rj-product, .rj-info, .rj-related { width: calc(100% - 160px); margin-inline: auto; }
	.rj-breadcrumb { display: flex; gap: 8px; align-items: center; min-height: 54px; overflow: hidden; font-size: 11px; color: #767b6d; white-space: nowrap; }
	.rj-breadcrumb a { color: inherit; } .rj-breadcrumb .current { overflow: hidden; text-overflow: ellipsis; color: #505050; }
	.rj-product { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 40px; align-items: start; margin-top: 12px; }
	.rj-gallery { position: relative; min-width: 0; }
	.rj-gallery-toolbar { position: absolute; top: 12px; right: 12px; z-index: 1; display: flex; justify-content: flex-end; gap: 8px; }
	.rj-gallery-toolbar button { display: grid; place-items: center; width: 38px; height: 38px; padding: 8px; border: 1px solid #eee; border-radius: 50%; background: white; cursor: pointer; }
	.rj-gallery-toolbar button.is-active { border-color: #c8a446; background: #fcf8ed; }
	.rj-gallery-toolbar img { width: 100%; height: 100%; object-fit: contain; }
	.rj-gallery-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
	.rj-gallery-image { display: block; width: 100%; padding: 0; aspect-ratio: 1; overflow: hidden; border: 0; border-radius: 12px; background: #f5f5f2; cursor: zoom-in; }
	.rj-gallery-image img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
	.rj-gallery-image:focus-visible { outline: 2px solid #c8a446; outline-offset: 3px; }
	.rj-gallery-pages { display: none; }
	@media (max-width: 639px) {
		.rj-gallery-grid { display: grid; grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 100%; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
		.rj-gallery-grid::-webkit-scrollbar { display: none; }
		.rj-gallery-image { scroll-snap-align: start; }
		.rj-gallery-pages { display: flex; justify-content: center; gap: 2px; margin-top: 3px; }
		.rj-gallery-pages button { display: grid; place-items: center; width: 44px; height: 44px; border: 0; padding: 0; background: transparent; }
		.rj-gallery-pages span { width: 6px; height: 6px; background: #d5d1c9; border-radius: 50%; }
		.rj-gallery-pages button.active span { background: #ac8735; }
		.rj-gallery-pages button:focus-visible { outline: 2px solid #ac8735; outline-offset: -3px; }
	}

	.rj-main-image { position: relative; width: 100%; aspect-ratio: 1; border: 1.5px solid #f4f4f4; border-radius: 5px; overflow: hidden; }
	.rj-main-image > img { width: 100%; height: 100%; object-fit: cover; }
	.rj-image-empty { display: block; width: 100%; height: 100%; background: #f9f9f9; }
	.rj-image-actions { position: absolute; top: 20px; left: 20px; display: flex; flex-direction: column; gap: 15px; }
	.rj-image-actions button, .rj-image-actions a { display: grid; width: 70px; height: 70px; place-items: center; border: 0; border-radius: 50%; background: #f9f9f9; cursor: pointer; }
	.rj-image-actions img { width: auto; height: auto; max-width: 32px; max-height: 32px; }
	.rj-image-actions button:nth-child(2) img { width: 100%; height: 100%; max-width: none; max-height: none; object-fit: contain; }
	.rj-image-actions button:disabled { opacity: .55; cursor: wait; }
	.rj-image-actions button.is-active { box-shadow: inset 0 0 0 1px #cca646; }
	.rj-wishlist.is-active img { filter: sepia(1) saturate(4) hue-rotate(330deg); }
	.rj-image-navigation { display: none; }
	.rj-similar { position: absolute; right: 0; bottom: 20px; display: flex; gap: 12px; align-items: center; width: 150px; height: 50px; padding: 10px; border: 0; border-radius: 30px 0 0 30px; background: #f9f9f9; font: 16px 'Lato', sans-serif; }
	.rj-similar img { width: 30px; height: 30px; }
	.rj-thumbnails { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(12px, .833vw, 16px) clamp(24px, 1.667vw, 32px); margin-top: clamp(12px, .833vw, 16px); }
	.rj-thumbnails button { aspect-ratio: 1; padding: 0; border: 1.5px solid transparent; border-radius: 5px; overflow: hidden; background: #fff; cursor: pointer; }
	.rj-thumbnails button.active { border-color: #cca646; }
	.rj-thumbnails img { width: 100%; height: 100%; object-fit: cover; }
	.rj-details { display: flex; flex-direction: column; gap: 22px; min-width: 0; }
	.rj-title-row { display: block; }
	.rj-title-row h1 { margin: 0; font: 400 30px/1.25 var(--font-heading, 'Castoro', serif); letter-spacing: -.025em; color: #292f29; text-transform: none; }
	.rj-price-row { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
	.rj-price-row strong { font-size: 23px; font-weight: 550; line-height: 1.4; color: #292f29; }
	.rj-price-row s { font-size: 14px; color: #888d80; } .rj-price-row > span { color: #8b6c30; font-size: 11px; }
	.rj-product-meta { display: flex; gap: 15px; align-items: center; flex-wrap: wrap; color: #707070; font: 400 14px/22px 'Lato', sans-serif; }
	.rj-product-meta > i { width: 1px; height: 31px; flex: 0 0 1px; background: #c5c5c5; }
	.rj-meta-summary { display: flex; gap: 10px; align-items: center; }
	.rj-category { color: #404040; font: 400 18px/normal 'Sarala', sans-serif; text-transform: capitalize; white-space: nowrap; }
	.rj-product-meta .available { color: #008f65; }
	.rj-review-count { color: #a80139; }
	.rj-rating-copy { white-space: nowrap; }
	.rj-stock { display: flex; gap: 10px; align-items: center; white-space: nowrap; }
	.rj-stock-icon { display: grid; width: 27px; height: 27px; flex: 0 0 27px; place-items: center; border-radius: 50%; background: rgb(109 208 171 / 50%); }
	.rj-stock-icon img { width: 21px; height: 21px; }
	.rj-stars { display: flex; gap: 2px; align-items: center; color: #555; }
	.rj-stars img { width: 20px; height: 20px; }
	.rj-description { font-family: 'Lato', sans-serif; }
	.rj-label { margin: 0 0 6px; color: #303030; font-size: 13px; font-weight: 500; line-height: 20px; }
	.rj-description-copy { display: block; color: #687060; font-size: 14px; line-height: 1.8; }
	.rj-description-copy :global(p) { margin: 0; }
	.rj-details hr { width: 100%; margin: 1px 0; border: 0; border-top: 1px solid #eee; }
	.rj-config { display: flex; width: 100%; flex-direction: column; gap: 20px; }
	.rj-custom-section { display: flex; width: calc(100% - 20px); margin-left: 10px; flex-direction: column; gap: 10px; }
	.rj-custom-head { display: flex; min-height: 23px; align-items: center; justify-content: space-between; }
	.rj-custom-head h2 { display: flex; align-items: center; gap: 5px; margin: 0; color: #606060; font: 400 14px 'Sarala', sans-serif; letter-spacing: 0; }
	.rj-custom-head h2 img { width: 19px; height: 19px; }
	.rj-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; height: 100px; padding: 2px; overflow: hidden; border-radius: 5px; background: #f6f6f6; }
	.rj-option { position: relative; display: flex; height: 96px; min-width: 0; flex-direction: column; gap: 20px; padding: 13px 15px; border-radius: 2px; background: #fff; }
	.rj-option:first-child { border-radius: 4px 2px 2px 4px; }
	.rj-option:last-child { border-radius: 2px 4px 4px 2px; }
	.rj-option-title, .rj-option-value { display: flex; min-width: 0; align-items: center; }
	.rj-option-title { gap: 6px; }
	.rj-option-0 .rj-option-value { justify-content: center; }
	.rj-option-1 .rj-option-value, .rj-option-2 .rj-option-value { justify-content: center; }
	.rj-option-title small { overflow: hidden; color: #303030; font: 400 14px 'Lato', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-option-value { gap: 9px; }
	.rj-option-value b { overflow: hidden; color: #006678; font: 700 22px 'Sarala', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-diamond-icon, .rj-metal-icon { width: 21px; height: 21px; }
	.rj-metal-swatch { width: 21px; height: 21px; flex: 0 0 21px; border-radius: 4px; background: linear-gradient(221deg, #f5d874 8%, #c7981b 43%, #f7dc7c 76%, #b78714 100%); }
	.rj-ring-icon { position: relative; width: 21px; height: 21px; flex: 0 0 21px; }
	.rj-ring-rotate { position: absolute; top: -5px; left: 1px; width: 20.13px; height: 24px; transform: rotate(14.73deg) skewX(-.66deg); transform-origin: center; }
	.rj-ring-object { position: absolute; top: 1.54px; left: 2.53px; width: 15.08px; height: 20.92px; }
	.rj-ring-part { position: absolute; display: block; max-width: none; }
	.rj-ring-part-1 { top: 25.03%; left: .19%; width: 81.01%; height: 74.84%; }
	.rj-ring-part-2 { top: 7.67%; left: 43.09%; width: 47%; height: 25.96%; }
	.rj-ring-part-3 { top: 6.67%; left: 54.15%; width: 5.61%; height: 1.92%; }
	.rj-ring-part-4 { top: 9.68%; left: 49.67%; width: 33.2%; height: 12.59%; }
	.rj-ring-part-5 { top: 13.6%; left: 80.43%; width: 4.69%; height: 3.77%; }
	.rj-ring-part-6 { top: 6.94%; left: 32.51%; width: 12.28%; height: 8.67%; }
	.rj-ring-part-7 { top: 7.5%; left: 41.2%; width: 8.24%; height: 5.29%; }
	.rj-ring-part-8 { top: 11.94%; left: 31.96%; width: 22.08%; height: 22.54%; }
	.rj-ring-part-9 { top: 14.34%; left: 47.47%; width: 13%; height: 14.06%; }
	.rj-ring-part-10 { top: 20.98%; left: 88.48%; width: 6.43%; height: 8.57%; }
	.rj-ring-part-11 { top: 18.06%; left: 86.14%; width: 5.91%; height: 7.6%; }
	.rj-ring-part-12 { top: 23.3%; left: 67.64%; width: 27.73%; height: 14.97%; }
	.rj-ring-part-13 { top: 26.75%; left: 72.66%; width: 12.11%; height: 9.99%; }
	.rj-ring-part-14 { top: 19.25%; left: 75.95%; width: 5.91%; height: 10.75%; }
	.rj-ring-part-15 { top: 19.81%; left: 50.2%; width: 28.05%; height: 17.95%; }
	.rj-ring-part-16 { top: 0; left: 18.8%; width: 81.2%; height: 43.8%; }
	.rj-option select { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
	.rj-size-guide { display: flex; box-sizing: border-box; width: calc(100% - 20px); height: 45px; margin-left: 10px; align-items: center; justify-content: space-between; padding: 10px 13px; border-radius: 6px; background: #e5f4ff; color: #404040; font: 12px 'Lato', sans-serif; }
	.rj-size-guide b { display: flex; gap: 5px; align-items: center; color: #0157a8; font-family: 'Inter', sans-serif; font-weight: 500; } .rj-size-guide img { width: 25px; height: 25px; }
	.rj-purchase { display: flex; width: 100%; margin: 0; flex-direction: column; gap: 10px; }
	.rj-quantity-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 8px; font-size: 13px; }
	.rj-qty { display: grid; grid-template-columns: 42px 40px 42px; height: 44px; align-items: center; border: 1px solid #dedfd8; border-radius: 5px; text-align: center; }
	.rj-qty button { display: grid; width: 42px; height: 42px; place-items: center; padding: 0; border: 0; background: transparent; color: #292f29; cursor: pointer; }
	.rj-qty output { font-size: 14px; }
	.rj-secondary-actions { display: grid; grid-template-columns: minmax(0, 1fr) 52px; gap: 10px; }
	.rj-add, .rj-buy-now, .rj-purchase-wishlist { display: flex; min-height: 52px; align-items: center; justify-content: center; gap: 9px; padding: 12px 16px; border: 1px solid #c7c9bf; border-radius: 5px; background: #fff; color: #292f29; font: 550 14px/1.4 var(--font-body, sans-serif); cursor: pointer; }
	.rj-buy-now { width: 100%; border-color: var(--rj-gold, #cca646); background: var(--rj-gold, #cca646); color: #fff; }
	.rj-buy-now:hover { background: #b59135; }
	.rj-add:hover, .rj-purchase-wishlist:hover, .rj-purchase-wishlist.is-active { border-color: #ad8b42; background: #faf6ea; }
	.rj-purchase-wishlist { padding: 10px; }
	.rj-add:disabled, .rj-buy-now:disabled, .rj-purchase-wishlist:disabled, .rj-qty button:disabled { opacity: .45; cursor: not-allowed; }
	.rj-mobile-preview-title { display: none; }
	.rj-carat-scale { display: flex; width: 100%; min-height: 44px; align-items: center; gap: 14px; }
	.rj-carat-scale > span { flex-shrink: 0; color: #71796a; font-size: 11px; }
	.rj-carat-scale :global(.rj-carat-slider) { position: relative; display: flex; width: 100%; height: 44px; align-items: center; touch-action: none; user-select: none; }
	.rj-carat-track { display: block; width: 100%; height: 4px; background: repeating-linear-gradient(to right, transparent 0, transparent calc(100% / var(--carat-steps) - 1px), #fff calc(100% / var(--carat-steps) - 1px), #fff calc(100% / var(--carat-steps))), var(--rj-gold, #cca646); }
	.rj-carat-scale :global(.rj-carat-thumb) { top: 50%; display: grid; place-items: center; width: 28px; height: 28px; margin-top: -14px; border: 1px solid var(--rj-gold, #cca646); border-radius: 50%; background: #fff; color: #292f29; font-size: 10px; cursor: grab; }
	.rj-carat-scale :global(.rj-carat-thumb)::after { position: absolute; inset: -12px; content: ''; }
	.rj-carat-scale :global(.rj-carat-thumb:focus-visible) { outline: 2px solid #99772e; outline-offset: 4px; }
	.rj-carat-scale :global([data-disabled]) { opacity: .5; cursor: wait; }
	.rj-product-eyebrow { margin: 0 0 12px; color: #767b6d; font-size: 10px; line-height: 1.6; letter-spacing: .13em; text-transform: uppercase; }
	.rj-product-eyebrow span { letter-spacing: .04em; }
	.rj-gallery-caption { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-block: 10px; color: #70766b; font-size: 11px; }
	.rj-gallery-caption button { display: flex; min-height: 36px; align-items: center; gap: 6px; border: 0; background: transparent; color: #414a3d; font: inherit; cursor: pointer; }
	.rj-product-help { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; font-size: 12px; }
	.rj-product-help a { margin-right: auto; color: #616956; text-underline-offset: 4px; text-decoration: underline; }
	.rj-product-help button { min-height: 40px; padding: 0; border: 0; background: transparent; color: #616956; font: inherit; cursor: pointer; }
	.rj-product-help button.is-active { color: #9c771c; }
	.rj-variation-values select { width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid #dedfd8; border-radius: 5px; background: #fff; color: #292f29; font: inherit; font-size: 14px; }
	.rj-variation-controls .is-metal .rj-variation-values { gap: 12px; }
	.rj-variation-controls .is-metal button { flex-direction: column; gap: 7px; min-width: 78px; padding: 6px 8px; border-color: transparent; background: transparent; font-size: 11px; }
	.rj-variation-controls .is-metal button.selected .metal-swatch { outline: 1px solid #9f7c32; outline-offset: 4px; }
	.rj-pdp :is(button, a, select):focus-visible { outline: 2px solid #99772e; outline-offset: 4px; }

	.rj-delivery { display: flex; box-sizing: border-box; width: calc(100% - 20px); margin-left: 10px; flex-direction: column; gap: 15px; }
	.rj-delivery > label { padding: 15px; border: 1px solid #efe9e3; border-radius: 5px; }
	.rj-delivery > label { height: 108px; }
	.rj-delivery label > span:first-child { display: block; margin-bottom: 10px; font: 14px 'Sarala', sans-serif; }
	.rj-zip-input { display: flex; align-items: center; justify-content: space-between; height: 45px; padding: 0 15px; border: 1px solid #dedede; border-radius: 4px; }
	.rj-zip-input > span { display: flex; gap: 8px; align-items: center; min-width: 0; }
	.rj-zip-input img { width: 23px; height: 23px; } .rj-zip-input input { min-width: 0; border: 0; outline: 0; font: 12px 'Lato', sans-serif; } .rj-zip-input button { padding: 0; border: 0; background: none; color: #085ace; font: 14px 'Lato', sans-serif; cursor: pointer; white-space: nowrap; } .rj-zip-input button:disabled { opacity: .6; cursor: wait; }
	.rj-service-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; padding: 0; border: 0; }
	.rj-service-row > div { display: flex; min-width: 0; flex-direction: column; gap: 8px; align-items: center; text-align: center; } .rj-service-row img { width: 27px; height: 27px; }
	.rj-service-row span { display: flex; min-width: 0; flex-direction: column; } .rj-service-row b { font: 500 11px/1.5 var(--font-body, sans-serif); } .rj-service-row small { display: none; }
	.rj-payments { display: flex; flex-direction: column; gap: 10px; align-items: center; padding: 16px 0; border-top: 1px solid #e4e5de; border-radius: 0; background: #fff; }
	.rj-payment-logos { display: flex; gap: 15px; align-items: center; }
	.rj-payment-logo { position: relative; display: block; flex: 0 0 auto; overflow: hidden; }
	.rj-payment-logo img { position: absolute; display: block; max-width: none; }
	.rj-payment-logo:nth-child(1) { width: 36px; height: 27px; } .rj-payment-logo:nth-child(1) img { top: 0; left: -.24%; width: 100.48%; height: 120.59%; }
	.rj-payment-logo:nth-child(2) { width: 47px; height: 16px; } .rj-payment-logo:nth-child(2) img { top: -102.94%; left: 0; width: 100%; height: 294.12%; }
	.rj-payment-logo:nth-child(3) { width: 38px; height: 27px; } .rj-payment-logo:nth-child(3) img { top: -27.59%; left: -4.88%; width: 109.76%; height: 155.17%; }
	.rj-payment-logo:nth-child(4) { width: 35px; height: 26px; } .rj-payment-logo:nth-child(4) img { top: -22.58%; left: -4.88%; width: 109.76%; height: 145.16%; }
	.rj-payment-logo:nth-child(5) { width: 35px; height: 23px; } .rj-payment-logo:nth-child(5) img { top: -25.93%; left: -29.78%; width: 159.55%; height: 151.85%; }
	.rj-payment-logo:nth-child(6) { width: 38px; height: 23px; } .rj-payment-logo:nth-child(6) img { top: -33.33%; left: -2.27%; width: 102.27%; height: 166.67%; }
	.rj-payments p { margin: 0; color: #303030; font-size: 12px; line-height: 24px; } .rj-payments a { color: #a80139; font: 700 12px 'Lato', sans-serif; }
	.rj-info { min-height: 0; margin-top: 56px; overflow: hidden; border: 0; border-top: 1px solid #dedfd8; border-radius: 0; background: #fff; }
	.rj-detail-tabs { display: flex; min-height: 64px; align-items: center; padding: 0; border-bottom: 1px solid #dedfd8; }
	.rj-detail-tabs > div:first-child { display: flex; gap: 36px; align-items: flex-start; }
	.rj-detail-tabs > div:first-child button { position: relative; padding: 0 0 7px; border: 0; background: none; color: #808080; font: 500 14px/1.5 var(--font-body, sans-serif); cursor: pointer; white-space: nowrap; }
	.rj-detail-tabs > div:first-child button.active { color: #303030; }
	.rj-detail-tabs > div:first-child button.active::after { position: absolute; bottom: 0; left: 0; height: 2px; background: #cca646; content: ''; }
	.rj-detail-tabs > div:first-child button.active::after { width: 100%; }
	.rj-detail-card header > div, .rj-detail-card header button { display: flex; align-items: center; }
	.rj-detail-card header button { display: flex; min-width: 82px; height: 34px; flex: 0 0 auto; gap: 10px; align-items: center; justify-content: center; padding: 7px 10px; border: 0; border-radius: 5px; background: #003176; color: #fff; font: 14px/18px 'Sarala', sans-serif; white-space: nowrap; cursor: pointer; }
	.rj-detail-card header button img { width: 20px; height: 20px; }
	.rj-detail-body { display: flex; flex-direction: column; gap: 28px; padding: 28px 0; }
	.rj-detail-description { display: flex; flex-direction: column; gap: 18px; color: #303030; font-size: 18px; }
	.rj-detail-description > p { margin: 0; font: 18px/18px 'Lato', sans-serif; }
	.rj-detail-description > p b { font-weight: 500; }
	.rj-detail-description > div { display: block; color: #687060; font: 400 14px/1.8 var(--font-body, sans-serif); text-transform: none; }
	.rj-detail-description > div p { margin: 0; }
	.rj-detail-main { display: grid; grid-template-columns: minmax(360px, 486fr) minmax(0, 710fr); gap: 24px; align-items: start; }
	.rj-detail-visual { position: relative; height: 382px; min-width: 0; overflow: hidden; border-radius: 4px; background: #fff; }
	.rj-detail-product-image { position: absolute; inset: 2% 5% 0 5%; width: 90%; height: 98%; object-fit: contain; }
	.rj-detail-height-label { position: absolute; z-index: 2; top: 76px; left: 18.5%; display: grid; width: 18px; height: 242px; place-items: center; }
	.rj-detail-height-label::before { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: var(--rj-gold, #cca646); content: ''; transform: translateX(-50%); }
	.rj-detail-height-label i { position: absolute; left: 50%; width: 0; height: 0; border-right: 4px solid transparent; border-left: 4px solid transparent; transform: translateX(-50%); }
	.rj-detail-height-label i:first-child { top: -1px; border-bottom: 7px solid var(--rj-gold, #cca646); }
	.rj-detail-height-label i:last-child { bottom: -1px; border-top: 7px solid var(--rj-gold, #cca646); }
	.rj-detail-height-label span { position: relative; padding: 8px 0; background: #fff; color: #202020; font: 14px/18px 'Lato', sans-serif; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; }
	.rj-detail-height-guide { position: absolute; z-index: 2; top: 76px; left: 24.2%; width: 27.5%; height: 242px; }
	.rj-detail-stone-guide { position: absolute; z-index: 2; top: 55px; left: 46%; width: 36%; height: auto; }
	.rj-detail-stone { position: absolute; z-index: 3; top: 15px; right: 4%; display: flex; width: 95px; flex-direction: column; gap: 7px; align-items: center; color: #202020; font: 12px/18px 'Lato', sans-serif; }
	.rj-detail-stone > span { position: relative; display: block; box-sizing: border-box; width: 95px; height: 85px; padding: 3px; overflow: hidden; border: 1.5px solid #e9e9e9; border-radius: 5px; background: #fff; }
	.rj-detail-stone img.is-shape { width: calc(100% - 5px); height: calc(100% - 5px); margin: 2.5px; border-radius: 4px; object-fit: contain; }
	.rj-detail-stone img.is-crop { position: absolute; top: 50%; left: 50%; width: 320%; max-width: none; height: auto; aspect-ratio: 1; border-radius: 4px; object-fit: cover; transform: translate(-50%, -50%); }
	.rj-detail-stone small { width: 100%; font: inherit; text-align: center; }
	.rj-detail-stone small b { display: block; color: #707070; font-weight: 400; }
	.rj-detail-card { min-width: 0; min-height: 353px; overflow: hidden; border: 1px solid #e0e0e0; border-radius: 5px; background: #fff; }
	.rj-detail-card header { display: flex; height: 66px; align-items: center; justify-content: space-between; gap: 15px; padding: 11px 20px; border-bottom: 1px solid #e0e0e0; }
	.rj-detail-card header > strong { min-width: 0; flex: 1 1 auto; overflow: hidden; color: #202020; font: 18px/18px 'Sarala', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-detail-card header > div { min-width: 0; flex: 0 1 284px; gap: 12px; }
	.rj-detail-card header > div > span { min-width: 0; flex: 1 1 auto; overflow: hidden; color: #1f9eff; font: 16px/18px 'Lato', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-detail-card-body { padding: 12px 20px 20px; }
	.rj-detail-card-body > p { margin: 0 0 28px; color: #808080; font: 16px/18px 'Sarala', sans-serif; }
	.rj-detail-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding: 0; }
	.rj-detail-fact h3 { display: flex; gap: 10px; align-items: center; margin: 0; color: #454d3f; font: 500 13px/1.5 var(--font-body, sans-serif); text-transform: none; }
	.rj-detail-fact h3 > img:first-child { width: 28px; height: 28px; }
	.rj-detail-fact h3 .rj-detail-info-icon { width: 14px; height: 14px; }
	.rj-detail-fact p { margin: 10px 0 0 10px; color: #7c7c7c; font: 14px/18px 'Lato', sans-serif; }
	.rj-info.is-reviews { height: 534px; min-height: 534px; }
	.rj-detail-reviews { position: relative; height: 464px; color: #505050; font-family: 'Lato', sans-serif; }
	.rj-review-feed { position: absolute; top: 40px; left: 2.273%; display: flex; width: 45.379%; flex-direction: column; gap: 30px; align-items: flex-end; }
	.rj-review-cards { display: flex; width: 100%; flex-direction: column; gap: 15px; }
	.rj-review-card { box-sizing: border-box; display: flex; width: 100%; height: 150px; flex-direction: column; gap: 19px; padding: 12px 15px; overflow: hidden; border: 1px solid #e0e0e0; border-radius: 5px; background: #fff; box-shadow: -1px 5px 3px rgb(229 229 229 / 25%); }
	.rj-review-card header { display: flex; height: 40px; align-items: center; }
	.rj-review-avatar { display: grid; width: 40px; height: 40px; flex: 0 0 40px; place-items: center; overflow: hidden; border-radius: 50%; background: #f3f3f3; color: #cca646; font: 600 16px 'Lato', sans-serif; }
	.rj-review-avatar img { width: 100%; height: 100%; object-fit: cover; }
	.rj-review-card header > span:nth-child(2) { display: flex; min-width: 0; flex-direction: column; gap: 3px; margin-left: 12px; }
	.rj-review-card header b { overflow: hidden; max-width: 180px; color: #000; font: 500 14px 'Lato', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-review-card header small { color: #9a9a9a; font: 10px 'Lato', sans-serif; }
	.rj-review-card-rating { display: flex; gap: 3px; margin-left: auto; }
	.rj-review-card-rating i, .rj-review-score-stars i { display: block; background: #e4e4e4; -webkit-mask: url('/ryans-jewels/product/review-rating-star.svg') center / contain no-repeat; mask: url('/ryans-jewels/product/review-rating-star.svg') center / contain no-repeat; }
	.rj-review-card-rating i { width: 15px; height: 15px; }
	.rj-review-card-rating i.filled, .rj-review-score-stars i.filled { background: #cca646; }
	.rj-review-card > p { display: -webkit-box; overflow: hidden; margin: -9px 0 0; color: #555; font: 12px/16px 'Lato', sans-serif; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; }
	.rj-review-card footer { display: flex; height: 16px; align-items: center; gap: 5px; margin-top: auto; color: #505050; font: 12px 'Lato', sans-serif; }
	.rj-review-card footer > i { width: 1px; height: 16px; background: #d9d9d9; }
	.rj-review-card footer span:last-child { display: flex; gap: 5px; align-items: center; }
	.rj-review-card footer img { width: 12px; height: 12px; }
	.rj-review-empty { display: grid; box-sizing: border-box; width: 100%; height: 150px; place-items: center; margin: 0; border: 1px solid #e0e0e0; border-radius: 5px; color: #808080; font: 14px 'Sarala', sans-serif; }
	.rj-review-more { display: flex; gap: 5px; align-items: center; padding: 0; border: 0; background: none; color: #404040; font: 14px/18px 'Sarala', sans-serif; cursor: pointer; }
	.rj-review-more span { display: flex; align-items: center; }
	.rj-review-more img { width: 18px; height: 18px; }
	.rj-review-more img:first-child { margin-right: -10px; }
	.rj-review-divider { position: absolute; top: 20px; left: 49.924%; width: 2px; height: 424px; background: #e0e0e0; }
	.rj-review-summary { position: absolute; top: 90px; left: 56.288%; display: flex; width: 37.5%; flex-direction: column; gap: 24px; align-items: center; }
	.rj-review-heading { display: flex; width: 201px; flex-direction: column; gap: 12px; align-items: center; }
	.rj-review-heading > span { display: flex; align-items: flex-end; }
	.rj-review-heading img { width: 40px; height: 40px; }
	.rj-review-heading img:nth-child(1), .rj-review-heading img:nth-child(2) { margin-right: -12px; }
	.rj-review-heading img:nth-child(2) { width: 60px; height: 60px; }
	.rj-review-heading h2 { margin: 0; color: #303030; font: 400 24px/normal 'Sarala', sans-serif; text-align: center; white-space: nowrap; }
	.rj-review-score { display: flex; width: 100%; height: 80px; gap: 20px; align-items: center; }
	.rj-review-score > div { display: flex; width: 224px; flex: 0 0 224px; flex-direction: column; gap: 5px; }
	.rj-review-score-stars { display: flex; width: 224px; gap: 6px; align-items: center; }
	.rj-review-score-stars i { width: 40px; height: 40px; }
	.rj-review-score small { width: 100%; color: #505050; font: 400 14px/normal 'Sarala', sans-serif; }
	.rj-review-score > i { width: 2px; height: 80px; flex: 0 0 2px; background: #e0e0e0; }
	.rj-review-score p { margin: 0; color: #303030; font: 400 22px/normal 'Sarala', sans-serif; white-space: nowrap; }
	.rj-review-score b { color: #cca646; font-weight: 400; }
	.rj-write-review { display: flex; min-height: 45px; gap: 10px; align-items: center; justify-content: center; padding: 8px 16px; border: 0; border-radius: 5px; background: #cca646; color: #fff; font: 400 18px/normal 'Sarala', sans-serif; cursor: pointer; }
	.rj-write-review img { width: 24px; height: 24px; }
	.rj-related { position: relative; width: min(calc(100% - 48px), 1760px); padding-block: 42px 50px; }
	.rj-related-head { display: grid; grid-template-columns: 40px max-content minmax(40px, 1fr); gap: 8px; align-items: start; margin-bottom: 20px; }
	.rj-related-head > i { height: 1.5px; margin-top: 11px; background: var(--rj-gold, #cca646); }
	.rj-related-head > div { display: flex; flex-direction: column; align-items: flex-start; }
	.rj-related-head h2 { margin: 0; color: #202020; font: 600 18px/22px 'Sarala', sans-serif; letter-spacing: 0; }
	.rj-related-head p { margin: 0; color: #707070; font: 8px/12px 'Lato', sans-serif; }
	.rj-related-item { flex: 0 0 calc((100% - 72px) / 4); min-width: 0; }
	.rj-related :global(.rj-carousel-track) { gap: 24px; }
	.rj-related :global(.rj-carousel-rail) { height: 4px; margin-top: 28px; border-radius: 4px; background: #f5f5f5; }
	.rj-related :global(.rj-carousel-thumb) { height: 4px; background: #cca646; }
	.rj-related-arrow { position: absolute; z-index: 4; top: 47%; display: grid; width: 38px; height: 38px; place-items: center; padding: 0 0 3px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 2px 12px rgb(0 0 0 / 8%); color: #606060; font: 300 27px/1 Arial, sans-serif; cursor: pointer; }
	.rj-related-arrow.is-prev { left: -14px; }
	.rj-related-arrow.is-next { right: -14px; }
	.rj-loading { min-height: 300px; display: grid; place-items: center; }
	.rj-pdp-extras :global(.rj-banner-card) { max-width: 1760px; }
	.rj-mobile-testimonials { box-sizing: border-box; height: 573px; padding: 33px 0 57px; overflow: hidden; background: #fdfdfd; text-align: center; }
	.rj-mobile-testimonials > header { display: flex; width: min(calc(100% - 40px), 1020px); height: 65px; align-items: center; gap: 10px; margin: 0 auto 41px; }
	.rj-mobile-testimonials > header::before, .rj-mobile-testimonials > header::after { width: 340px; height: 2px; flex: 1 1 340px; background: #9e9e9e; content: ''; }
	.rj-mobile-testimonials > header > div { flex: 0 0 auto; }
	.rj-mobile-testimonials > header h2 { margin: 0; color: #202020; font: 600 28px/normal 'Lato', sans-serif; letter-spacing: 0; }
	.rj-mobile-testimonials > header p { margin: 5px 0 0; color: #cca646; font: 16px/normal 'Sarala', sans-serif; }
	.rj-testimonial-rows { display: flex; height: 377px; flex-direction: column; gap: 17px; }
	.rj-testimonial-row { display: flex; height: 180px; align-items: center; overflow: hidden; text-align: left; }
	.rj-testimonial-strip { display: flex; width: max-content; gap: 27px; animation: rj-testimonial-scroll 55s linear infinite; will-change: transform; }
	.rj-testimonial-row.is-reverse .rj-testimonial-strip { animation-direction: reverse; animation-delay: -18s; }
	.rj-testimonial-row:hover .rj-testimonial-strip { animation-play-state: paused; }
	.rj-testimonial-group { display: flex; flex-shrink: 0; gap: 27px; }
	.rj-testimonial-card { box-sizing: border-box; display: flex; width: 310px; height: 170px; flex: 0 0 310px; flex-direction: column; gap: 13px; padding: 14px; overflow: hidden; border: 2.5px solid #ececec; border-radius: 5px; background: #fff; }
	.rj-testimonial-card-head { display: flex; min-height: 36px; align-items: center; justify-content: space-between; }
	.rj-mobile-reviewer { display: flex; gap: 10px; align-items: center; }
	.rj-mobile-review-avatar { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; overflow: hidden; border-radius: 50%; background: #f4f4f4; color: #cca646; font: 600 14px 'Sarala', sans-serif; }
	.rj-mobile-review-avatar img { width: 40px; height: 40px; object-fit: cover; }
	.rj-mobile-reviewer > div { display: flex; min-width: 0; flex-direction: column; gap: 2px; }
	.rj-mobile-reviewer b { display: block; width: 107px; overflow: hidden; color: #303030; font: 400 12px/normal 'Lato', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-mobile-review-rating { display: flex; width: 107px; align-items: center; gap: 4px; }
	.rj-mobile-review-rating img { width: 54px; height: 10px; flex: 0 0 54px; }
	.rj-mobile-review-rating i { width: 1px; height: 14px; flex: 0 0 1px; background: #e9e9e9; }
	.rj-mobile-review-rating small { color: #b5b5b5; font: 400 10px/normal 'Sarala', sans-serif; white-space: nowrap; }
	.rj-testimonial-social { display: flex; gap: 12px; align-items: center; }
	.rj-testimonial-social span { display: flex; gap: 5px; align-items: center; color: #606060; font: 400 10px/normal 'Sarala', sans-serif; white-space: nowrap; }
	.rj-testimonial-social img { width: 15px; height: 15px; }
	.rj-testimonial-card > p { display: -webkit-box; height: 62px; margin: 0; overflow: hidden; color: #555; font: 400 10px/15px 'Lato', sans-serif; -webkit-box-orient: vertical; -webkit-line-clamp: 4; line-clamp: 4; }
	.rj-testimonial-card > footer { display: flex; margin-top: auto; align-items: center; justify-content: space-between; }
	.rj-testimonial-card time { overflow: hidden; color: #252525; font: 500 10px/normal 'Lato', sans-serif; text-overflow: ellipsis; white-space: nowrap; }
	.rj-testimonial-card > footer span { display: flex; gap: 5px; align-items: center; color: #555; font: 400 10px/normal 'Lato', sans-serif; }
	.rj-testimonial-card > footer img { width: 18px; height: 18px; }
	@keyframes rj-testimonial-scroll { to { transform: translateX(calc(-50% - 13.5px)); } }
	@media (prefers-reduced-motion: reduce) {
		.rj-testimonial-strip { animation: none; will-change: auto; }
		.rj-testimonial-row { overflow-x: auto; scrollbar-width: none; }
		.rj-testimonial-row::-webkit-scrollbar { display: none; }
	}
	@media (max-width: 1023px) {
		.rj-breadcrumb, .rj-product, .rj-info, .rj-related { width: min(calc(100% - 60px), 684px); }
		.rj-related { width: calc(100% - 48px); }
		.rj-product { grid-template-columns: 1fr; }
		.rj-main-image { max-height: 684px; }
		.rj-info { min-height: 0; }
		.rj-info.is-reviews { height: auto; min-height: 0; }
		.rj-detail-tabs { padding-inline: 30px; }
		.rj-detail-body { padding-inline: 30px; }
		.rj-detail-main { grid-template-columns: 1fr; }
		.rj-detail-visual { width: min(100%, 560px); margin-inline: auto; }
		.rj-detail-reviews { display: flex; height: auto; min-height: 464px; flex-direction: column; }
		.rj-review-summary, .rj-review-feed { position: static; box-sizing: border-box; width: 100%; }
		.rj-review-summary { order: -1; padding: 45px 30px; }
		.rj-review-feed { align-items: stretch; padding: 30px; border-top: 1px solid #e0e0e0; }
		.rj-review-divider { display: none; }
		.rj-review-card { height: auto; min-height: 150px; }
		.rj-related-item { flex-basis: calc((100% - 60px) / 4); }
		.rj-related :global(.rj-carousel-track) { gap: 20px; }
	}
	@media (max-width: 639px) {
		.rj-breadcrumb, .rj-product, .rj-info, .rj-related { width: calc(100% - 40px); }
		.rj-info { width: calc(100% - 40px); margin-top: 32px; }
		.rj-product { margin-top: 12px; gap: 16px; }
		.rj-details { gap: 16px; }
		.rj-breadcrumb { min-height: 50px; font-size: 12px; }
		.rj-main-image { aspect-ratio: 1; }
		.rj-image-actions { top: 10px; left: 10px; gap: 6px; } .rj-image-actions button, .rj-image-actions a { width: 44px; height: 44px; } .rj-image-actions img { max-width: 22px; max-height: 22px; }
		.rj-image-navigation { position: absolute; z-index: 2; top: 50%; right: 10px; left: 10px; display: flex; justify-content: space-between; transform: translateY(-50%); pointer-events: none; }
		.rj-image-navigation button { display: grid; width: 36px; height: 36px; padding: 0; place-items: center; border: 0; background: transparent; cursor: pointer; pointer-events: auto; }
		.rj-image-navigation img { width: 16px; height: 16px; filter: brightness(0); } .rj-image-navigation .previous img { transform: rotate(180deg); }
		.rj-similar { right: 10px; bottom: 10px; width: auto; height: 42px; padding-inline: 14px; border-radius: 25px; }
		.rj-thumbnails { display: flex; gap: 10px; overflow-x: auto; margin-top: 12px; scrollbar-width: none; }
		.rj-thumbnails::-webkit-scrollbar { display: none; }
		.rj-thumbnails button { width: 92px; flex: 0 0 92px; }
		.rj-title-row h1 { font-size: 22px; line-height: 31px; }
		.rj-price-row strong { font-size: 24px; }
		.rj-product-meta { gap: 10px 14px; }
		.rj-product-meta > i { display: none; }
		.rj-meta-summary { flex-wrap: wrap; }
		.rj-config { gap: 14px; }
		.rj-config :global(.rj-customizer) { order: -1; }
		.rj-custom-section, .rj-size-guide, .rj-purchase, .rj-delivery { width: 100%; margin-left: 0; }
		.rj-custom-head { display: none; }
		.rj-options { grid-template-columns: repeat(3, minmax(0, 1fr)); height: 100px; }
		.rj-option { height: 96px; justify-content: center; gap: 15px; padding: 13px 10px; }
		.rj-option-title { align-items: center; }
		.rj-option-title small { font-size: 12px; line-height: normal; text-overflow: clip; white-space: normal; }
		.rj-option-value { gap: 5px; }
		.rj-option-value b { font-size: 13px; }
		.rj-diamond-icon, .rj-metal-icon, .rj-ring-icon { width: 18px; height: 18px; flex-basis: 18px; }
		.rj-metal-swatch { width: 15px; height: 15px; flex-basis: 15px; }
		.rj-purchase-actions { gap: 15px; }
		.rj-buy-row { grid-template-columns: 80px minmax(0, 1fr) 81px; gap: 10px; height: 45px; }
		.rj-qty img { width: 18px; height: 18px; }
		.rj-add { font-size: 15px; }
		.rj-share { display: flex; gap: 2px; padding: 0; font-size: 14px; }
		.rj-share img { width: 22px; height: 22px; }
		.rj-buy-now { height: 46px; font-size: 16px; }
		.rj-buy-now img { width: 25px; height: 25px; }
		/* Figma 77:121085 — the assurance block scales down with the viewport. */
		.rj-service-row {
			display: grid;
			width: 100%;
			min-height: 100px;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(2, minmax(42px, auto));
			column-gap: 8px;
			row-gap: 12px;
			align-items: center;
			margin-left: 0;
			padding: 8px 0;
			border-top: 0;
		}
		.rj-service-row > div { min-width: 0; gap: 8px; justify-content: center; }
		.rj-service-row > div:nth-child(2) { gap: 9px; }
		.rj-service-row > div:nth-child(3) { grid-column: 1 / -1; justify-content: center; }
		.rj-service-row img { width: 35px; height: 35px; }
		.rj-service-row span, .rj-service-row > div:nth-child(3) span { width: auto; }
		.rj-service-row b { color: #000; font-size: 14px; line-height: 18px; white-space: nowrap; }
		.rj-service-row small { font-size: 10px; line-height: 14px; white-space: normal; }
		.rj-payments {
			box-sizing: border-box;
			width: calc(100vw - 32px);
			min-height: 91px;
			gap: 10px;
			margin: 2px 0 0 -4px;
			padding: 15px;
		}
		.rj-payments a { color: var(--rj-gold, #cca646); }
		.rj-detail-tabs { height: auto; min-height: 58px; padding: 12px 0; flex-wrap: wrap; gap: 14px; }
		.rj-detail-tabs > div:first-child { gap: 12px; }
		.rj-detail-tabs > div:first-child button { padding-bottom: 4px; font-size: 12px; line-height: 18px; }
		.rj-detail-body { gap: 22px; padding: 22px 10px 10px; }
		.rj-detail-description { gap: 18px; font-size: 18px; }
		.rj-detail-description > p { font-size: 18px; line-height: 18px; }
		.rj-detail-description > div { gap: 12px; font-size: 13px; line-height: 24px; }
		.rj-detail-main { display: flex; flex-direction: column; gap: 22px; align-items: center; }
		.rj-detail-visual { width: calc(100% - 16px); height: 241px; margin: 0; }
		.rj-detail-product-image { inset: 0; width: 100%; height: 100%; }
		.rj-detail-height-label { top: 44px; left: 19.73%; height: 156px; }
		.rj-detail-height-label span { font-size: 12px; }
		.rj-detail-height-guide { top: 44px; left: 27.87%; width: 24.3%; height: 156px; }
		.rj-detail-stone-guide { top: 92px; left: 43.9%; width: 34.9%; }
		.rj-detail-stone { top: 50px; right: 2.9%; width: 57px; font-size: 10px; line-height: normal; }
		.rj-detail-stone > span { width: 57px; height: 53px; }
		.rj-detail-card { width: 100%; min-height: 399px; }
		.rj-detail-card header { height: 66px; gap: 8px; padding: 11px 12px; }
		.rj-detail-card header > strong { max-width: none; font-size: 14px; }
		.rj-detail-card header > div { gap: 7px; }
		.rj-detail-card header > div { flex: 0 0 145px; }
		.rj-detail-card header > div > span { width: 64px; max-width: 64px; flex: 0 0 64px; font-size: 11px; line-height: 14px; white-space: nowrap; }
		.rj-detail-card header button { min-width: 68px; gap: 7px; padding: 7px 6px; font-size: 11px; }
		.rj-detail-card-body { padding: 25px 22px 20px; }
		.rj-detail-card-body > p { margin-bottom: 20px; font-size: 14px; line-height: 18px; }
		.rj-detail-facts { grid-template-columns: 1fr; gap: 30px; padding-left: 0; }
		.rj-detail-fact h3 { gap: 8px; font-size: 14px; }
		.rj-detail-fact h3 > img:first-child { width: 22px; height: 22px; }
		.rj-detail-fact p { margin: 8px 0 0; font-size: 14px; }
		.rj-review-summary { gap: 20px; padding: 35px 15px; }
		.rj-review-score { height: auto; flex-direction: column; gap: 14px; }
		.rj-review-score > div { width: 224px; flex-basis: auto; align-items: center; }
		.rj-review-score > i { width: 80px; height: 1px; flex-basis: 1px; }
		.rj-review-score p { font-size: 18px; }
		.rj-review-feed { padding: 20px 10px; }
		.rj-review-card header b { max-width: 105px; }
		.rj-review-card-rating { gap: 1px; }
		.rj-review-card-rating i { width: 11px; height: 11px; }
		.rj-related { padding-block: 35px; }
		.rj-related { width: calc(100% - 30px); }
		.rj-related-head { grid-template-columns: 25px max-content minmax(25px, 1fr); margin-bottom: 15px; }
		.rj-related-head h2 { font-size: 15px; line-height: 19px; }
		.rj-related-head p { font-size: 7px; line-height: 10px; }
		.rj-related-item { flex-basis: 190px; }
		.rj-related :global(.rj-carousel-track) { gap: 16px; }
		.rj-related-arrow { width: 34px; height: 34px; }
		.rj-related-arrow.is-prev { left: -10px; }
		.rj-related-arrow.is-next { right: -10px; }
		.rj-related-item.rj-mobile-extra { display: none; }
		.rj-dazzling { padding-top: 35px; }
		.rj-mobile-testimonials { height: 530px; padding: 30px 0 35px; background: #fdfdfd; }
		.rj-mobile-testimonials > header { width: calc(100% - 30px); height: 60px; margin-bottom: 24px; }
		.rj-mobile-testimonials > header::before, .rj-mobile-testimonials > header::after { min-width: 20px; }
		.rj-mobile-testimonials > header h2 { font-size: 19px; }
		.rj-mobile-testimonials > header p { margin-top: 3px; font-size: 14px; }
		.rj-testimonial-rows { height: 367px; gap: 7px; }
		.rj-testimonial-row { box-sizing: border-box; padding-inline: 15px; overflow-x: auto; scroll-behavior: smooth; scroll-snap-type: x mandatory; scrollbar-width: none; }
		.rj-testimonial-row::-webkit-scrollbar { display: none; }
		.rj-testimonial-strip, .rj-testimonial-row.is-reverse .rj-testimonial-strip { gap: 0; animation: none; will-change: auto; }
		.rj-testimonial-group { gap: 12px; }
		.rj-testimonial-group[aria-hidden='true'] { display: none; }
		.rj-testimonial-card { width: calc(100vw - 30px); flex-basis: calc(100vw - 30px); scroll-snap-align: center; }
	}
	@media (max-width: 1199px) and (min-width: 768px) { .rj-breadcrumb, .rj-product, .rj-info, .rj-related { width: calc(100% - 64px); } .rj-product { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px; } .rj-gallery-grid { grid-template-columns: 1fr; } .rj-title-row h1 { font-size: 27px; } }
	@media (max-width: 767px) {
		.rj-breadcrumb, .rj-product, .rj-info, .rj-related { width: calc(100% - 40px); }
		.rj-product { grid-template-columns: minmax(0, 1fr); gap: 20px; margin-top: 0; }
		.rj-breadcrumb { min-height: 44px; font-size: 10px; }
		.rj-gallery-grid { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 100%; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
		.rj-gallery-grid::-webkit-scrollbar { display: none; } .rj-gallery-image { scroll-snap-align: start; }
		.rj-gallery-caption { padding-block: 3px 0; font-size: 10px; }
		.rj-gallery-pages { display: flex; align-items: center; justify-content: center; gap: 0; margin-top: 0; }
		.rj-gallery-pages button { display: grid; width: 28px; height: 44px; place-items: center; padding: 0; border: 0; background: transparent; cursor: pointer; }
		.rj-gallery-pages span { width: 5px; height: 5px; border-radius: 50%; background: #d5d1c9; } .rj-gallery-pages button.active span { background: #a7802c; }
		.rj-details { gap: 18px; } .rj-product-eyebrow { margin-bottom: 8px; font-size: 9px; }
		.rj-title-row h1 { font-size: 25px; line-height: 1.3; } .rj-price-row strong { font-size: 22px; }
		.rj-variation-controls fieldset { padding-block: 16px; } .rj-variation-values { gap: 8px; }
		.rj-purchase { width: 100%; margin: 0; gap: 10px; } .rj-buy-now { min-height: 52px; height: auto; font-size: 14px; }
		.rj-add { font-size: 14px; } .rj-purchase-wishlist { min-height: 52px; }
		.rj-service-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: auto; gap: 8px; min-height: 0; padding: 0; }
		.rj-service-row > div, .rj-service-row > div:nth-child(3) { grid-column: auto; flex-direction: column; gap: 8px; }
		.rj-service-row img { width: 26px; height: 26px; } .rj-service-row b { font-size: 10px; line-height: 1.5; white-space: normal; }
		.rj-payments { width: 100%; margin: 0; min-height: 0; padding: 16px 0; } .rj-payment-logos { gap: 10px; }
		.rj-info { margin-top: 36px; } .rj-detail-tabs { padding-inline: 0; } .rj-detail-tabs > div:first-child { gap: 28px; } .rj-detail-tabs > div:first-child button { font-size: 13px; }
		.rj-detail-body { padding: 22px 0; gap: 24px; } .rj-detail-facts { grid-template-columns: 1fr; gap: 18px; }
		.rj-detail-description > div { font-size: 13px; line-height: 1.8; }
	}
	@media (max-width: 767px) {
		.rj-product { display: flex; flex-direction: column; gap: 18px; } .rj-gallery { order: 0; width: 100%; }
		.rj-details { display: flex; width: 100%; }
		.rj-variation-controls { display: flex; }
		.rj-pdp.rj-editorial-products .rj-mobile-preview-title { display: block; order: 1; width: 100%; padding: 16px 0 8px; margin: 0; color: #414a3d; font: 500 13px/1.5 var(--font-body, sans-serif) !important; }
		.rj-variation-controls fieldset { order: 0; width: 100%; padding: 16px 0; }
		.rj-variation-controls fieldset:has(.rj-diamond-shapes) { order: 2; padding-block: 0 8px; border: 0; }
		.rj-variation-controls fieldset.is-carat { order: 3; padding-block: 0 12px; }
		.rj-variation-controls :is(fieldset.is-carat, fieldset:has(.rj-diamond-shapes)) legend { width: auto; min-height: 44px; display: flex; align-items: center; margin: 0 10px 0 0; font-size: 12px; }
		.rj-variation-controls :is(fieldset.is-carat, fieldset:has(.rj-diamond-shapes)) legend span { display: none; }
		.rj-variation-controls :is(fieldset.is-carat, fieldset:has(.rj-diamond-shapes)) .rj-variation-values { clear: none; flex-wrap: nowrap; }
		.rj-variation-controls .rj-diamond-shapes { gap: 6px; overflow-x: auto; padding: 1px; }
		.rj-diamond-shapes button { flex: 0 0 44px; min-width: 44px; padding: 5px; } .rj-diamond-shapes button > span { display: none; }
		.rj-diamond-shapes button img { width: 30px; height: 30px; }
		.rj-carat-scale { gap: 10px; } .rj-carat-scale > span { font-size: 10px; }
		.rj-gallery-pages { justify-content: flex-start; gap: 8px; overflow-x: auto; padding: 4px 0 0; scrollbar-width: none; }
		.rj-gallery-pages button { flex: 0 0 60px; width: 60px; height: 62px; border-bottom: 2px solid transparent; }
		.rj-gallery-pages button.active { border-bottom-color: var(--rj-gold, #cca646); } .rj-gallery-pages button img { display: block; width: 56px; height: 56px; object-fit: contain; background: #f5f5f2; }
		.rj-gallery-pages span { display: none; }
	}

	.rj-pdp.rj-product-demo .rj-carat-track { height: 4px; background: repeating-linear-gradient(to right, transparent 0, transparent calc(100% / var(--carat-steps) - 1px), #fff calc(100% / var(--carat-steps) - 1px), #fff calc(100% / var(--carat-steps))), var(--rj-gold, #957025) !important; }
	.rj-pdp.rj-product-demo :global(.rj-carat-thumb) { width: 20px !important; height: 20px !important; background: var(--rj-gold, #957025) !important; border: 1px solid #f5ead0 !important; box-shadow: none !important; }
	.rj-pdp.rj-product-demo :global(.rj-carat-thumb > span) { display: none; }
	.rj-ring-style-control { min-width: 0; margin: 0; padding: 0; border: 0; }
	.rj-ring-style-control legend { margin-bottom: 8px; padding: 0; color: #303030; font-size: 14px; line-height: 20px; }
	.rj-ring-style-control output { margin-left: 5px; font-weight: 400; }
	.rj-ring-style-control > div { display: flex; flex-wrap: wrap; gap: 6px; }
	.rj-ring-style-control button { position: relative; display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; padding: 2px; border: 1px solid transparent; border-radius: 50%; background: #fff; cursor: pointer; }
	.rj-ring-style-control button::after { position: absolute; inset: -4px; content: ''; }
	.rj-ring-style-control button.selected { border-color: #ae9452; }
	.rj-ring-style-control button:hover { background: #faf8ef; }
	.rj-ring-style-control button:disabled { cursor: default; opacity: 1; }
	.rj-ring-style-control img { display: block; width: 30px; height: 30px; object-fit: contain; }
	.demo-selection { display: block; padding: 12px 14px; border-left: 2px solid var(--rj-gold, #957025); background: #faf7ef; color: #6f5729; font-size: 12px; line-height: 1.8; }
	.rj-product-demo .demo-style-options .rj-variation-values { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 8px; }
	.rj-product-demo .demo-style-options button { min-height: 102px; flex-direction: column; justify-content: center; gap: 8px; padding: 10px 6px; font-size: 11px; }
	.demo-style-image, .demo-ring-styles img { display: block; width: 64px; height: 56px; border-radius: 4px; object-fit: contain; mix-blend-mode: multiply; }
	.rj-product-demo .demo-ring-styles button { display: flex; min-width: 96px; flex-direction: column; align-items: center; gap: 8px; padding: 10px; }
	.rj-pdp.rj-product-demo :global(.rj-carat-thumb) { margin-top: -10px; }
	.demo-ring-styles { margin-top: 28px; padding: 24px 0; border-top: 1px solid #e5dfd4; }
	.demo-ring-styles h2 { margin: 0 0 10px; font: 400 25px/1.3 'Inria Serif', serif; }
	.demo-ring-styles p { margin: 0 0 16px; color: #6d6b66; font-size: 13px; }
	.demo-ring-styles > div { display: flex; flex-wrap: wrap; gap: 10px; }
	.demo-ring-styles button { padding: 10px 18px; border: 1px solid #dedbd5; border-radius: 5px; background: #fff; color: #404040; font: inherit; font-size: 12px; cursor: pointer; }
	.demo-ring-styles button[aria-pressed='true'] { border-color: var(--rj-gold, #957025); background: #fcf8ed; }

</style>
