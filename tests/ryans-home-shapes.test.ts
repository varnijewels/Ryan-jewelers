import { existsSync } from 'node:fs'
import { render, screen, within } from '@testing-library/svelte'
import { expect, it } from 'vitest'
import Shapes from '../src/lib/theme/ryans-jewels/RjHomeShapes.svelte'

it('pairs every diamond with a matching owned ring image and a ring-only shape filter', () => {
	render(Shapes)
	const section = screen.getByRole('region', { name: 'A shape that speaks for you.' })
	for (const shape of ['Round', 'Oval', 'Radiant', 'Pear', 'Cushion', 'Princess', 'Asscher', 'Emerald', 'Marquise', 'Heart']) {
		const link = within(section).getByRole('link', { name: shape === 'Asscher' ? 'Create an Asscher diamond ring' : `Shop ${shape.toLowerCase()} diamond rings` })
		const target = new URL(link.getAttribute('href')!, 'https://test')
		if (shape === 'Asscher') {
			expect(target.hash).toBe('#rj-enq')
			expect(within(link).getByText('Custom design')).toBeInTheDocument()
		} else {
			expect(target.searchParams.get('uiShape')).toBe(shape)
			expect(target.searchParams.get('categories')).toBe('engagement')
		}
		const preview = within(link).getByRole('img', { name: `${shape} diamond ring preview` })
		expect(preview).toHaveAttribute('src', `/ryans-jewels/home/shapes/${shape.toLowerCase()}-ring.webp`)
		expect(existsSync('static' + preview.getAttribute('src'))).toBe(true)
	}
	expect(within(section).getByRole('link', { name: 'Create your ring' })).toHaveAttribute('href', '/ring-builder')
})
