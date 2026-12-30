<script lang="ts">
	import { page as sveltePage } from '$app/state'
	import { fly } from 'svelte/transition'
	import { onMount } from 'svelte'
	import { X } from '@lucide/svelte'
	import { Button } from '$lib/components/ui/button'
	import {
		GoogleStructuredDataOrganization,
		GoogleStructuredDataProductsList,
		GoogleStructuredDataWebsite,
		SeoHeader
	} from '$lib/core/components/index.js'
	import { HomepageModule } from '$lib/core/composables/index.js'
	import { setCollectionState } from '$lib/core/stores/collection.svelte.js'
	import { timestampToAgo } from '$lib/core/utils/index.js'
	import { getThemeHomepageContent } from '$lib/theme/index.js'
	import { themeHomepages } from '$lib/theme/homepages.js'
	import Slider from '$lib/components/home/slider.svelte'
	import Blocks from '$lib/components/page-blocks/blocks.svelte'
	import { canonicalProductPath } from '$lib/theme/ryans-jewels/seo.js'
	import { homepageProductSections, realCatalogUrl, withoutDemoProducts } from '$lib/theme/ryans-jewels/product-filters.js'
	import { instagramStrip } from '$lib/theme/ryans-jewels/footer-content.js'
	import { searchService } from '$lib/core/services/index.js'

	let { data } = $props()

	const PUBLIC_LITEKART_DOMAIN = $derived(sveltePage.url.origin)
	const [aspectWidth, aspectHeight] = $derived(
		data?.store?.productImageAspectRatio?.split(':') || ['1', '1']
	)

	setCollectionState()

	interface ExtendedPage {
		metaTitle?: string
		metaDescription?: string
		metaKeywords?: string
		logo?: string
		desktopBanners?: any[]
		mobileBanners?: any[]
		sections?: any[]
	}

	const activeTheme = $derived(data?.theme?.name || 'default')
	const page = (data?.page || {}) as ExtendedPage
	const homepageModule = activeTheme === 'ryans-jewels' ? null : new HomepageModule()
	const ThemeHomepage = $derived(themeHomepages[activeTheme] || themeHomepages['default'])
	const rendersApiPageAddons = $derived(activeTheme === 'default')
	const themeContent = $derived(getThemeHomepageContent(activeTheme))
	const brandName = $derived(themeContent.brandName || data?.store?.name || 'Store')
	const themeDescription = $derived(themeContent.description || page?.metaDescription || '')
	const socialProfiles = $derived.by(() => {
		const links = Object.values(data?.store?.socialSharing || {}).filter(
			(link): link is string => typeof link === 'string' && link.startsWith('http')
		)
		return links.length ? links : activeTheme === 'ryans-jewels' ? [instagramStrip.href] : []
	})

	const featuredCategories = $derived(homepageModule?.featuredCategories || [])
	// Catalog snapshots are replaced rather than mutated; avoid proxying every attribute.
	let storefrontProducts = $state.raw(data?.storefrontProducts || [])
	let storefrontProductsLoading = $state(activeTheme === 'ryans-jewels' && !storefrontProducts.length)
	const ryanProducts = $derived(homepageProductSections(storefrontProducts))
	const featuredProducts = $derived(activeTheme === 'ryans-jewels' ? ryanProducts.featured : homepageModule?.featuredProducts || [])
	const trendingProducts = $derived(activeTheme === 'ryans-jewels' ? ryanProducts.trending : homepageModule?.trendingProducts || [])
	const structuredProducts = $derived(activeTheme === 'ryans-jewels'
		? featuredProducts.slice(0, 5).map((product: any) => ({
			url: `${sveltePage.url.origin}${canonicalProductPath(product)}`,
			name: product.title,
			image: product.thumbnail ? [product.thumbnail] : [],
			description: product.description || '',
			brandName,
			manufacturer: brandName,
			material: product.attributes?.find((attribute: any) => attribute.name === 'Metal Type')?.value || '',
			offers: {
				url: `${sveltePage.url.origin}${canonicalProductPath(product)}`,
				priceCurrency: data?.store?.currency?.code || 'USD',
				price: product.price,
				availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
			}
		}))
		: homepageModule?.featuredProductsStructuredData || [])
	const filterButtons = $derived([
		'All',
		...featuredCategories
			.map((category: any) => category?.name || category?.title)
			.filter(Boolean)
			.slice(0, 6)
	])

	onMount(() => {
		if (activeTheme !== 'ryans-jewels' || storefrontProducts.length) return
		let cancelled = false
		async function loadProducts() {
			try {
				const results = await Promise.allSettled([
					'/products?categories=engagement',
					'/products?sort=createdAt%3Adesc',
					'/categories/pendants',
					'/categories/earrings',
					'/products?search=watch'
				].map((path) => searchService.searchWithUrl(realCatalogUrl(new URL(path, sveltePage.url.origin)))))
				if (cancelled) return
				const products = withoutDemoProducts(results.flatMap((result) => result.status === 'fulfilled' ? result.value.data || [] : []))
				const isWhiteGold = (product: any) => /white gold|\bWG\b/i.test([
					product.sku, product.title, ...(product.tags || []).map((tag: any) => tag.name),
					...(product.attributes || []).map((attribute: any) => attribute.value)
				].join(' '))
				const sortedProducts = products
					.filter((product, index) => products.findIndex((candidate) => candidate.id === product.id) === index)
					.sort((a, b) => Number(isWhiteGold(b)) - Number(isWhiteGold(a)))
				// Yield between small updates so seven product grids do not block input at once.
				for (let count = 2; count < sortedProducts.length + 2; count += 2) {
					if (cancelled) return
					storefrontProducts = sortedProducts.slice(0, count)
					if (count < sortedProducts.length) await new Promise<void>(resolve => setTimeout(resolve, 0))
				}
			} catch {
				if (!cancelled) storefrontProducts = []
			} finally {
				if (!cancelled) storefrontProductsLoading = false
			}
		}
		void loadProducts()
		return () => { cancelled = true }
	})

