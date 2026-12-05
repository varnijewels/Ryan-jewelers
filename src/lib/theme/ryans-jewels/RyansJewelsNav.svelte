<script lang="ts">
	import { ChevronRight, CircleHelp, Gift, Heart, MapPin, Menu, MessageCircle, PackageCheck, ShoppingBag, UserRound } from '@lucide/svelte'
	import { page } from '$app/state'
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu'
	import { showAuthModal } from '$lib/core/components/index.js'
	import { getCartState } from '$lib/core/stores/index.js'
	import { ryansJewelsNavContent as nav } from './nav-content.js'
	import { catalogMegaMenu } from './catalog-navigation.js'
	import RjAdminMegaMenu from './RjAdminMegaMenu.svelte'
	import RjProfileDropdown from './RjProfileDropdown.svelte'
	import RjCartDrawer from './RjCartDrawer.svelte'
	import RjRingBuilderIcon from './RjRingBuilderIcon.svelte'
	import RjSearch from './RjSearch.svelte'
	import { menuChildren, menuHref, menuLabel, resolveAdminMenu } from './admin-menu.js'

	let {
		navModule,
		wishlistPlugin,
		wishlistState,
		userState,
		storeData,
		pathname = '',
	}: {
		navModule: any
		wishlistPlugin?: any
		wishlistState?: any
		userState?: any
		storeData?: any
		pathname?: string
	} = $props()

	let guestAuthRequested = false
	let guestMenuContent = $state<HTMLDivElement | null>(null)
	async function showGuestLogin(event: Event) {
		if (!guestAuthRequested) return
		guestAuthRequested = false
		event.preventDefault()
		// Let the menu finish closing and release its lock before login captures the page state.
		await Promise.allSettled((guestMenuContent?.getAnimations() || []).map((animation) => animation.finished))
		requestAnimationFrame(() => requestAnimationFrame(() => showAuthModal('login')))
	}

	let openMega = $state<string | null>(null)
	const cartState = getCartState()

	const activeUser = $derived(userState?.user?.role ? userState.user : (page.data as any)?.user)
	const isLoggedIn = $derived(!!activeUser?.role)
	const resolvedMenu = $derived(resolveAdminMenu([...catalogMegaMenu, ...nav.information], [], nav.home, []))
	const homeLabel = $derived(menuLabel(resolvedMenu.home))
	const homeHref = '/'
</script>

<svelte:window onscroll={() => (openMega = null)} />

<!-- Storefront header -->
<header
	class="rj-header"
	onmouseleave={() => (openMega = null)}
	onfocusout={(event) => {
		if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) openMega = null
	}}
	onkeydown={(event) => {
		if (event.key === 'Escape') openMega = null
	}}
