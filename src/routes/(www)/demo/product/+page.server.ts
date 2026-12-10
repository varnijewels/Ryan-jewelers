import { dev } from '$app/environment'
import { error } from '@sveltejs/kit'

export function load({ setHeaders }: any) {
	if (!dev) error(404, 'Not found')
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' })
	return { productDemo: true }
}
