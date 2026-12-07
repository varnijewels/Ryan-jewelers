<script lang="ts">
	import type { Snippet } from 'svelte'
	import Nav from '$lib/components/nav/nav.svelte'
	import Footer from '$lib/components/common/footer.svelte'
	import { StorePlugins } from '$lib/core/components/index.js'
	let { children }: { children: Snippet } = $props()

</script>

<StorePlugins />

<Nav />

<main class="min-h-screen">
	{@render children()}
</main>
<Footer />
