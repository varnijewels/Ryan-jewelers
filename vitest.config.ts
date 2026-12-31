import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { resolve } from 'node:path'

export default defineConfig({
	plugins: [svelte({ hot: false })],
	test: {
		environment: 'jsdom',
		setupFiles: ['./tests/test-setup.ts'],
		include: ['tests/**/*.{test,spec}.{js,ts}'],
		exclude: ['node_modules', '.svelte-kit', 'src', 'tests/ryans-checkout-ui.test.ts'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			exclude: [
				'node_modules/',
				'.svelte-kit/',
				'src/app.html',
				'src/app.d.ts',
				'src/hooks.client.ts',
				'src/hooks.server.ts',
				'tests/',
				'**/*.d.ts',
				'**/*.config.*',
				'**/generated/**'
			]
		}
	},
	resolve: {
		dedupe: ['svelte-sonner'],
		conditions: ['browser'],
		alias: {
			'kitcommerce.config': resolve('./kitcommerce.config.ts'),
			'$env/dynamic/private': resolve('./tests/mocks/private-env.ts'),
			'$env/dynamic/public': resolve('./tests/mocks/public-env.ts'),
			'$app/navigation': resolve('./tests/mocks/checkout-navigation.ts'),
			'$app/state': resolve('./tests/mocks/checkout-page.ts'),
			'$app/environment': resolve('./tests/mocks/app-environment.ts'),
			$lib: resolve('./src/lib'),
			$app: resolve('./src/app'),
			$env: resolve('./src/env')
		}
	}
})
