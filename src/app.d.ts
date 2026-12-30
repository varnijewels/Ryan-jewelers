import type { StoreDetails } from '@misiki/litekart-connector'

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			storeDetails?: StoreDetails
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {}