>
	<div class="rj-utility">
		<div class="rj-utility-links">
			<a href={nav.utility.findStore.href}><MapPin size={14} strokeWidth={1.4} aria-hidden="true" /><span>{nav.utility.findStore.label}</span></a>
			<a href={nav.utility.help.href}><CircleHelp size={14} strokeWidth={1.4} aria-hidden="true" /><span>{nav.utility.help.label}</span></a>
		</div>
		<a class="rj-utility-feature" href="/products"><Gift size={14} strokeWidth={1.3} aria-hidden="true" />The Christmas gift edit</a>
		<div class="rj-utility-links rj-utility-right">
			<a href={nav.utility.trackOrder.href}><PackageCheck size={14} strokeWidth={1.4} aria-hidden="true" /><span>{nav.utility.trackOrder.label}</span></a>
			<a href={nav.utility.helpContact.href}><MessageCircle size={14} strokeWidth={1.4} aria-hidden="true" /><span>{nav.utility.helpContact.label}</span></a>
		</div>
	</div>
	<div class="rj-header-inner">
		<!-- Row 1 -->
		<div class="rj-row-primary" onmouseenter={() => (openMega = null)}>
			<button class="rj-burger" type="button" aria-label="Open menu" onclick={() => (navModule.openSidebar = true)}>
				<Menu class="h-5 w-5" />
			</button>

			<a class="rj-brand" href="/" aria-label="{nav.brandName} home">
				<span class="rj-brand-mark">
					<img class="rj-santa-cap" src="/ryans-jewels/header/santa-hat-pinterest-cutout-v3.webp" width="192" height="162" alt="" aria-hidden="true" />
					<span class="rj-brand-name">{nav.brandName}</span>
					<span class="rj-santa-scene" aria-hidden="true">
						<span class="rj-santa-actor">
							<span class="rj-santa-frames"><img class="rj-santa-sleigh" src="/ryans-jewels/header/santa-gallop-v2.webp" width="2496" height="104" alt="" /></span>
							<span class="rj-santa-turning"><img class="rj-santa-turn-sprite" src="/ryans-jewels/header/santa-end-turn-v6.webp" width="1404" height="112" alt="" /></span>
							<span class="rj-santa-landing"><img class="rj-santa-landing-sprite" src="/ryans-jewels/header/santa-land-stand-v6.webp" width="1248" height="96" alt="" /></span>
						</span>
					</span>
				</span>
			</a>

			<div class="rj-tools">
				<div class="rj-shortcuts">
					<a class="rj-shortcut rj-ring-builder" href="/ring-builder" title="Create your ring">
						<RjRingBuilderIcon /><span>Ring Builder</span>
					</a>

					<RjSearch onOpen={() => (openMega = null)} />
				</div>

				<div class="rj-actions">
					{#if isLoggedIn}
						<RjProfileDropdown onSignOut={navModule.handleSignOut}>
							{#snippet trigger()}
								<span class="rj-account"><UserRound size={21} strokeWidth={1.25} aria-hidden="true" /></span>
							{/snippet}
						</RjProfileDropdown>
					{:else}
						<DropdownMenu.Root>
							<DropdownMenu.Trigger aria-label="Open account menu" class="rj-guest-trigger">
								<span class="rj-account"><UserRound size={21} strokeWidth={1.25} aria-hidden="true" /></span>
							</DropdownMenu.Trigger>

							<DropdownMenu.Content bind:ref={guestMenuContent} align="end" sideOffset={8} onCloseAutoFocus={showGuestLogin} class="rj-guest-menu">
								<DropdownMenu.Item class="rj-guest-item" onSelect={() => { guestAuthRequested = true }}>
									<span class="rj-guest-signin">Sign in / Create Account</span>
								</DropdownMenu.Item>
								<div class="rj-guest-rule"></div>
								<DropdownMenu.Item class="rj-guest-item" onSelect={() => { guestAuthRequested = true }}>
									<span class="rj-guest-row"
										><img class="rj-guest-icon" src="/ryans-jewels/icons/order-history.svg" alt="" /><span>Order History</span><ChevronRight /></span
									>
								</DropdownMenu.Item>
								<DropdownMenu.Item class="rj-guest-item">
									<a class="rj-guest-row" href="/order-tracking"
										><img class="rj-guest-icon" src="/ryans-jewels/icons/track-order.svg" alt="" /><span>Track Order</span><ChevronRight /></a
									>
								</DropdownMenu.Item>
								<div class="rj-guest-rule"></div>
								<DropdownMenu.Item class="rj-guest-item" onSelect={() => { guestAuthRequested = true }}>
									<span class="rj-guest-row"
										><img class="rj-guest-icon" src="/ryans-jewels/icons/rewards.svg" alt="" /><span>Rewards</span><ChevronRight /></span
									>
								</DropdownMenu.Item>
								<DropdownMenu.Item class="rj-guest-item" onSelect={() => { guestAuthRequested = true }}>
									<span class="rj-guest-row"
										><img class="rj-guest-icon" src="/ryans-jewels/icons/my-profile.svg" alt="" /><span>My Profile</span><ChevronRight /></span
									>
								</DropdownMenu.Item>
							</DropdownMenu.Content>
						</DropdownMenu.Root>
					{/if}
					<a class="rj-wishlist" href="/my/wishlist" aria-label="Wishlist">
						<Heart size={21} strokeWidth={1.25} aria-hidden="true" />
						{#if wishlistState?.count > 0}<span class="rj-action-count">{wishlistState.count}</span>{/if}
					</a>
					<button class="rj-cart" type="button" onclick={() => (cartState.isOpen = true)} aria-label={`Open cart, ${cartState.cart?.qty || 0} items`}>
						<ShoppingBag size={21} strokeWidth={1.25} aria-hidden="true" />
						{#if (cartState.cart?.qty || 0) > 0}<span class="rj-action-count">{cartState.cart.qty}</span>{/if}
					</button>
				</div>
			</div>
		</div>

		<!-- Row 2 -->
		<div class="rj-row-menu">
			<nav class="rj-menu" aria-label="Main navigation">
				<a class="rj-menu-home" href={homeHref} aria-current={pathname === homeHref ? 'page' : undefined} onmouseenter={() => (openMega = null)}>
					{homeLabel}
				</a>
				<div class="rj-menu-list">
					{#each resolvedMenu.items as item, index}
						{@const label = menuLabel(item)}
						{@const href = menuHref(item)}
						{@const menuId = `rj-admin-menu-${index}`}
						{#if menuChildren(item).length}
							<div class="rj-menu-entry" class:is-open={openMega === menuId} onmouseenter={() => (openMega = menuId)}>
								<a
									class="rj-menu-item"
									{href}
									aria-current={pathname === href ? 'page' : undefined}
									aria-haspopup="true"
									aria-expanded={openMega === menuId}
									aria-controls={menuId}
									onfocus={() => (openMega = menuId)}
								>
									<span>{label}</span>
									<svg class="rj-menu-caret" width="11.6829" height="6.06268" viewBox="0 0 11.6829 6.06268" fill="none" aria-hidden="true">
										<path
											d="M10.9329 0.75L6.74143 4.94143C6.24643 5.43643 5.43643 5.43643 4.94143 4.94143L0.75 0.75"
											stroke="currentColor"
											stroke-width="1.5"
											stroke-linecap="round"
											stroke-linejoin="round"
										/>
									</svg>
								</a>
								<RjAdminMegaMenu category={item} {menuId} open={openMega === menuId} onNavigate={() => (openMega = null)} />
							</div>
						{:else}
							<a class="rj-menu-item" {href} aria-current={pathname === href ? 'page' : undefined} onmouseenter={() => (openMega = null)}>
								<span>{label}</span>
							</a>
						{/if}
					{/each}
				</div>
			</nav>

		</div>
	</div>
</header>

{#if cartState.isOpen}<RjCartDrawer />{/if}

<style>
	.rj-header {
		--rj-header-accent: #2c3543;
		position: sticky;
		top: 0;
		z-index: 50;
		width: 100%;
		border-top: 3px solid var(--rj-header-accent);
		background: #fff;
		color: var(--rj-ink, #404040);
		font-family: var(--font-body, sans-serif);
	}
	.rj-utility {
		background: #ac8735;
		color: #fff;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		min-height: 32px;
		padding: 0 40px;
		border-bottom: 1px solid var(--rj-line, #e5e5e5);
		font-size: 12px;
	}
	.rj-utility-links {
		display: flex;
		align-items: center;
		gap: 18px;
	}
	.rj-utility-right {
		justify-content: flex-end;
	}
	.rj-utility a {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		min-height: 32px;
		color: inherit;
		text-decoration: none;
		white-space: nowrap;
	}
	.rj-utility a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.rj-santa-scene { --santa-width: 78px; --santa-radius: 39px; position: absolute; top: 0; left: 0; width: 100%; height: 0; pointer-events: none; }
	.rj-santa-actor { position: absolute; bottom: 0; left: calc(100% - var(--santa-radius)); width: var(--santa-width); height: 56px; transform: translate(-50%, 3px); animation: rj-santa-arrive 4.8s linear both; }
	.rj-santa-actor::after { content: ''; position: absolute; bottom: -1px; left: 19%; width: 62%; height: 2px; border-radius: 50%; background: #695332; filter: blur(0.7px); opacity: 0.1; animation: rj-santa-contact 4.8s linear both; }
	.rj-santa-frames { position: absolute; bottom: 0; display: block; width: 100%; height: 26px; overflow: hidden; opacity: 0; animation: rj-santa-stride 0.6s ease-in-out 4, rj-santa-run-visible 4.8s linear both; }
	.rj-santa-sleigh { display: block; width: 800%; max-width: none; height: 100%; animation: rj-santa-gallop 0.6s steps(8) 4; }
	.rj-santa-turning { position: absolute; inset: 0; overflow: hidden; opacity: 0; animation: rj-santa-turn-visible 4.8s linear both; }
	.rj-santa-turn-sprite { display: block; width: 900%; max-width: none; height: 100%; animation: rj-santa-turn 1.2s steps(8) 2.4s both; }
	.rj-santa-landing { position: absolute; bottom: 0; left: 4px; width: 70px; height: 43px; overflow: hidden; animation: rj-santa-land-visible 4.8s linear both; }
	.rj-santa-landing-sprite { display: block; width: 800%; max-width: none; height: 100%; transform: translateX(-87.5%); animation: rj-santa-land 0.9s steps(7) 3.6s both; }
	@keyframes rj-santa-gallop { to { transform: translateX(-100%); } }
	@keyframes rj-santa-turn { from { transform: translateX(0); } to { transform: translateX(-88.888889%); } }
	@keyframes rj-santa-land { from { transform: translateX(0); } to { transform: translateX(-87.5%); } }
	@keyframes rj-santa-stride { 50% { transform: translateY(-0.6px); } }
	@keyframes rj-santa-run-visible { 0%, 49% { opacity: 1; } 51%, 100% { opacity: 0; } }
	@keyframes rj-santa-turn-visible { 0%, 49%, 76%, 100% { opacity: 0; } 51%, 74% { opacity: 1; } }
	@keyframes rj-santa-land-visible { 0%, 74% { opacity: 0; } 76%, 100% { opacity: 1; } }
	@keyframes rj-santa-contact { 0%, 75% { opacity: 0; transform: scaleX(0.6); } 86% { opacity: 0.14; transform: scaleX(1); } 100% { opacity: 0.1; transform: scaleX(0.9); } }
	@keyframes rj-santa-arrive {
		0% { opacity: 0; left: 0; transform: translate(-50%, calc(var(--santa-radius) * 2)); }
		8% { opacity: 1; }
		20% { left: 20%; transform: translate(-50%, calc(var(--santa-radius) * 2)); }
		35% { left: 55%; transform: translate(-50%, calc(var(--santa-radius) * 2)); }
		50% { left: 100%; transform: translate(-50%, calc(var(--santa-radius) * 2)); }
		53.125% { left: calc(100% + var(--santa-radius) * 0.3827); transform: translate(-50%, calc(var(--santa-radius) * 1.9239)); }
		56.25% { left: calc(100% + var(--santa-radius) * 0.7071); transform: translate(-50%, calc(var(--santa-radius) * 1.7071)); }
		59.375% { left: calc(100% + var(--santa-radius) * 0.9239); transform: translate(-50%, calc(var(--santa-radius) * 1.3827)); }
		62.5% { left: calc(100% + var(--santa-radius)); transform: translate(-50%, var(--santa-radius)); }
		65.625% { left: calc(100% + var(--santa-radius) * 0.9239); transform: translate(-50%, calc(var(--santa-radius) * 0.6173)); }
		68.75% { left: calc(100% + var(--santa-radius) * 0.7071); transform: translate(-50%, calc(var(--santa-radius) * 0.2929)); }
		71.875% { left: calc(100% + var(--santa-radius) * 0.3827); transform: translate(-50%, calc(var(--santa-radius) * 0.0761)); }
		75% { left: 100%; transform: translate(-50%, 0); }
		80% { left: calc(100% - var(--santa-radius) * 0.45); transform: translate(-50%, 1px); }
		86% { left: calc(100% - var(--santa-radius) * 0.82); transform: translate(-50%, 3.8px) scaleY(0.985); }
		93% { left: calc(100% - var(--santa-radius) * 0.98); transform: translate(-50%, 2.8px) scaleY(1); }
		100% { opacity: 1; left: calc(100% - var(--santa-radius)); transform: translate(-50%, 3px); }
	}
	.rj-header-inner {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 16px;
		min-height: 96px;
		padding: 0 40px;
	}
	.rj-row-primary {
		display: contents;
	}
	.rj-brand {
		position: relative;
		grid-column: 1;
		grid-row: 1;
		display: flex;
		align-items: center;
		min-width: 0;
		text-decoration: none;
	}
	.rj-brand-mark { position: relative; display: inline-flex; align-items: center; }
	.rj-santa-cap {
		position: absolute;
		z-index: 1;
		top: -27px;
		left: -10px;
		width: 46px;
		height: 39px;
		object-fit: contain;
		transform: rotate(8deg);
		transform-origin: 60% 86%;
		filter: drop-shadow(0 1px 0.5px #49352126);
		animation: rj-cap-arrive 3.6s ease-in-out both;
		pointer-events: none;
	}
	.rj-brand:is(:hover, :focus-visible) .rj-santa-cap { animation: rj-cap-greet 1.8s ease-in-out both; }
	@keyframes rj-cap-arrive {
		0% { transform: translateY(-3px) rotate(11deg); }
		25% { transform: translateY(0.6px) rotate(7deg); }
		55% { transform: translateY(0) rotate(9deg); }
		100% { transform: translateY(0) rotate(8deg); }
	}
	@keyframes rj-cap-greet {
		0%, 100% { transform: rotate(8deg); }
		30% { transform: rotate(5deg); }
		65% { transform: rotate(11deg); }
	}
	.rj-brand-name {
		color: #ac8735;
		font: 400 20px/1.2 'Inria Serif', Georgia, serif;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.rj-burger {
		display: none;
	}
	.rj-tools {
		grid-column: 3;
		grid-row: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
	}
	.rj-shortcuts {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
	}
	.rj-shortcut {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 42px;
		padding: 8px 0;
		border: 0;
		color: inherit;
		font-size: 12px;
		white-space: nowrap;
		text-decoration: none;
		transition: background 0.15s ease;
	}
	.rj-shortcut:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.rj-ring-builder { transition: color 350ms ease; }
	.rj-ring-builder:hover, .rj-ring-builder:focus-visible { color: var(--rj-gold, #cca646); text-decoration: none; }
	.rj-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
	}
	.rj-account,
	.rj-wishlist,
	.rj-cart {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		color: #262626;
		text-decoration: none;
	}
	.rj-account:hover,
	.rj-wishlist:hover,
	.rj-cart:hover {
		background: var(--rj-cream, #faf6ea);
	}
	.rj-cart {
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.rj-action-count {
		position: absolute;
		top: 0;
		right: -1px;
		display: grid;
		place-items: center;
		min-width: 17px;
		height: 17px;
		padding: 0 4px;
		border: 2px solid #fff;
		border-radius: 20px;
		background: #806321;
		color: #fff;
		font:
			600 9px/1 'Sarala',
			sans-serif;
	}
	:global(.rj-guest-trigger) {
		display: flex;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;
	}
	.rj-row-menu {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		justify-content: center;
		min-width: 0;
	}
	.rj-menu,
	.rj-menu-list {
		display: flex;
		align-items: center;
		gap: 24px;
		min-width: 0;
	}
	.rj-menu-entry {
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}
	.rj-menu-home,
	.rj-menu-item {
		display: flex;
		align-items: center;
		gap: 7px;
		min-height: 48px;
		color: inherit;
		font-size: 13px;
		white-space: nowrap;
		text-decoration: none;
	}
	.rj-menu-home:hover,
	.rj-menu-item:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	.rj-menu-caret {
		width: 9px;
		height: 5px;
		flex-shrink: 0;
		transition: transform 0.16s ease;
	}
	.rj-header :is(a, button, input, summary):focus-visible,
	.rj-header :global(button:focus-visible) {
		outline: 2px solid var(--rj-heading, #202020);
		outline-offset: 3px;
	}
	.rj-menu-entry.is-open :global(.rj-admin-mega) {
		visibility: visible;
		opacity: 1;
		pointer-events: auto;
		transform: translate(-50%, 0);
	}

	.rj-menu-entry.is-open .rj-menu-caret {
		transform: rotate(180deg);
	}

	:global(.rj-guest-menu) {
		width: 250px;
		padding: 14px 14px 10px;
		border: 0;
		border-radius: 0 0 15px 15px;
		background: #fff;
		font-family: 'Sarala', sans-serif;
		color: var(--rj-ink, #404040);
		box-shadow: 0 12px 18px rgba(0, 0, 0, 0.16);
	}

	:global(.rj-guest-signin) {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 40px;
		border-radius: 6px;
		background: var(--rj-gold, #cca646);
		color: #fff;
		font-family: 'Sarala', sans-serif;
		font-weight: 400;
		font-size: 16px;
		line-height: 24px;
		cursor: pointer;
	}

	:global(.rj-guest-rule) {
		height: 1px;
		margin: 12px 0 5px;
		background: #e8e8e8;
	}

	:global(.rj-guest-item) {
		height: 42px;
		padding: 0;
		border-radius: 0;
		color: inherit;
	}

	:global(.rj-guest-item[data-highlighted]) {
		background: #faf6ea;
	}

	:global(.rj-guest-row) {
		display: grid;
		grid-template-columns: 21px 1fr 15px;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 42px;
		padding: 0;
		color: var(--rj-ink, #404040);
		font-family: 'Sarala', sans-serif;
		font-weight: 400;
		font-size: 16px;
		line-height: 24px;
		text-decoration: none;
		cursor: pointer;
	}

	:global(.rj-guest-icon) {
		width: 21px;
		height: 21px;
	}

	:global(.rj-guest-row svg:last-child) {
		width: 15px;
		height: 15px;
		stroke-width: 1.2;
	}

	@media (max-width: 1399px) and (min-width: 1200px) {
		.rj-header-inner {
			gap: 12px;
		}
		.rj-menu,
		.rj-menu-list {
			gap: 16px;
		}
		.rj-actions {
			gap: 4px;
		}
	}
	@media (max-width: 1199px) {
		.rj-header-inner {
			grid-template-columns: 40px minmax(0, 1fr) auto;
			grid-template-areas: 'menu brand actions' 'shortcuts shortcuts shortcuts';
			gap: 8px 12px;
			padding: 10px 40px;
		}
		.rj-tools {
			display: contents;
		}
		.rj-burger {
			grid-area: menu;
			display: grid;
			place-items: center;
			width: 40px;
			height: 40px;
			padding: 0;
			border: 0;
			background: none;
			color: inherit;
			cursor: pointer;
		}
		.rj-brand {
			grid-area: brand;
			padding-top: 14px;
		}
		.rj-santa-scene { --santa-width: 58px; --santa-radius: 29px; }
		.rj-santa-actor { height: 42px; }
		.rj-santa-frames { height: 20px; }
		.rj-santa-landing { left: 3px; width: 52px; height: 32px; }
		.rj-santa-cap {
			top: -20px;
			left: -8px;
			width: 38px;
			height: 32px;
		}
		.rj-shortcuts {
			grid-area: shortcuts;
			justify-content: space-between;
		}
		.rj-shortcut {
			min-height: 40px;
			padding: 5px 0;
		}
		.rj-actions {
			grid-area: actions;
			gap: 0;
		}
		.rj-row-menu {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.rj-brand-name {
			font-size: 18px;
		}
		.rj-utility {
			grid-template-columns: 1fr auto;
			padding: 0 24px;
			font-size: 11px;
		}
		.rj-utility-links {
			gap: 12px;
		}
		.rj-utility-right {
			display: none;
		}
		.rj-header-inner {
			grid-template-columns: 32px minmax(0, 1fr) 96px;
			grid-template-rows: 40px 40px;
			gap: 0 6px;
			padding: 8px 24px;
		}
		.rj-brand { padding-top: 0; align-self: center; }
		.rj-brand-mark { min-width: 0; }
		.rj-actions { justify-self: end; }
		.rj-shortcuts { min-width: 0; }
		.rj-burger {
			width: 32px;
		}
		.rj-account,
		.rj-wishlist,
		.rj-cart {
			width: 32px;
		}

	}
	@media (max-width: 389px) {
		.rj-brand-name {
			font-size: 16px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rj-santa-cap,
		.rj-santa-actor,
		.rj-santa-actor::after,
		.rj-santa-frames,
		.rj-santa-sleigh,
		.rj-santa-turning,
		.rj-santa-turn-sprite,
		.rj-santa-landing,
		.rj-santa-landing-sprite,
		.rj-brand:is(:hover, :focus-visible) .rj-santa-cap { animation: none; }
	}
</style>
