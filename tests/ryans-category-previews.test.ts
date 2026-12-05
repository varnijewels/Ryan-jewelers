import { fireEvent, render, screen } from '@testing-library/svelte'
import { expect, it, vi } from 'vitest'
import Categories from '../src/lib/theme/ryans-jewels/RjHomeCategories.svelte'
vi.mock('$lib/core/utils/index.js', () => ({cn:(...values: any[])=>values.filter(Boolean).join(' ')}))

it('provides a different view for every category without duplicate accessible image names', () => {
	const {container}=render(Categories)
	expect(screen.getAllByRole('img')).toHaveLength(8)
	for(const link of container.querySelectorAll('.rh-category-slide a')) {
		const primary=link.querySelector('img.primary')!
		const preview=link.querySelector('img.preview')!
		expect(primary.getAttribute('src')).toContain('/categories/christmas-v1/')
		expect(preview.getAttribute('src')).toBe(primary.getAttribute('src')?.replace('-cover.webp','-model.webp'))
		expect(preview).toHaveAttribute('aria-hidden','true')
		expect(preview).toHaveAttribute('alt','')
	}
	expect(screen.getByText('The holiday gift edit')).toBeInTheDocument()
})

it('enables the hover swap only after loading and keeps the original if the alternate fails', async () => {
	const {container}=render(Categories)
	const link=container.querySelector('.rh-category-slide a')!
	const preview=link.querySelector('img.preview')!
	expect(link).not.toHaveClass('has-preview')
	vi.spyOn(preview,'complete','get').mockReturnValue(true)
	const width=vi.spyOn(preview,'naturalWidth','get').mockReturnValue(640)
	await fireEvent.load(preview)
	expect(link).toHaveClass('has-preview')
	width.mockReturnValue(0)
	await fireEvent.error(preview)
	expect(link).not.toHaveClass('has-preview')
	expect(link.querySelector('img.primary')).toBeInTheDocument()
	vi.restoreAllMocks()
})

it('recognizes an already-cached alternate image on hydration', async () => {
	vi.spyOn(HTMLImageElement.prototype,'complete','get').mockReturnValue(true)
	vi.spyOn(HTMLImageElement.prototype,'naturalWidth','get').mockReturnValue(640)
	const {container}=render(Categories)
	await Promise.resolve()
	expect(container.querySelectorAll('a.has-preview')).toHaveLength(8)
	vi.restoreAllMocks()
})
