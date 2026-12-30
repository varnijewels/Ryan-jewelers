<script lang="ts">
	import '../app.css'
	import '$lib/theme/ryans-jewels/christmas.css'
	import { Toaster } from '@misiki/kitcommerce-core'
	import { getThemeFontsUrl } from '$lib/theme/index.js'
	import { setUserState, setCartState, setWishlistState } from '$lib/core/stores/index.js'
	import { UserService } from '$lib/core/services/index.js'
	import { GoogleAnalytics } from '$lib/core/components/index.js'
	import RjPageLoader from '$lib/theme/ryans-jewels/RjPageLoader.svelte'
	import { enableSmoothPageScroll } from '$lib/theme/ryans-jewels/page-scroll.js'
	import 'lenis/dist/lenis.css'
	import { page } from '$app/state'
	import { updated } from '$app/state'
	import { afterNavigate, beforeNavigate, disableScrollHandling } from '$app/navigation'
	import { onMount, type Snippet } from 'svelte'
	import type { StoreData } from '$lib/core/types/index.js'
  import { ColorPalette } from '$lib/core/components/index.js'

	interface LayoutData {
		store: StoreData
		theme?: {
			name: string
			source: 'admin' | 'env' | 'default'
			available: string[]
		}
		user?: any
		isPublicHomepage?: boolean
		timestamp: number
		error?: string
	}
	let { children, data }: { children: Snippet; data: LayoutData } = $props()
	const userState = setUserState()
	setCartState()
	const wishlistState = setWishlistState()
	$effect(() => {
		if (!userState.user?.id && !userState.user?.userId) { wishlistState.isWishlisted = {}; wishlistState.count = 0 }
	})
	function seedAuthState() {
		if (data?.user) userState.user = data.user
		if (data?.isPublicHomepage && !data?.user) userState.loading = true
	}
	seedAuthState()

	$effect(() => {
		const user = data?.user ?? null
		let active = true
		userState.hasLoaded.catch(() => undefined).then(async () => {
			if (!active) return
			if (data?.isPublicHomepage && !user) {
				userState.loading = true
				try {
					const restoredUser = await new UserService(fetch).getMe()
					if (active) userState.user = restoredUser
				} catch {
					if (active) userState.user = null
				} finally {
					if (active) userState.loading = false
				}
				return
			}
			userState.user = user
		})
		return () => {
			active = false
		}
	})

	const themeFontsUrl = $derived(getThemeFontsUrl(data?.theme?.name || 'default'))
	const nonIndexablePath = $derived(
		/^\/(?:auth|checkout|enquiry(?:\/|$)|messages(?:\/|$)|my(?:\/|$)|order-details(?:\/|$)|order-tracking(?:\/|$)|profile(?:\/|$)|reels(?:\/|$))/.test(page.url.pathname)
	)

	// Stale-client protection. SvelteKit's `updated` store flips to true once the
	// deployed build (via _app/version.json polling) no longer matches the running
	// client. We then load fresh code at the next safe moment so mobile/PWA users
	// never keep running an old bundle:
	//  - on the next in-app navigation (hard load instead of client-side nav)
	//  - when the app returns to the foreground (covers webviews sitting idle)
	beforeNavigate((nav) => {
		if (updated.current && nav.to?.url && !nav.willUnload) {
			location.href = nav.to.url.href
		}
	})

	let smoothPageScroll: ReturnType<typeof enableSmoothPageScroll> | undefined
	$effect(() => {
		if (data?.theme?.name !== 'ryans-jewels') return
		const controller = enableSmoothPageScroll()
		smoothPageScroll = controller
		return () => { controller.destroy(); smoothPageScroll = undefined }
	})

	function resetScroll() {
		const scrollToDestination = () => {
			const anchor = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
			if (smoothPageScroll?.reset(anchor || 0)) return
			if (anchor) { anchor.scrollIntoView({ block: 'start', behavior: 'instant' }); return }
			document.documentElement.scrollTop = 0
			document.body.scrollTop = 0
		}
		document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important')
		scrollToDestination()
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				scrollToDestination()
				document.documentElement.style.removeProperty('scroll-behavior')
			})
		})
	}

	afterNavigate(() => {
		disableScrollHandling()
		resetScroll()
	})

	onMount(() => {
		const onVisible = () => {
			if (document.visibilityState === 'visible' && updated.current) {
				location.reload()
			}
		}
		document.addEventListener('visibilitychange', onVisible)
		window.addEventListener('popstate', resetScroll)
		window.addEventListener('pageshow', resetScroll)
		return () => {
			document.removeEventListener('visibilitychange', onVisible)
			window.removeEventListener('popstate', resetScroll)
			window.removeEventListener('pageshow', resetScroll)
		}
	})
</script>

<svelte:head>
	<link rel="icon" href={data?.store?.favicon || '/favicon.png'} />
	{#if nonIndexablePath}<meta name="robots" content="noindex, follow" />{/if}
	{#if themeFontsUrl}
		{#if data?.theme?.name === 'ryans-jewels'}
			<link rel="preload" as="font" type="font/woff2" href="/ryans-jewels/fonts/figtree-normal-latin.woff2" crossorigin="anonymous" />
			<link rel="preload" as="font" type="font/woff2" href="/ryans-jewels/fonts/castoro-normal-latin.woff2" crossorigin="anonymous" />
		{:else}
			<link rel="preconnect" href="https://fonts.googleapis.com" />
			<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
		{/if}
		<link href={themeFontsUrl} rel="stylesheet" />
	{/if}
	{#if data?.store?.plugins?.headerScripts?.active}
		{@html data?.store?.plugins?.headerScripts?.html}
	{/if}
</svelte:head>

<ColorPalette />
<GoogleAnalytics />
{#if data?.theme?.name === 'ryans-jewels'}<RjPageLoader />{/if}

<!-- <ThemeProvider /> -->

<div
	class="light min-h-screen theme-{data?.theme?.name || 'default'}"
	data-theme={data?.theme?.name || 'default'}
	data-season={data?.theme?.name === 'ryans-jewels' ? 'christmas' : undefined}
	data-theme-source={data?.theme?.source || 'default'}
>
	<main class="min-h-screen bg-background">
		<!-- {#if !!$navigating}
			{#await new Promise((resolve) => setTimeout(resolve, 1000)) then _}
				<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
					<div class="rounded-lg bg-white p-4">
						<Loader class="animate-spin" />
					</div>
				</div>
			{:catch}
				<!-- Ignore any errors from the promise ->
			{/await}
		{/if}-->
		{#key page.url.pathname}{@render children()}{/key}
	</main>
</div>
<Toaster
	position="top-center"
	class={data?.theme?.name === 'ryans-jewels' ? 'rj-notifications' : undefined}
	closeButton={data?.theme?.name === 'ryans-jewels'}
/>
