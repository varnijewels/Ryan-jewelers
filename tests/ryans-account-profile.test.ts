import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ load: vi.fn(), save: vi.fn(), userState: { user: { id: 'customer-1', firstName: 'Asha', role: 'USER' } } }))
vi.mock('$lib/core/services/index.js', () => ({ profileService: { getOne: mocks.load, save: mocks.save } }))
vi.mock('$lib/core/stores/index.js', () => ({ getUserState: () => mocks.userState }))
vi.mock('$app/state', () => ({ page: { data: { store: { currency: { code: 'USD' } } } } }))
import Profile from '../src/lib/theme/ryans-jewels/RyansJewelsAccountProfile.svelte'
const customer = { id: 'customer-1', firstName: 'Asha', lastName: 'Patel', email: 'asha@example.test', phone: '+1 202 555 0100', createdAt: '2024-03-01' }
beforeEach(() => { vi.clearAllMocks(); mocks.load.mockResolvedValue({ ...customer }); mocks.save.mockResolvedValue({}); mocks.userState.user = { id: 'customer-1', firstName: 'Asha', role: 'USER' } })
async function mount() { render(Profile); await screen.findByDisplayValue(customer.email) }
describe('Ryan profile editor', () => {
	it('loads saved details and cancels edits without sending a save request', async () => {
		await mount(); expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
		await fireEvent.input(screen.getByLabelText('First name'), { target: { value: 'Anita' } })
		expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
		await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
		expect(screen.getByLabelText('First name')).toHaveValue('Asha'); expect(mocks.save).not.toHaveBeenCalled()
	})
	it('preserves edits after a failed save and updates account data after retry', async () => {
		mocks.save.mockRejectedValueOnce(new Error('Please try again'))
		await mount(); await fireEvent.input(screen.getByLabelText('First name'), { target: { value: ' Anita ' } })
		await fireEvent.submit(screen.getByRole('form', { name: 'Personal information' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Please try again')
		expect(screen.getByLabelText('First name')).toHaveValue(' Anita ')
		expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
		await fireEvent.submit(screen.getByRole('form', { name: 'Personal information' }))
		expect(await screen.findByRole('status')).toHaveTextContent('Your profile has been updated.')
		expect(mocks.save).toHaveBeenLastCalledWith({ id: 'customer-1', firstName: 'Anita', lastName: 'Patel', email: customer.email, phone: customer.phone })
		expect(mocks.userState.user).toMatchObject({ firstName: 'Anita', role: 'USER' })
		expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
	})
	it('rejects empty names before saving and keeps account settings as links', async () => {
		await mount(); await fireEvent.input(screen.getByLabelText('First name'), { target: { value: '   ' } })
		await fireEvent.submit(screen.getByRole('form', { name: 'Personal information' }))
		expect(screen.getByRole('alert')).toHaveTextContent('first and last name'); expect(mocks.save).not.toHaveBeenCalled()
		expect(screen.getByRole('link', { name: 'Request account deletion' })).toHaveAttribute('href', '/my/profile/delete')
	})
	it('shows a retry action when profile loading fails', async () => {
		mocks.load.mockRejectedValueOnce(new Error('Unable to load your profile.'))
		render(Profile); expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load')
		await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
		await waitFor(() => expect(screen.getByLabelText('Email address')).toHaveValue(customer.email))
	})
})
