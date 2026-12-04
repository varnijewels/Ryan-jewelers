import { fireEvent, render, screen } from '@testing-library/svelte'
import { describe, expect, it } from 'vitest'
import RjHero from '../src/lib/theme/ryans-jewels/RjHero.svelte'

describe('Ryan Christmas campaigns', () => {
	it('keeps snowfall decorative and lets visitors pause and resume it', async () => {
		const { container } = render(RjHero)
		const snow = container.querySelector('.rj-hero-snow')
		expect(snow).toHaveAttribute('aria-hidden', 'true')
		await fireEvent.click(screen.getByRole('button', { name: 'Pause snowfall' }))
		expect(snow).toHaveClass('snow-paused')
		await fireEvent.click(screen.getByRole('button', { name: 'Resume snowfall' }))
		expect(snow).not.toHaveClass('snow-paused')
		expect(screen.getByRole('button', { name: 'Pause snowfall' })).toBeVisible()
	})

	it('opens with the three-panel Christmas story and collection link', () => {
		const { container } = render(RjHero)
		expect(screen.getByRole('region', { name: 'Christmas gifts at Ryan Jewelers' })).toHaveAttribute('data-testid', 'hero-section')
		expect(screen.getByRole('heading', { name: 'A season to shine.', level: 1 })).toBeVisible()
		expect(screen.getByRole('link', { name: 'Explore Christmas gifts' })).toHaveAttribute('href', '/products')
		expect(screen.getAllByRole('img')).toHaveLength(3)
		expect(container.querySelectorAll('[data-embla-slide]')).toHaveLength(3)
		expect(container.querySelectorAll('[data-embla-slide][inert]')).toHaveLength(2)
		expect(screen.getByRole('button', { name: 'Next Christmas banner' })).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Previous Christmas banner' })).toBeInTheDocument()
	})

	it('includes separate earring and proposal campaigns with valid collection routes', () => {
		const { container } = render(RjHero)
		const earringLink = [...container.querySelectorAll('a')].find(link => link.textContent === 'Shop diamond earrings')
		const ringLink = [...container.querySelectorAll('a')].find(link => link.textContent === 'Explore engagement rings')
		expect(earringLink).toHaveAttribute('href', '/products?categories=women')
		expect(ringLink).toHaveAttribute('href', '/products?categories=engagement,mens-rings-679,fancy-rings,color-stone-rings,religious-rings,eternity-bands')
		expect(screen.getByRole('button', { name: 'Show Christmas story' })).toHaveAttribute('aria-current', 'true')
		expect(screen.getByRole('button', { name: 'Show Christmas earrings' })).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Show Christmas proposal' })).toBeInTheDocument()
	})
})
