<script lang="ts">
	import { page } from '$app/state'
	import RjRingBuilder from '$lib/theme/ryans-jewels/RjRingBuilder.svelte'
	let { data } = $props()
</script>

<svelte:head>
	<title>Ring Studio | Ryan Jewelers</title>
	<meta name="description" content="Make it yours. Explore ring styles, diamonds, metals and personal touches in the Ryan Jewelers Ring Studio." />
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

{#key page.url.href}<RjRingBuilder catalogue={data.catalogue} />{/key}
