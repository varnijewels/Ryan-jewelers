<script lang="ts">
	import { menuHref, menuLabel, type AdminMenuItem } from './admin-menu.js'
	import { categoryFilterHref, centerShapes, megaMenuColumns } from './mega-menu-data.js'
	let { category, menuId, open = false, onNavigate }: { category: AdminMenuItem; menuId: string; open?: boolean; onNavigate?: () => void } = $props()
	const columns = $derived(megaMenuColumns(category))
</script>

<div class="rj-admin-mega" id={menuId} inert={!open} aria-label="{menuLabel(category)} subcategories">
	<div class="menu-columns">
		<section class="shape-column" aria-labelledby={`${menuId}-shapes`}>
			<h3 id={`${menuId}-shapes`}>Shop by Center Shape</h3>
			<ul>{#each centerShapes as shape}<li><a class="shape-link" href={categoryFilterHref(category, 'uiShape', shape)} onclick={onNavigate}><span class="shape-image"><img src={shape === 'Heart' ? '/ryans-jewels/product/customizer/heart.svg' : `/ryans-jewels/diamonds/${shape.toLowerCase()}.jpg`} width="28" height="28" alt="" /></span><span>{shape}</span></a></li>{/each}</ul>
		</section>
		{#each columns as column, index}
			<section aria-labelledby={`${menuId}-column-${index}`}><h3 id={`${menuId}-column-${index}`}>{column.title}</h3><ul>{#each column.links as link}<li><a href={link.href} onclick={onNavigate}>{link.name}</a></li>{/each}</ul></section>
		{/each}
	</div>
	<a class="shop-all" href={menuHref(category)} onclick={onNavigate}>Shop all {menuLabel(category)}</a>
</div>

<style>
	.rj-admin-mega { position: absolute; top: 100%; left: 0; right: 0; z-index: 100; padding: 28px var(--rj-page-gutter, 80px) 26px; max-height: calc(100dvh - 135px); overflow-y: auto; background: #fff; border-top: 1px solid #b9a381; border-bottom: 1px solid #e7e2da; box-shadow: 0 14px 22px #2222220a; visibility: hidden; opacity: 0; pointer-events: none; transform: translateY(6px); transition: opacity 160ms ease, transform 160ms ease, visibility 160ms; color: #303030; }
	.menu-columns { display: grid; grid-template-columns: 1.05fr 1.12fr 1.12fr 1.12fr 1.12fr 1.12fr; gap: clamp(22px, 2.9vw, 56px); }
	section { min-width: 0; }
	h3 { margin: 0 0 13px; color: #6d6b66; font: 400 17px/1.4 'Inria Serif', Georgia, serif; }
	ul { list-style: none; margin: 0; padding: 0; }
	li a { display: flex; align-items: center; min-height: 30px; padding: 5px 0; color: #262626; font-size: 12px; line-height: 1.55; text-decoration: none; }
	li a:hover { color: #8a6928; text-decoration: underline; text-underline-offset: 4px; }
	li .shape-link { min-height: 37px; gap: 14px; padding: 3px 0; }
	.shape-image { display: grid; width: 28px; height: 28px; flex: 0 0 28px; place-items: center; }
	.shape-image img { width: 26px; height: 28px; object-fit: contain; mix-blend-mode: multiply; }
	.shop-all { display: inline-block; margin-top: 24px; color: #292824; font: 400 18px/1.4 'Inria Serif', Georgia, serif; text-underline-offset: 5px; }
	a:focus-visible { outline: 2px solid #8a6928; outline-offset: 4px; }
	@media(max-width:1399px) { .rj-admin-mega { padding-inline: 40px; } .menu-columns { gap: 22px; } h3 { font-size: 15px; } li a { font-size: 11px; } }
	@media(prefers-reduced-motion:reduce) { .rj-admin-mega { transition: none; } }
</style>