</script>

<GoogleStructuredDataProductsList products={structuredProducts} />

<GoogleStructuredDataOrganization
	name={brandName}
	url={PUBLIC_LITEKART_DOMAIN}
	logo={data?.store?.logo}
	description={themeDescription}
	sameAs={socialProfiles}
	address={data?.store?.address
		? {
				streetAddress: data?.store?.address?.street,
				addressLocality: data?.store?.address?.city,
				addressRegion: data?.store?.address?.state,
				postalCode: data?.store?.address?.pincode,
				addressCountry: data?.store?.address?.country
			}
		: undefined}
	contactPoint={data?.store?.contact?.phone
		? {
				telephone: data?.store?.contact?.phone,
				email: data?.store?.contact?.email,
				contactType: 'customer service'
			}
		: undefined}
/>

<GoogleStructuredDataWebsite
	name={brandName}
	url={PUBLIC_LITEKART_DOMAIN}
	description={themeDescription}
	searchUrl={`${PUBLIC_LITEKART_DOMAIN}/products?search={search_term_string}`}
/>

<SeoHeader
	metaTitle={themeContent.seoTitle || page?.metaTitle || brandName}
	metaDescription={themeDescription}
	metaKeywords={page?.metaKeywords}
	image={themeContent.seoImage || page?.logo || data?.store?.logo}
/>

<svelte:component
	this={ThemeHomepage}
	{themeContent}
	{brandName}
	{themeDescription}
	storeLogo={data?.store?.logo}
	storeName={data?.store?.name}
	storeDescription={data?.store?.description}
	{aspectWidth}
	{aspectHeight}
	{featuredCategories}
	{featuredProducts}
	{storefrontProducts}
	{trendingProducts}
	{filterButtons}
	{homepageModule}
	loading={activeTheme === 'ryans-jewels' ? storefrontProductsLoading : homepageModule?.loading || false}
	desktopBanners={page?.desktopBanners}
	mobileBanners={page?.mobileBanners}
	currencyCode={data?.store?.currency?.code}
/>

{#if rendersApiPageAddons}
	<Slider />

	<Blocks layouts={data?.page?.layouts || []} />
{/if}

{#if homepageModule?.showRecentOrderPopup}
	<div transition:fly={{ x: 50, duration: 150 }} class="fixed bottom-20 right-4 z-50">
		<div class="flex max-w-[320px] gap-3 border-l-4 border-primary bg-white p-3.5 shadow-lg">
			<a href="/products/{homepageModule.selectedRecentOrder?.slug || ''}" class="flex gap-3 text-foreground">
				<img
					src={homepageModule.selectedRecentOrder?.image ||
						homepageModule.selectedRecentOrder?.img ||
						homepageModule.selectedRecentOrder?.thumbnail}
					alt={homepageModule.selectedRecentOrder?.title || 'Product'}
					class="h-[58px] w-[58px] object-cover"
				/>
				<div>
					<p class="text-xs text-gray-500">
						{homepageModule.selectedRecentOrder?.first_name || 'Someone'} from {homepageModule.selectedRecentOrder?.city || 'nearby'}
					</p>
					<strong class="block text-sm text-primary">{homepageModule.selectedRecentOrder?.title || 'a menu item'}</strong>
					<span class="text-xs text-gray-500">
						{timestampToAgo(
							homepageModule.selectedRecentOrder?.created_at ||
								homepageModule.selectedRecentOrder?.createdAt ||
								''
						)}
					</span>
				</div>
			</a>
			<Button
				variant="ghost"
				size="icon"
				class="h-7 w-7 self-start"
				onclick={() => (homepageModule.showRecentOrderPopup = false)}
				aria-label="Close recent order"
			>
				<X class="h-4 w-4" />
			</Button>
		</div>
	</div>
{/if}
