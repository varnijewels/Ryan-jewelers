import { AuthService } from '$lib/core/services/index.js'
import type { PageServerLoad } from './$types.js'

export const load: PageServerLoad = async ({ url, fetch }) => {
	// shortcut: repair raw '+' in API email links; remove when its mail template encodes addresses.
	const email = url.searchParams.get('email')?.replace(/ /g, '+')
	const token = url.searchParams.get('token')
	if (!email || !token) return { status: 'failed' }
	try {
		await new AuthService(fetch).verifyEmail(email, token)
		return { status: 'success' }
	} catch {
		return { status: 'failed' }
	}
}
