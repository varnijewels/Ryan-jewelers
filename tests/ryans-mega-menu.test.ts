import { fireEvent, render, screen } from '@testing-library/svelte'
import { describe, expect, it, vi } from 'vitest'
import Menu from '../src/lib/theme/ryans-jewels/RjAdminMegaMenu.svelte'
import { catalogMegaMenu } from '../src/lib/theme/ryans-jewels/catalog-navigation.js'
import { categoryFilterHref, centerShapes, diamondBuilderHref, megaMenuColumns } from '../src/lib/theme/ryans-jewels/mega-menu-data.js'

describe('reference-style jewelry mega menus', () => {
	it.each(catalogMegaMenu)('retains all catalog styles and adds real shape filter links for $name', category => {
		const columns = megaMenuColumns(category)
		const styles = category.children!.flatMap(group => group.children || [])
		for (const style of styles) expect(columns.flatMap(column => column.links)).toContainEqual(expect.objectContaining({ name: style.name, href: style.href }))
		const href = new URL(categoryFilterHref(category, 'uiShape', 'Emerald'), 'http://shop.test')
		expect(href.searchParams.get('uiShape')).toBe('Emerald')
		expect(href.pathname).toBe('/products')
	})
	it('uses the reference-sized diamond icons and closes after choosing a link', async () => {
		const onNavigate = vi.fn()
		const { container } = render(Menu, { category: catalogMegaMenu[0], menuId: 'test-ring-menu', open: true, onNavigate })
		for (const shape of centerShapes) {
			const link = screen.getByRole('link', { name: shape, exact: true })
			expect(link.querySelector('img')).toHaveAttribute('width', '28')
			expect(link.querySelector('img')).toHaveAttribute('height', '28')
		}
		expect(container.querySelectorAll('.menu-columns > section')).toHaveLength(6)
		await fireEvent.click(screen.getByRole('link', { name: 'Round', exact: true }))
		expect(onNavigate).toHaveBeenCalledOnce()
	})
	it('connects each diamond origin to the correct Ring Studio step', () => {
		for (const origin of ['lab-grown', 'natural'] as const) {
			const url = new URL(diamondBuilderHref(origin, 'Oval'), 'http://shop.test')
			expect(url.pathname).toBe('/ring-builder')
			expect(url.searchParams.get('origin')).toBe(origin)
			expect(url.searchParams.get('step')).toBe('diamond')
			expect(url.searchParams.get('shape')).toBe('Oval')
		}
	})
})
