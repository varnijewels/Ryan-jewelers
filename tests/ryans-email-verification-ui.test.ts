import { cleanup, render, screen } from '@testing-library/svelte'
import { afterEach, expect, it } from 'vitest'
import VerifyPage from '../src/routes/(www)/auth/verify/+page.svelte'

afterEach(cleanup)

it('offers a direct sign-in link after successful email confirmation', () => {
	render(VerifyPage, { data: { status: 'success' } })
	expect(screen.getByRole('heading', { name: 'Email Verification Successful!' })).toBeInTheDocument()
	expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
})

it('shows an expired-link error without announcing verification success', () => {
	render(VerifyPage, { data: { status: 'failed' } })
	expect(screen.getByRole('heading', { name: 'Email Verification Failed!' })).toBeInTheDocument()
	expect(screen.queryByRole('heading', { name: 'Email Verification Successful!' })).not.toBeInTheDocument()
	expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
})
