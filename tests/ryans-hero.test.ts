import { render, screen } from '@testing-library/svelte'
import { describe, expect, it } from 'vitest'
import RjHero from '../src/lib/theme/ryans-jewels/RjHero.svelte'

describe('Ryan original campaign hero', () => {
	it('shows both original campaigns with working collection links', () => {
		render(RjHero)
		expect(screen.getByRole('region', { name: 'Discover diamond earrings and rings' })).toHaveAttribute('data-testid', 'hero-section')
		expect(screen.getByRole('heading', { name: 'A little brilliance.', level: 1 })).toBeVisible()
		expect(screen.getByRole('heading', { name: 'For your forever.', level: 2 })).toBeVisible()
		expect(screen.getByRole('link', { name: /Shop diamond studs/ })).toHaveAttribute('href', '/products?categories=women')
		expect(screen.getByRole('link', { name: /Explore halo rings/ })).toHaveAttribute('href', '/products?categories=engagement,mens-rings-679,fancy-rings,color-stone-rings,religious-rings,eternity-bands')
		expect(screen.getByRole('img', { name: 'Close-up of a white gold solitaire diamond stud worn on the ear' })).toHaveAttribute('src', '/ryans-jewels/home/campaign/solitaire-stud-closeup-v3.webp')
		expect(screen.getByRole('img', { name: 'Oval halo diamond ring in white gold, worn on the hand' })).toHaveAttribute('src', '/ryans-jewels/home/campaign/oval-halo-hand-v1.webp')
	})
})
