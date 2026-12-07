import { CountryService } from '$lib/core/services/index.js'

export async function load({ fetch }) {
	const countries = await new CountryService(fetch).list()
	return { checkoutCountries: Array.isArray(countries) ? countries : countries?.data || [] }
}
