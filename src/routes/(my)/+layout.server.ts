import { UserService } from '$lib/core/services/index.js'
import { isCustomerSignedIn } from '$lib/theme/ryans-jewels/auth-gate.logic.js'
import { redirect } from '@sveltejs/kit'
import type { LayoutServerLoad } from './$types.js'

export const load: LayoutServerLoad = async ({ cookies, fetch, url }) => {
	const sid = cookies.get('connect.sid')
	if (sid && sid !== 'dev-session') {
		try {
			const user = await new UserService(fetch).getMe()
			if (isCustomerSignedIn(user)) return { user }
		} catch {
			// Invalid and expired sessions use the same login flow as signed-out users.
		}
	}

	const params = new URLSearchParams({
		show_auth: 'true',
		login: 'true',
		redirect: `${url.pathname}${url.search}`
	})
	redirect(307, `/?${params}`)
}
